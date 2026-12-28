const test = require('node:test');
const assert = require('node:assert/strict');
const draw = require('../infected.js');
const model = require('../shambler.js');

function render(distance, seed, overrides={}) {
  const parts = [];
  draw((...args)=>parts.push(args), Object.freeze({
    kind:'normal', seed, distance, skin:10, eye:12, time:1,
    motion:1, cycle:.37, left:.8, right:.93, bend:.15, warning:0, attack:0,
    ...overrides
  }));
  return parts;
}

test('the three Shambler shirts keep their texture across both distance transitions', () => {
  const shirts = new Set();
  for (const seed of [.19,.45,.81]) {
    let shirt;
    for (const distance of [2,8.99,9,21.99,22,35]) {
      const parts = render(distance,seed);
      const torso = parts.find(p=>p[4]>.7 && p[3]>.6);
      assert.equal(torso[6],140);
      shirt ??= torso[10];
      assert.equal(torso[10],shirt);
      for (const part of parts.filter(p=>p[6]===140)) {
        const faces = model.uvSets[part[10]];
        assert.equal(faces.length,6);
        for (const uv of faces) {
          assert.equal(uv.length,4);
          assert.ok(uv.flat().every(v=>v>0 && v<1));
        }
      }
    }
    shirts.add(shirt);
  }
  assert.equal(shirts.size,3);
});

test('Shambler detail drops without moving eyes or boots or losing warnings', () => {
  for (const cue of [{eye:12},{eye:9,warning:.7,winding:true},{eye:21}]) {
    const close = render(8.99,.45,cue);
    const mid = render(9,.45,cue);
    const far = render(22,.45,cue);
    assert.ok(close.length>mid.length && mid.length>far.length);
    for (const parts of [close,mid,far]) {
      assert.equal(parts.filter(p=>p[6]===cue.eye).length,2);
      if (cue.eye===21) assert.ok(!parts.some(p=>p[6]===104));
    }
    const anchors = list=>list.filter(p=>p[6]===27 || p[6]===cue.eye)
      .map(([x,y,z,,,,,angle,py,pz])=>[x,y,z,angle,py,pz]);
    assert.deepEqual(anchors(close),anchors(mid));
  }
});

test('other infected keep their own material sets', () => {
  for (const kind of ['speedy','spitter','grey','brute']) {
    for (const distance of [3,12,27]) {
      assert.equal(render(distance,.45,{kind}).some(p=>p[6]===140),false);
    }
  }
});

test('mobile keeps full attack detail and switches only the visual distance budget', () => {
  for (const cue of [{eye:12}, {eye:9,warning:.95,winding:true}, {eye:21}]) {
    const mobile = {...cue,mobile:true};
    assert.deepEqual(render(2,.42,mobile),render(2,.42,cue));
    const reduced=render(5,.42,mobile);
    assert.ok(reduced.length < render(5,.42,cue).length);
    assert.deepEqual(reduced,render(9,.42,cue));
    const anchors = parts=>parts.filter(p=>p[6]===cue.eye || p[6]===27)
      .map(([x,y,z,,,,,a,py,pz])=>[x,y,z,a,py,pz]);
    assert.deepEqual(anchors(reduced),anchors(render(4.99,.42,mobile)));
  }
});

test('no instancing extension leaves the existing voxel renderer available', () => {
  assert.equal(model.faceBatch({getExtension:()=>null},()=>assert.fail()),null);
});

test('visible faces share one strip draw with outward normals, then release the instance attributes', () => {
  const draws=[],divisors=new Map();
  let data;
  const ext={
    drawArraysInstancedANGLE(...args){draws.push(args);},
    vertexAttribDivisorANGLE(i,n){divisors.set(i,n);}
  };
  const gl={
    getExtension:()=>ext,
    getAttribLocation:(_,name)=>name, getUniformLocation:(_,name)=>name,
    createBuffer:()=>({}),bindBuffer(){},bufferData:(_,v)=>{data=v;},
    useProgram(){},uniformMatrix4fv(){},uniform3fv(){},uniform4f(){},uniform1i(){},
    enableVertexAttribArray(){},disableVertexAttribArray(){},vertexAttribPointer(){},
    TRIANGLE_STRIP:5
  };
  const batch=model.faceBatch(gl,()=>({}));
  const uv=model.uvSets[0];
  for(const eye of [5,-1]) batch.box(0,0,0,1,2,3,1,0,1,0,eye,eye,eye,uv);
  // Inside the box there are no outward-facing surfaces.
  batch.box(0,0,0,1,2,3,1,0,1,0,.5,1,2,uv);
  assert.equal(batch.draw(),true);
  assert.equal(batch.draw(),false);
  assert.deepEqual(draws,[[5,0,4,6]]);
  assert.equal(data.length,6*13);
  assert.deepEqual([...divisors.values()],[0,0,0,0]);
  for (const [i,f] of [0,2,4,1,3,5].entries()) {
    const [x,y,z,a,b,c,d,e,g,u,v,r,t]=data.subarray(i*13);
    const normal=[b*g-c*e,c*d-a*g,a*e-b*d];
    const axis=Math.floor(f/2), sign=f%2?-1:1;
    assert.ok(normal[axis]*sign>0);
    assert.equal([x,y,z][axis],sign>0?axis+1:0);
    assert.equal(u<0,axis===1);
    assert.deepEqual([Math.abs(u),v,r,t],[...uv[f][0],...uv[f][2]].map(Math.fround));
  }
});
