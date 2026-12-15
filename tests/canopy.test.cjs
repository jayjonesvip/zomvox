const test = require('node:test');
const assert = require('node:assert/strict');
const { mesh, model } = require('../canopy.js');

test('the canopy is a complete voxel mesh with a clear sightline under the vent', () => {
  assert.ok(mesh.length > 0 && mesh.length % 27 === 0);
  assert.ok(mesh.every(Number.isFinite));
  let crown = 0;
  for (let i=0; i<mesh.length; i+=9) {
    const [x,y,z,nx,ny,nz] = mesh.slice(i,i+6);
    assert.ok(Math.hypot(x,z) > .3);
    assert.ok(Math.abs(Math.hypot(nx,ny,nz) - 1) < 1e-6);
    crown = Math.max(crown, y);
  }
  assert.ok(crown > 6);
});

test('the rig tracks the descending eye without stretching or swaying in reduced motion', () => {
  const eye = [7,44,-16];
  assert.deepEqual(model(eye,1,0,true),model(eye,1,2,true));
  assert.notDeepEqual(model(eye,1,0,false),model(eye,1,2,false));
  for (const t of [0,1,2.5,5]) {
    const m = model([7,44-t*5,-16],t,t,false);
    assert.deepEqual([...m.slice(12)], [7,44-t*5,-16,1]);
    for (const i of [0,4,8]) for (const j of [0,4,8]) {
      const dot = m[i]*m[j]+m[i+1]*m[j+1]+m[i+2]*m[j+2];
      assert.ok(Math.abs(dot - Number(i===j)) < 1e-6);
    }
  }
});
