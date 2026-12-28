// Island palettes use the same sun and hunt clock as the water and terrain.
const IslandSky = (() => {
  // Noon zenith, horizon, cloud threshold. Lower thresholds give thicker cover.
  const climates = {
    forest:    [[.09,.43,.82], [.84,.92,.94], .54],
    swamp:     [[.08,.35,.46], [.77,.85,.66], .46],
    tundra:    [[.12,.37,.66], [.84,.94,1],   .51],
    dunes:     [[.11,.53,.83], [1,.88,.65],   .60],
    dustfield: [[.15,.39,.67], [1,.79,.58],   .57],
    rocky:     [[.17,.29,.48], [.86,.78,.72], .48],
    ashlands:  [[.26,.18,.31], [1,.52,.28],   .45]
  };

  function colors(biome, day) {
    const [top, edge, cover] = climates[biome] || climates.forest;
    const twilight = Math.max(0, 1 - Math.abs(day - .31) / (day < .31 ? .31 : .48));
    function ramp(night, noon, sunset) {
      return night.map((v,i) => {
        const c = v + (noon[i] - v) * day;
        return c + (sunset[i] - c) * twilight;
      });
    }
    return {
      sky: ramp([.018,.032,.103], top, [.19,.19,.43]),
      horizon: ramp([.135,.20,.34], edge, [1,.54,.31]),
      twilight, cover
    };
  }

  // Bake one repeatable tile once. Two samples give the lit rim and dense base
  // without marching rays or rebuilding cloud geometry as the wind moves.
  function cloudMap(size) {
    const data = new Uint8Array(size * size);
    let state = 48219;
    const noise = Float32Array.from({length: size * size}, () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    });
    const ease = t => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let value = 0, weight = .5;
        for (let n = 8; n <= 128; n *= 2) {
          const u = x*n/size, v = y*n/size, i = Math.floor(u), j = Math.floor(v);
          const a = ease(u-i), b = ease(v-j);
          const k = (i+1)%n, l = (j+1)%n;
          const lower = noise[i+j*n]*(1-a) + noise[k+j*n]*a;
          const upper = noise[i+l*n]*(1-a) + noise[k+l*n]*a;
          value += weight * (lower*(1-b) + upper*b);
          weight *= .5;
        }
        data[x+y*size] = Math.round(value * 255 / .96875);
      }
    }
    return data;
  }

  function renderer(gl, createProgram, makeMesh) {
    const program = createProgram(`
      attribute vec2 aCorner;
      uniform mat4 uView;
      uniform vec2 uRayScale;
      varying vec3 vRay;
      void main() {
        vRay = (vec4(aCorner * uRayScale, -1., 0.) * uView).xyz;
        gl_Position = vec4(aCorner, 1., 1.);
      }
    `, `
      precision highp float;
      varying vec3 vRay;
      uniform vec3 uHorizon, uSky, uSun;
      uniform vec2 uOffset;
      uniform sampler2D uClouds;
      uniform float uDay, uTime, uCover, uStorm, uDusk, uPolar;
      float hash(vec3 p) {
        p = fract(p * vec3(.1031,.103,.0973));
        p += dot(p, p.yzx + 33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main() {
        vec3 ray = normalize(vRay);
        // A narrow, bright air layer along the horizon, deepening overhead.
        float altitude=clamp(ray.y,0.,1.);
        vec3 zenith=uSky*mix(vec3(1.),vec3(.76,.86,.97),altitude*uDay);
        vec3 color=mix(uHorizon,zenith,1.-exp(-3.7*altitude));
        float night = 1. - smoothstep(.02,.34,uDay);
        bool moon = uSun.y < -.08;
        vec3 body = normalize(moon ? -uSun : uSun);
        float align = clamp(dot(ray,body),0.,1.);
        float haze = pow(align,7.);
        vec3 glow = moon ? vec3(.24,.45,.86) : mix(vec3(1.,.87,.58),vec3(1.,.45,.13),uDusk);
        color += glow * (.21*haze + .45*pow(align,88.) + .32*pow(align,390.)) * (1.-.53*uStorm);
        float mist=(1.-smoothstep(.0,.29,altitude))*haze;
        color+=glow*mist*.18*uDay*(1.-uStorm);
        if (night > .01 && ray.y > .015) {
          float star = hash(floor(ray*285.));
          color += night * smoothstep(.02,.29,ray.y) * step(.997,star)
                   * (.48+.25*sin(uTime*1.7+star*6200.));
          if (uPolar > .5) {
            vec2 p = ray.xz / (.25+ray.y);
            float fold = .44 + .12*sin(3.*p.x+1.8*p.y+uTime*.14) + .055*sin(9.*p.y+uTime*.21);
            float band = ray.y-fold;
            color += night * vec3(.09,.61,.46) * smoothstep(-.045,.0,band)
                     * (1.-smoothstep(.0,.31,band)) * (.47+.07*sin(p.x*102.+p.y*91.+sin(p.y*33.)*2.)+.11*sin(p.y*21.+p.x*15.));
          }
        }
        if (align > .99) {
          vec3 axis = normalize(vec3(body.z,0.,-body.x));
          vec2 disc = floor(vec2(dot(ray,axis),dot(ray,cross(axis,body)))*136.+.5);
          if (max(abs(disc.x),abs(disc.y)) < 7.) {
            color = moon ? vec3(.79,.91,1.) - .19*step(.74,hash(vec3(floor(disc*.5),1.))) : vec3(1.,1.,.83);
          }
        }
        if (ray.y > .006) {
          vec2 uv = ray.xz * (.17 / (.105+ray.y)) + uOffset;
          vec2 wind = vec2(.0023,.00075)*uTime;
          vec2 p = (floor((uv + wind)*384.)+.5)/384.;
          float upper = texture2D(uClouds,uv*vec2(.47,1.37)+.39+wind*.52).r;
          float mass = texture2D(uClouds,p).r + .08*(upper-.5);
          float lit = texture2D(uClouds,p+body.xz*.018-ray.xz*.005).r;
          float bank = mass - uCover + uStorm*.105;
          float rim = clamp(.54 + 3.6*(mass-lit) - 1.6*bank,0.,1.);
          rim = floor(rim*5.+.5)/5.;
          vec3 base = mix(vec3(.075,.115,.22),mix(uSky,vec3(.75,.79,.89),.68),uDay);
          base = mix(base,vec3(.47,.32,.46),uDusk);
          vec3 crest = mix(vec3(.23,.34,.52),vec3(1.,.99,.95),uDay);
          crest = mix(crest,vec3(1.,.68,.4),uDusk);
          vec3 cloud = mix(base,crest,rim);
          cloud*=1.-.095*smoothstep(.04,.21,bank)*(1.-rim);
          cloud+=glow*.14*haze*smoothstep(.56,.98,rim);
          cloud += glow * haze * (.24+.46*(1.-smoothstep(.0,.052,bank)));
          cloud = mix(cloud,uHorizon*.78,uStorm*.47);
          float fade = smoothstep(.008,.17,ray.y);
          color = mix(color,crest,.24*fade*smoothstep(.56,.79,upper));
          color = mix(color,cloud,fade*smoothstep(-.009,.014,bank));
        }
        gl_FragColor = vec4(color,1.);
      }
    `);
    const triangle = makeMesh([-1,-1,3,-1,-1,3],2);
    const corner = gl.getAttribLocation(program,'aCorner');
    const loc = {};
    for (const key of ['View','RayScale','Sky','Horizon','Sun','Offset','Day','Time','Cover','Storm','Dusk','Polar','Clouds']) {
      loc[key] = gl.getUniformLocation(program,'u'+key);
    }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,cloudMap(256));
    gl.generateMipmap(gl.TEXTURE_2D);

    return function draw(view, proj, eye, sun, palette, time, day, storm, polar) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,triangle.buffer);
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.uniform1i(loc.Clouds,0);
      gl.uniformMatrix4fv(loc.View,false,view);
      gl.uniform2f(loc.RayScale,1/proj[0],1/proj[5]);
      gl.uniform2f(loc.Offset,eye[0]*.002,eye[2]*.002);
      gl.uniform3fv(loc.Sky,palette.sky);
      gl.uniform3fv(loc.Horizon,palette.horizon);
      gl.uniform3fv(loc.Sun,sun);
      gl.uniform1f(loc.Day,day);
      gl.uniform1f(loc.Time,time);
      gl.uniform1f(loc.Cover,palette.cover);
      gl.uniform1f(loc.Storm,storm);
      gl.uniform1f(loc.Dusk,palette.twilight);
      gl.uniform1f(loc.Polar,polar ? 1 : 0);
      // Opaque terrain has already filled depth. Shade only the remaining sky.
      gl.depthFunc(gl.LEQUAL);
      gl.drawArrays(gl.TRIANGLES,0,triangle.count);
      gl.depthFunc(gl.LESS);
      gl.disableVertexAttribArray(corner);
    };
  }
  return { colors, cloudMap, renderer };
})();
if (typeof module !== 'undefined') module.exports = IslandSky;
