// A single static surface mesh shares the same waterline as the voxel grid.
// Its fourth component stores bank distance. Nonnegative values mark lakes,
// -(2 + distance) marks sea, and -1 marks the deep ocean beyond the grid.
const IslandCoast = (() => {
  const palette = {
    forest:    [[.12,.76,.68], [.025,.28,.46]],
    dunes:     [[.18,.87,.77], [.025,.39,.55]],
    dustfield: [[.17,.78,.79], [.04,.28,.54]],
    swamp:     [[.39,.55,.22], [.055,.23,.18]],
    rocky:     [[1.,.39,.07], [.69,.085,.026]],
    ashlands:  [[1.,.48,.055], [.61,.043,.016]],
    tundra:    [[.55,.87,.96], [.085,.33,.53]]
  };

  function surface(min, max, level, padding, biome, block, types, inland) {
    const size = max + 1 - min;
    const stride = size + 1;
    const distance = new Float32Array(stride * stride).fill(8);
    const wet = new Uint8Array(size * size);
    const vertices = [];
    const oasis = biome === 'dunes' && padding > 0;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (inland && !inland(min+i, min+j)) {
          if (padding > 0) wet[i * size + j] = 2;
          continue;
        }
        const type = block(min + i, level, min + j);
        if (type === types.WATER || type === types.ICE || (oasis && !type)) {
          wet[i * size + j] = 1;
        } else {
          const k = i * stride + j;
          distance[k] = distance[k + 1] = distance[k + stride] = distance[k + stride + 1] = 0;
        }
      }
    }
    // Two passes approximate distance to land. Shared corners ensure
    // continuous gradients and foam across voxel and chunk boundaries.
    for (let k = 0; k < distance.length; k++) {
      if (!distance[k]) continue;
      if (k >= stride) distance[k] = Math.min(distance[k], distance[k - stride] + 1);
      if (k % stride) distance[k] = Math.min(distance[k], distance[k - 1] + 1);
    }
    for (let k = distance.length - 1; k >= 0; k--) {
      if (!distance[k]) continue;
      if (k + stride < distance.length) distance[k] = Math.min(distance[k], distance[k + stride] + 1);
      if (k % stride < size) distance[k] = Math.min(distance[k], distance[k + 1] + 1);
    }
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const kind = wet[i * size + j];
        if (!kind) continue;
        const sea = kind === 2;
        const y = level + (oasis || sea ? .96 : 1);
        const k = i * stride + j, x = min + i, z = min + j;
        // Batch deep water into long strips rather than two triangles per cell.
        if (sea && distance[k] === 8 && distance[k+stride] === 8 &&
            distance[k+1] === 8 && distance[k+stride+1] === 8) {
          let end = j+1;
          while (end < size && wet[i*size+end] === 2 &&
            distance[i*stride+end+1] === 8 && distance[(i+1)*stride+end+1] === 8) end++;
          strip(x,z,x+1,min+end);
          j = end - 1;
          continue;
        }
        const start = vertices.length;
        const a = distance[k], b = distance[k + 1], c = distance[k + stride + 1], d = distance[k + stride];
        if (Math.min(a,b,c,d) === 0) {
          // A center point keeps one-cell coves from filling with foam.
          const corners = [[x,z,a],[x,z+1,b],[x+1,z+1,c],[x+1,z,d]];
          for (let n = 0; n < 4; n++) {
            const p = corners[n], q = corners[(n + 1) % 4];
            vertices.push(p[0],y,p[1],p[2], q[0],y,q[1],q[2], x+.5,y,z+.5,.5);
          }
        } else {
          vertices.push(x,y,z,a, x,y,z+1,b, x+1,y,z+1,c, x,y,z,a, x+1,y,z+1,c, x+1,y,z,d);
        }
        if (sea) {
          for (let n=start+3; n<vertices.length; n+=4) vertices[n] = -2-vertices[n];
        }
      }
    }
    function strip(x, z, u, v) {
      const y = level + .96;
      vertices.push(x,y,z,-1, x,y,v,-1, u,y,v,-1, x,y,z,-1, u,y,v,-1, u,y,z,-1);
    }
    // Four non-overlapping strips extend beyond the storage grid.
    if (padding > 0) {
      const hi = max + 1, start = min - padding, end = hi + padding;
      strip(start,start,end,min);
      strip(start,hi,end,end);
      strip(start,min,min,hi);
      strip(hi,min,end,hi);
    }
    return vertices;
  }

  function renderer(gl, createProgram) {
    const program = createProgram(`
      attribute vec4 aSurface;
      uniform mat4 uMVP;
      varying vec4 vSurface;
      void main() {
        vSurface = aSurface;
        gl_Position = uMVP * vec4(aSurface.xyz, 1.);
      }
    `, `
      precision highp float;
      varying vec4 vSurface;
      uniform vec3 uEye, uSky, uHorizon, uSun, uShallow, uDeep;
      uniform float uDay, uClock, uMode, uFog, uQuality, uRange, uCover;
      uniform sampler2D uNormals, uClouds;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * vec3(.1031,.103,.0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      // Angular fractures for inland ice and cooling lava plates.
      float cracks(vec2 p) {
        vec2 cell = floor(p), f = fract(p);
        float near1 = 9., near2 = 9.;
        for (int i = -1; i <= 1; i++) {
          for (int j = -1; j <= 1; j++) {
            vec2 offset = vec2(float(i),float(j));
            vec2 r = offset + .05 + .9 * vec2(hash(cell + offset),hash(cell + offset + 16.4)) - f;
            float d = dot(r,r);
            near2 = min(near2, max(near1,d));
            near1 = min(near1,d);
          }
        }
        return near2 - near1;
      }

      void main() {
        vec2 pos = vSurface.xz;
        bool ocean = vSurface.w < 0.;
        float bank = ocean ? (vSurface.w > -1.5 ? 8. : -2. - vSurface.w) : vSurface.w;
        vec3 ray = vSurface.xyz - uEye;
        float distanceToEye = length(ray);
        vec3 view = ray / max(.001,distanceToEye);
        float grazing = pow(1. - abs(view.y),3.);
        float visible = 1. - smoothstep(18.,67.,distanceToEye);
        vec2 p = floor(pos * 12.) / 12.;
        float fleck = hash(floor(p * 4.));
        float t = uClock;
        float daylight = .27 + .73 * uDay;
        float depth = smoothstep(0., ocean ? 8. : 6., bank);
        vec3 color = mix(uShallow,uDeep,depth);
        float alpha = 1.;
        if (uMode > 2.5 && !ocean) {
          float split = uQuality<.5 || distanceToEye>44. ? .2 : cracks(p * .27 + .12 * sin(p.yx));
          float frost = smoothstep(.68,1., fleck);
          color = mix(vec3(.29,.62,.81),vec3(.65,.87,.94),.42 + .16 * sin(p.x + p.y) + .22 * grazing);
          color += vec3(.21,.17,.12) * (1. - smoothstep(.01,.05,split));
          color += .08 * frost;
          color = mix(color,vec3(.85,.95,.99),1. - smoothstep(.04,.77, bank - .28 * fleck));
          color *= daylight;
        } else if (uMode > .5 && uMode < 1.5) {
          float flow = sin(p.y * 1.74 + t * .44 + sin(p.x * 1.53 - t * .35));
          float seam = uQuality<.5 || distanceToEye>48. ? abs(flow)*.28 : cracks(p * .67 + vec2(.042*t + .16*flow, .11*sin(p.x*2.+flow)));
          float crust = smoothstep(.05,.21,seam) * smoothstep(-.73,.57,flow + .42*fleck);
          float heat = 1. - smoothstep(.018,.145,seam);
          float rim = 1. - smoothstep(.035,.38,bank - .08 * fleck);
          color *= .72 + .19 * flow + .17 * fleck;
          color = mix(color,vec3(1.,.22,.015),.52);
          color = mix(color,vec3(.24,.065,.047),.71 * crust);
          color = mix(color,vec3(1.,.74,.12),max(rim,heat * (.84+.15*flow)));
          color *= .81 + .19 * uDay;
          alpha = .94;
        } else {
          bool marsh = uMode > 1.5 && uMode < 2.5;
          t *= marsh ? .41 : 1.;
          float swell = sin(dot(p,vec2(.91,1.84)) - t * 1.15 + 1.87*sin(p.x * 1.34 + t * .37));
          float crossWave = sin(dot(p,vec2(3.75,-1.36)) - t * 1.07 + 1.36*sin(p.y*2.4));
          float chop = sin(dot(p,vec2(-1.81,5.3)) + t * 1.52 + swell * .86 + crossWave);
          float streak = sin(dot(p,vec2(2.6,8.2)) - t * 1.87 + 1.45 * chop + .6 * fleck);
          float ripple = .29*swell + .29*crossWave + .25*chop + .17*streak;
          float glitter = smoothstep(.64,.95, ripple + .16*fleck);
          float glint = glitter * (.45 + .55 * sin(p.y * 19. + p.x * 4. + t));
          vec3 normal = normalize(vec3(.16 * chop, 1., .13 * streak + .11 * swell));
          if(uQuality>.5 && distanceToEye<60.) {
            vec2 rippleUV=pos*vec2(.12,.21)+vec2(.034,-.027)*t;
            vec2 slope=texture2D(uNormals,rippleUV).rg-.5;
            if(uQuality>1.5) slope+=texture2D(uNormals,rippleUV.yx*1.71+.075*t).gr-.5;
            normal=normalize(normal+vec3(slope.x,0.,slope.y)*visible*(marsh?.18:.32));
          }
          vec3 reflected = reflect(view, normal);
          vec3 sky = mix(uHorizon,uSky,smoothstep(.01,.74,reflected.y));
          // Reuse the sky's prefiltered cloud field, with no mirrored scene pass.
          if(uQuality>1.5 && reflected.y>.015) {
            vec2 uv=reflected.xz*(.17/(.105+reflected.y))+uEye.xz*.002+vec2(.0023,.00075)*t;
            float mass=texture2D(uClouds,uv,1.25).r;
            sky=mix(sky,uHorizon,smoothstep(uCover-.06,uCover+.09,mass)*.68);
          }
          float shine = pow(max(0., dot(reflected, normalize(uSun))), 64.);
          float fresnel=.035+.86*pow(1.-clamp(dot(normal,-view),0.,1.),5.);
          color *= daylight * (1. + .135*ripple);
          color = mix(color,sky,clamp(.065+.32*grazing+.46*fresnel,0.,.8));
          color += vec3(.025,.092,.068)*(1.-depth)*visible*daylight*(marsh?.3:1.);
          color += (.10 * glitter + .045 * step(.74, streak)) * daylight * visible;
          color += vec3(1.,.92,.71) * shine * (.36+.48*fleck);
          if (ocean) bank -= 1.37 + .45 * crossWave + .35 * swell;
          float surge = .12 * swell + .08 * chop + .06 * fleck;
          float foam = 1. - smoothstep(.05,.24, abs(bank - surge));
          float breaker = sin(bank * 5.4 + t * 1.83 + .57*swell + .31*chop);
          foam += smoothstep(.78,.99,breaker) * (1. - smoothstep(.15,ocean ? 4.8 : 1.55,bank)) * (.32 + .57*fleck);
          if (marsh) foam *= .31;
          color += glint * (marsh ? .11 : .39) * vec3(.74,1.,1.) * daylight * visible;
          if (marsh) {
            float bloom = sin(p.x*1.3+swell*.48) + sin(p.y*2.2+.68*sin(p.x*2.));
            float algae = smoothstep(1.34,1.97,bloom+.19*fleck) * (1.-smoothstep(1.,5.,bank));
            color = mix(color,vec3(.46,.61,.16)*daylight, .61*algae);
          }
          color = mix(color, (marsh ? vec3(.77,.84,.47) : vec3(.89,1.,1.)) * daylight, min(.94,foam));
          alpha = ocean ? 1. : min(.98,.64 + .22*depth + .15*grazing + .38*foam);
        }
        if (ray.y > 0. && uMode != 3.) alpha *= .56;
        if (uFog > .5) color = mix(color,uHorizon,smoothstep(12.,uRange,distanceToEye));
        gl_FragColor = vec4(color,alpha);
      }
    `);
    const attr = gl.getAttribLocation(program, 'aSurface');
    const loc = {};
    for (const key of ['uMVP','uEye','uSky','uHorizon','uSun','uShallow','uDeep','uDay','uClock','uMode','uFog','uQuality','uRange','uNormals','uClouds','uCover']) {
      loc[key] = gl.getUniformLocation(program, key);
    }
    return function draw(mesh, mvp, eye, sky, horizon, angle, day, time, biome, mode, fog, quality, range, cover) {
      if (!mesh || !mesh.count) return;
      gl.useProgram(program);
      const [shallow,deep] = palette[biome];
      gl.uniformMatrix4fv(loc.uMVP,false,mvp);
      gl.uniform3fv(loc.uEye,eye);
      gl.uniform3fv(loc.uSky,sky);
      gl.uniform3fv(loc.uHorizon,horizon);
      const sign = Math.sin(angle) < -.1 ? -1 : 1;
      const c = Math.cos(angle) * sign, s = Math.sin(angle) * sign;
      gl.uniform3f(loc.uSun,c*.6,s*.8,-.8*c+.6*s);
      gl.uniform3fv(loc.uShallow,shallow);
      gl.uniform3fv(loc.uDeep,deep);
      gl.uniform1f(loc.uDay,day);
      gl.uniform1f(loc.uClock,time);
      gl.uniform1f(loc.uMode,biome === 'tundra' ? 3 : mode);
      gl.uniform1f(loc.uFog,fog ? 1 : 0);
      gl.uniform1f(loc.uRange,range);
      gl.uniform1f(loc.uQuality,quality);
      gl.uniform1f(loc.uCover,cover);
      // Sky and relief tiles are still bound from the previous passes.
      gl.uniform1i(loc.uClouds,0);
      gl.uniform1i(loc.uNormals,1);
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,4,gl.FLOAT,false,16,0);
      gl.drawArrays(gl.TRIANGLES,0,mesh.count);
      gl.disableVertexAttribArray(attr);
    };
  }
// Dress only wet cells that meet a bank. All offsets stay within the wet
  // tile, leaving land routes and chest positions free. Nothing is solid.
  function bank(arr, x, y, z, biome, dx, dz, hash, pushBox) {
    const roll = n => hash(x + 19.3 * n, z * 7.7 - 1.73 * n);
    const r = roll(1), flip = roll(2) > .5 ? 1 : -1;
    const originX = x + .5 + dx * .5, originZ = z + .5 + dz * .5;
    function piece(along, out, height, width, depth, rise, material) {
      const w = dz ? width : depth, d = dz ? depth : width;
      const cx = originX + dz * along * flip - dx * out;
      const cz = originZ - dx * along * flip - dz * out;
      pushBox(arr, cx - w/2, y + height, cz - d/2, w, rise, d, material);
    }
    if (biome === 'tundra') {
      if (r < .44) return;
      piece(0,.16,-.028,.92,.32,.108,32);
      piece(-.04,.135,.08,.76,.27,.062,31);
      if (r > .81) {
        piece(.23,.38,0,.31,.24,.19,89);
        piece(.24,.37,.19,.27,.21,.09,31);
      }
      return;
    }
    if (biome === 'ashlands' || biome === 'rocky') {
      if (r < .34) return;
      const h = .12 + roll(6) * .27;
      piece(0,.14,-.09,.91,.28,.21,88);
      piece(.15,.16,.11,.45,.31,h,54);
      piece(-.21,.33,-.07,.34,.29,.18,88);
      if (r > .78) piece(.17,.16,.11+h,.26,.074,.026,56);
      return;
    }
    const marsh = biome === 'swamp';
    const oasis = biome === 'dunes';
    if (r < (marsh ? .39 : oasis ? .12 : .22)) {
      // Reeds and cattails, graduated down to the water.
      for (let i = 0; i < 5; i++) {
        const h = (.28 + .53 * roll(10+i)) * (marsh ? 1.22 : .87);
        const along = (i-2) * .147, out = .12 + .22 * roll(19+i);
        piece(along,out,-.09,.059,.067,h+.09,i % 2 ? 72 : 70);
        if (i === 1 || i === 3) piece(along,out,h,.081,.085,.16,oasis ? 79 : 67);
      }
    } else if (r < (marsh ? .59 : .3) && !oasis) {
      // Notched lily pads with the occasional flower.
      piece(-.11,.53,.016,.59,.34,.026,69);
      piece(-.11,.39,.018,.39,.21,.026,69);
      piece(-.21,.74,.018,.21,.11,.026,69);
      piece(.32,.26,.011,.27,.25,.025,72);
      if (roll(8) < .57) {
        piece(-.12,.49,.043,.22,.11,.088,60);
        piece(-.12,.49,.046,.12,.23,.089,marsh ? 77 : 60);
        piece(-.12,.49,.135,.1,.1,.05,79);
      }
    } else if (r < .82) {
      const hue = marsh ? 87 : oasis ? 85 : 84;
      const rise = .12 + roll(3)*.17;
      piece(.05,.16,-.26,.85,.32,.31,hue + .2);
      piece(.19,.18,.05,.39,.26,rise,hue);
      piece(-.18,.29,-.13,.31,.27,.24,hue + .09);
      if (r > .67) piece(.21,.18,.05+rise,.28,.21,.048,marsh ? 72 : oasis ? 92 : 93);
    }
  }

  // Roughen the lower edge beyond the playable boundary. The camera stays
  // on the island. Group submerged rocks into shelves, stacks or ice floes.
  const shelfStone = { forest: 84, swamp: 87, tundra: 89, dunes: 85, dustfield: 90, rocky: 86, ashlands: 88 };
  function shelf(arr, x, y, z, dx, dz, biome, hash, pushBox, inland) {
    const roll = n => hash(x * 12.3 + n * 3.5, z * 8.41 - n);
    const cold = biome === 'tundra';
    const hot = biome === 'rocky' || biome === 'ashlands';
    const rock = shelfStone[biome];
    function layer(out, base, width, depth, rise, material) {
      const cx = x + .5 + dx * (.5 + out), cz = z + .5 + dz * (.5 + out);
      const w = dx ? depth : width, d = dx ? width : depth;
      // A stack across a narrow channel must not poke through the far bank.
      if (inland) {
        for (let i=Math.floor(cx-w/2); i<cx+w/2; i++) {
          for (let j=Math.floor(cz-d/2); j<cz+d/2; j++) if (inland(i,j)) return;
        }
      }
      pushBox(arr, cx - w/2, y + base, cz - d/2, w, rise, d, material);
    }
    const r = roll(1);
    const depth = .48 + 1.25 * r;
    const height = .17 + .64 * roll(2);
    layer(.5 * depth,-.44,1,depth,.44+height,rock + .16);
    if (r > .3) {
      layer(depth*.29,height,.86,depth*.58,.14,cold ? 31 : rock);
      layer(depth+.22,-.32,.74,.55,.45,rock);
    }
    if (roll(3) < .085) {
      const gap = 2.7 + 6.1 * roll(4);
      const high = cold ? .22 : .34 + roll(5)*1.31;
      layer(gap,-.5,1.68,1.39,high+.5,rock);
      layer(gap+.13,high,1.25,1.04,cold ? .14 : .44,cold ? 31 : rock + .07);
      layer(gap-.71,-.33,1.19,.53,.61,rock + .2);
      if (hot) layer(gap-.33,high+.44,.66,.13,.035,56);
    }
  }

  const directions = [[1,0],[-1,0],[0,1],[0,-1]];
  function dress(arr, x, z, level, min, max, ocean, biome, block, types, hash, pushBox, inland) {
    if (ocean && inland && inland(x,z) === 1) {
      for (const [dx,dz] of directions) {
        if (!inland(x+dx,z+dz)) shelf(arr,x,level+.96,z,dx,dz,biome,hash,pushBox,inland);
      }
    }
    const cell = block(x,level,z);
    const oasis = biome === 'dunes' && ocean;
    if (cell === types.WATER || cell === types.ICE || (oasis && !cell)) {
      const y = level + (oasis ? .96 : 1);
      for (const [dx,dz] of directions) {
        const other = block(x+dx,level,z+dz);
        if (other && other !== types.WATER && other !== types.ICE) {
          bank(arr,x,y,z,biome,dx,dz,hash,pushBox);
          return;
        }
      }
      // Patches of floating lilies extend into the shallows.
      if (biome === 'swamp' && hash(x*1.76,z-12.3) < .29) {
        for (const [dx,dz] of directions) {
          const other = block(x+dx*3,level,z+dz*3);
          if (!other || other === types.WATER) continue;
          pushBox(arr,x+.1,y+.021,z+.26,.73,.031,.43,69);
          pushBox(arr,x+.24,y+.019,z+.13,.46,.03,.68,72);
          pushBox(arr,x+.71,y+.016,z+.73,.24,.025,.19,70);
          if (hash(x-39,z+42) < .56) {
            pushBox(arr,x+.26,y+.052,z+.38,.34,.086,.16,77);
            pushBox(arr,x+.36,y+.052,z+.29,.15,.104,.34,77);
            pushBox(arr,x+.38,y+.156,z+.39,.1,.065,.1,78);
          }
          break;
        }
      }
    } else if (ocean && !inland) {
      if (x === min || x === max) shelf(arr,x,level+.96,z,x === min ? -1 : 1,0,biome,hash,pushBox);
      if (z === min || z === max) shelf(arr,x,level+.96,z,0,z === min ? -1 : 1,biome,hash,pushBox);
    }
  }

  return { surface, renderer, dress };
})();
if (typeof module !== 'undefined') module.exports = IslandCoast;
