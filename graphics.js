// Render budgets only. Simulation and the island seed never depend on these.
const IslandGraphics = (() => {
  const tiers = [
    { name:'low',    dpr:1,    scale:.80, detail:15, range:86,  shadow:0 },
    { name:'medium', dpr:1.25, scale:1,   detail:26, range:102, shadow:0 },
    { name:'high',   dpr:1.5,  scale:1,   detail:38, range:110, shadow:1024 },
    { name:'ultra',  dpr:1.5,  scale:1,   detail:52, range:132, shadow:1536 }
  ];
  function controller(mobile, constrained, saved) {
    let mode, level, elapsed, frames, cooldown, fast;
    const target = mobile || constrained ? 1000/30 : 1000/60;
    function reset() {
      elapsed = frames = fast = 0;
      cooldown = 2200;
    }
    function choose(value) {
      const i = tiers.findIndex(t => t.name === value);
      mode = i < 0 ? 'auto' : value;
      level = i < 0 ? (constrained ? 0 : mobile ? 1 : 2) : i;
      reset();
    }
    choose(saved);
    function sample(ms) {
      if (mode !== 'auto' || !(ms > 0)) return;
      // One stalled frame or a trip through the menu cannot change quality.
      ms = Math.min(ms,160);
      if (cooldown > 0) { cooldown -= ms; return; }
      frames++;
      elapsed += ms;
      if (elapsed < 1500) return;
      const mean = elapsed / frames;
      elapsed = frames = 0;
      fast = mean < target*1.045 ? fast+1 : 0;
      if (mean > target*1.27 && level > 0) {
        level--;
        cooldown = 3500;
      } else if (fast >= 5 && level < 3) {
        level++;
        fast = 0;
        cooldown = 6500;
      }
    }
    return { choose, reset, sample, get level(){ return level; }, get mode(){ return mode; },
      get tier(){ return tiers[level]; },
      density(ratio) {
        const t = tiers[level];
        return Math.min(ratio || 1,t.dpr,mobile ? (level===3 ? 1.25 : 1) : 1.5)*t.scale;
      }
    };
  }

  // Each vertex of the dynamic draw always has the same nine components.
  function stream() {
    return {
      data:new Float32Array(65536), length:0,
      push(x,y,z,nx,ny,nz,u,v,type) {
        let i = this.length;
        if (i+9 > this.data.length) {
          const next = new Float32Array(this.data.length*2);
          next.set(this.data);
          this.data = next;
        }
        const a = this.data;
        a[i++]=x; a[i++]=y; a[i++]=z;
        a[i++]=nx; a[i++]=ny; a[i++]=nz;
        a[i++]=u; a[i++]=v; a[i++]=type;
        this.length=i;
      }
    };
  }

  // An axis-aligned decoration costs seven floats, versus 324 expanded.
  // Accumulate visible boxes into one instanced draw across chunk boundaries.
  function instances(gl, makeCube, bind) {
    const ext = gl.getExtension('ANGLE_instanced_arrays');
    if (!ext) return null;
    const cube = makeCube();
    const buffer = gl.createBuffer();
    let batch = new Float32Array(32768), used=0;
    function add(boxes,eye,range) {
      if (!boxes) return;
      if (used+boxes.length>batch.length) {
        const larger = new Float32Array((used+boxes.length)*2);
        larger.set(batch);
        batch=larger;
      }
      for (let i=0;i<boxes.length;i+=7) {
        const dx=boxes[i]-eye[0], dz=boxes[i+2]-eye[2];
        const d2=dx*dx+dz*dz;
        if (d2>=range*range) continue;
        const w=boxes[i+3], h=boxes[i+4], d=boxes[i+5];
        const fade=Math.min(1,(range*range-d2)/(range*10));
        batch[used++]=boxes[i]+w*(1-fade)*.5;
        batch[used++]=boxes[i+1];
        batch[used++]=boxes[i+2]+d*(1-fade)*.5;
        batch[used++]=w*fade-1; batch[used++]=h*fade-1; batch[used++]=d*fade-1;
        batch[used++]=boxes[i+6];
      }
    }
    function draw(loc) {
      if (!used) return;
      bind(cube);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,batch.subarray(0,used),gl.DYNAMIC_DRAW);
      for (const a of [loc.origin,loc.delta,loc.type]) {
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a,a===loc.type?1:3,gl.FLOAT,false,28,a===loc.origin?0:a===loc.delta?12:24);
        ext.vertexAttribDivisorANGLE(a,1);
      }
      ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,cube.count,used/7);
      for (const a of [loc.origin,loc.delta,loc.type]) {
        ext.vertexAttribDivisorANGLE(a,0);
        gl.disableVertexAttribArray(a);
        gl.vertexAttrib3f(a,0,0,0);
      }
      used=0;
    }
    return {add,draw};
  }

  // One repeatable relief tile. RG holds signed slopes, B is mineral grain,
  // A is a broad dirt mask. Mips prefilter the normals for distant faces.
  function relief(gl) {
    const size=256, pixels=new Uint8Array(size*size*4);
    const height=new Float32Array(size*size);
    let seed=341;
    for (let z=0;z<size;z++) for(let x=0;x<size;x++) {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const u=x*Math.PI/128,v=z*Math.PI/128,i=z*size+x;
      const broad=Math.sin(3*u+4*v+Math.sin(v*8))+Math.sin(5*v-u*2);
      const ripple=Math.sin(u*13+v*17+broad*2)+Math.sin(u*22-v*8+Math.sin(7*u)*2);
      height[i]=.35*ripple+.21*broad+.31*(seed/4294967296-.5);
      pixels[4*i+2]=seed>>>24;
      pixels[4*i+3]=128+59*broad;
    }
    for (let i=0;i<height.length;i++) {
      const x=i%size;
      pixels[i*4]=128+101*(height[i-x+((x+1)&255)]-height[i]);
      pixels[i*4+1]=128+101*(height[(i+size)&65535]-height[i]);
    }
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    return texture;
  }
  // Cached orthographic depth from the single sun. Only static nearby
  // chunks cast into it. Moving actors keep their supported contact patches.
  function sunMap(gl,compile,lookAt) {
    const limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    const matrix=new Float32Array(16);
    const fallback={texture,matrix,step:0,update(){},invalidate(){}};
    if (limit<1024 || !gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision) return fallback;
    let program;
    try {
      program=compile(
        'attribute vec3 aPos; uniform mat4 uSunMatrix; void main(){gl_Position=uSunMatrix*vec4(aPos,1.);}',
        'precision highp float; void main(){float z=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}'
      );
    } catch {
      return fallback;
    }
    const pos=gl.getAttribLocation(program,'aPos'), transform=gl.getUniformLocation(program,'uSunMatrix');
    let target, depth;
    let size=0, invalid=true, disabled=false;
    let x=0,y=0,z=0,lx=0,ly=0,lz=0;
    // Return the large attachments on downgrade. Keep the sampler complete
    // even on drivers that validate it when uTexel disables shadow lookups.
    function release() {
      if (!size) return;
      gl.deleteFramebuffer(target);
      gl.deleteRenderbuffer(depth);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
      size=0;
    }
    function update(request,eye,sun,chunks) {
      const next=Math.min(request,limit);
      if (disabled || !next) { release(); this.step=0; return; }
      const moved=(eye[0]-x)**2+(eye[2]-z)**2>25 || Math.abs(eye[1]-y)>5;
      const shifted=(sun[0]-lx)**2+(sun[1]-ly)**2+(sun[2]-lz)**2>.00045;
      if (!invalid && !moved && !shifted && size===next) { this.step=1/size; return; }
      if (!size) {
        target=gl.createFramebuffer();
        depth=gl.createRenderbuffer();
        if (!target || !depth) {
          gl.deleteFramebuffer(target);
          gl.deleteRenderbuffer(depth);
          disabled=true;
          this.step=0;
          return;
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      if (size!==next) {
        size=next;
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
        gl.bindRenderbuffer(gl.RENDERBUFFER,null);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) {
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);
          release();
          disabled=true;
          this.step=0;
          return;
        }
      }
      invalid=false;
      x=Math.round(eye[0]);y=Math.round(eye[1]);z=Math.round(eye[2]);
      [lx,ly,lz]=sun;
      const center=[x,y,z];
      const view=lookAt(center,[x-lx,y-ly,z-lz],[0,1,0]);
      for (let j=0;j<16;j+=4) {
        matrix[j]=view[j]/26;matrix[j+1]=view[j+1]/26;
        matrix[j+2]=-view[j+2]/60;
      }
      matrix[15]=1;
      // Stabilize the projection on the texel grid as the camera moves.
      for(const i of [12,13]) matrix[i]=Math.round(matrix[i]*size*.5)*2/size;
      gl.viewport(0,0,size,size);
      gl.clearColor(1,1,1,1);
      gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniformMatrix4fv(transform,false,matrix);
      gl.enableVertexAttribArray(pos);
      for (const chunk of chunks.values()) {
        const mesh=chunk.opaque;
        if (!mesh.count || !Landscape.visible(chunk.bounds,matrix)) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,36,0);
        gl.drawArrays(gl.TRIANGLES,0,mesh.count);
      }
      gl.disableVertexAttribArray(pos);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      this.step=1/size;
    }
    return { texture,matrix,update,step:0,invalidate(){ invalid=true; } };
  }

  return { controller, stream, instances, relief, sunMap };
})();
if (typeof module !== 'undefined') module.exports = IslandGraphics;
