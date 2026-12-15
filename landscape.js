// Visual layers only. No edits to world cells or calls into the hunt's RNG.
const Landscape = (() => {
  // Each edge has one neighbour in the plane just outside the face.
  // Cache its offset once, then reuse the four samples at both ends.
  function edges(face) {
    return face.v.map((corner,i) => corner.map((v,k) =>
      face.n[k] ? 0 : v + face.v[(i+1)%4][k] - 1));
  }

  function occlusion(face,x,y,z,solid,out) {
    const e = face.edges;
    x += face.n[0];
    y += face.n[1];
    z += face.n[2];
    const a = solid(x+e[0][0],y+e[0][1],z+e[0][2]);
    const b = solid(x+e[1][0],y+e[1][1],z+e[1][2]);
    const c = solid(x+e[2][0],y+e[2][1],z+e[2][2]);
    const d = solid(x+e[3][0],y+e[3][1],z+e[3][2]);
    function corner(i,j,s,t) {
      if (s && t) return .30;
      const diagonal = solid(x+e[i][0]+e[j][0],y+e[i][1]+e[j][1],z+e[i][2]+e[j][2]);
      return (s || t ? .115 : 0) + (diagonal ? .085 : 0);
    }
    out[0] = corner(3,0,d,a);
    out[1] = corner(0,1,a,b);
    out[2] = corner(1,2,b,c);
    out[3] = corner(2,3,c,d);
  }

  // A repeating field of broken patches and short flecks. Nearest sampling
  // keeps the 1/8-block steps crisp. The two scales wrap at both seams.
  function surfacePixels() {
    const data = new Uint8Array(128*128*4);
    let state = 70213;
    function random() {
      state = (Math.imul(state,1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    function field(n) {
      const cells = Array.from({length:n*n},random);
      const at = (x,z) => cells[(z%n)*n + x%n];
      return (x,z) => {
        x *= n/128;
        z *= n/128;
        const i = Math.floor(x), j = Math.floor(z);
        const u = x-i, v = z-j;
        return ((1-u)*at(i,j) + u*at(i+1,j))*(1-v) + ((1-u)*at(i,j+1) + u*at(i+1,j+1))*v;
      };
    }
    const broad = field(5), fine = field(17);
    for (let z=0; z<128; z++) for (let x=0; x<128; x++) {
      const i = (z*128+x)*4;
      const value = broad(x,z)*.64 + fine(x,z)*.27 + random()*.09;
      data[i] = value < .32 ? 0 : value < .43 ? 64 : value < .57 ? 128 : value < .68 ? 192 : 255;
      data[i+1] = (fine(x,z)*.64 + random()*.36)*255;
      data[i+2] = random()*255;
      data[i+3] = 255;
    }
    return data;
  }

  function texture(gl) {
    const tile = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tile);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,surfacePixels());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    return tile;
  }

  // Measure the actual mesh once, including models that extend into
  // neighbouring chunks. Leave space for wind and contact shadow rims.
  function bounds(...meshes) {
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for (const mesh of meshes) {
      for (let i=0;i<mesh.length;i+=9) {
        const x=mesh[i], y=mesh[i+1], z=mesh[i+2];
        x0=Math.min(x0,x); y0=Math.min(y0,y); z0=Math.min(z0,z);
        x1=Math.max(x1,x); y1=Math.max(y1,y); z1=Math.max(z1,z);
      }
    }
    return [x0-1.25,y0-.1,z0-1.25,x1+1.25,y1+.1,z1+1.25];
  }

  // Test the most inward corner against each of the six clip planes.
  function visible(b,m) {
    for (let i=0;i<6;i++) {
      const row=i>>1, sign=i%2 ? -1 : 1;
      const a=m[3]+sign*m[row], c=m[7]+sign*m[row+4], d=m[11]+sign*m[row+8];
      if (a*b[a>0 ? 3 : 0] + c*b[c>0 ? 4 : 1] + d*b[d>0 ? 5 : 2] +
          m[15]+sign*m[row+12] < 0) return false;
    }
    return true;
  }

  // Horizontal contact patches share one draw. Clip at unsupported edges
  // so the dark rim can't float over a cliff or a lower terrace.
  function contact(arr,x,y,z,rx,rz,alpha,support) {
    const floor = Math.round(y);
    for (let i=Math.floor(x-rx); i<x+rx; i++) {
      for (let j=Math.floor(z-rz); j<z+rz; j++) {
        if (!support(i,floor-1,j)) continue;
        const l=Math.max(x-rx,i), r=Math.min(x+rx,i+1);
        const b=Math.max(z-rz,j), t=Math.min(z+rz,j+1);
        const u=(l-x)/rx, v=(b-z)/rz, s=(r-x)/rx, w=(t-z)/rz;
        const h=floor+.009;
        arr.push(l,h,b,u,v,alpha, r,h,b,s,v,alpha, r,h,t,s,w,alpha,
                 l,h,b,u,v,alpha, r,h,t,s,w,alpha, l,h,t,u,w,alpha);
      }
    }
  }

  function shadows(gl,createProgram) {
    const program = createProgram(`
      attribute vec3 aPos;
      attribute vec3 aPatch;
      varying mediump vec3 vPatch;
      uniform mat4 uMVP;
      uniform vec3 uEye;
      void main(){
        gl_Position = uMVP * vec4(aPos,1.);
        vPatch = vec3(aPatch.xy,aPatch.z*(1.-smoothstep(15.,24.,distance(aPos,uEye))));
      }
    `,`
      precision mediump float;
      varying mediump vec3 vPatch;
      void main(){
        vec2 p = (floor(vPatch.xy*7.)+.5)/7.;
        float d = mix(max(abs(p.x),abs(p.y)),length(p),.64);
        gl_FragColor = vec4(.022,.016,.036,vPatch.z*(1.-smoothstep(.26,1.,d)));
      }
    `);
    const pos = gl.getAttribLocation(program,'aPos'), patch = gl.getAttribLocation(program,'aPatch');
    const matrix = gl.getUniformLocation(program,'uMVP'), camera = gl.getUniformLocation(program,'uEye');
    const buffer = gl.createBuffer();
    let data = new Float32Array(65536);
    let used = 0;
    function add(batch) {
      if (used+batch.length > data.length) {
        const more = new Float32Array((used+batch.length)*2);
        more.set(data);
        data = more;
      }
      data.set(batch,used);
      used += batch.length;
    }
    function draw(mvp,eye) {
      if (!used) return;
      gl.useProgram(program);
      gl.uniformMatrix4fv(matrix,false,mvp);
      gl.uniform3fv(camera,eye);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,used),gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(pos);
      gl.enableVertexAttribArray(patch);
      gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);
      gl.vertexAttribPointer(patch,3,gl.FLOAT,false,24,12);
      gl.drawArrays(gl.TRIANGLES,0,used/6);
      gl.disableVertexAttribArray(pos);
      gl.disableVertexAttribArray(patch);
      used = 0;
    }
    return {add,draw};
  }
  return {edges,occlusion,surfacePixels,texture,bounds,visible,contact,shadows};
})();

if (typeof module !== 'undefined') module.exports = Landscape;
