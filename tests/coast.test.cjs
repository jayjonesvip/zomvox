const test = require('node:test');
const assert = require('node:assert/strict');
const coast = require('../coast.js');
const { biomes } = require('../hunts.js');

const types = { WATER: 7, ICE: 32 };
const level = 5;
const land = () => 6;

function area(mesh) {
  let total = 0;
  assert.equal(mesh.length % 12, 0);
  assert.ok(mesh.every(Number.isFinite));
  for (let i = 0; i < mesh.length; i += 12) {
    const ux = mesh[i+4] - mesh[i], uz = mesh[i+6] - mesh[i+2];
    const vx = mesh[i+8] - mesh[i], vz = mesh[i+10] - mesh[i+2];
    const twice = uz * vx - ux * vz;
    assert.ok(twice > 0);
    total += twice / 2;
  }
  return total;
}

test('outer ocean covers only the padded ring and respects the ocean toggle', () => {
  for (const biome of biomes) {
    const sea = coast.surface(-4, 3, level, 3, biome, land, types);
    assert.equal(area(sea), 14 ** 2 - 8 ** 2);
    for (let i = 0; i < sea.length; i += 4) {
      assert.equal(sea[i+1], level + .96);
      assert.equal(sea[i+3], -1);
    }
    assert.equal(coast.surface(-4, 3, level, 0, biome, land, types).length, 0);
  }
});

test('lake and ice geometry covers only the original cells with continuous bank distances', () => {
  for (const biome of ['forest','tundra','swamp','rocky','ashlands']) {
    const block = (x,y,z) => Math.max(Math.abs(x),Math.abs(z)) < 4 ?
      (biome === 'tundra' ? types.ICE : types.WATER) : 6;
    const mesh = coast.surface(-6, 5, level, 0, biome, block, types);
    assert.equal(area(mesh), 49);
    const field = new Map();
    for (let i = 0; i < mesh.length; i += 4) {
      const [x,y,z,d] = mesh.slice(i,i+4);
      assert.equal(y, level + 1);
      const id = [x,z].join();
      if (field.has(id)) assert.equal(field.get(id), d);
      field.set(id,d);
    }
    assert.equal(field.get('0,0'),3);
    assert.equal(field.get('-3,0'),0);
    assert.equal(field.get('4,0'),0);
  }
});

test('one-cell inlets retain visible water and Dunes basins stay visual only', () => {
  const pond = (x,y,z) => x === 0 && z === 0 ? types.WATER : 6;
  const mesh = coast.surface(-1,1,level,0,'forest',pond,types);
  assert.equal(area(mesh),1);
  assert.ok(mesh.some((v,i) => i % 4 === 3 && v === .5));
  const basin = (x,y,z) => x === 0 && z === 0 ? 0 : 6;
  assert.equal(coast.surface(-1,1,level,0,'dunes',basin,types).length,0);
  assert.equal(area(coast.surface(-1,1,level,2,'dunes',basin,types)),41);
  assert.equal(area(coast.surface(-1,1,level,2,'dustfield',basin,types)),40);
});

test('coastal detail is deterministic, stays off dry land and never needs a world write', () => {
  const push = (batch,...box) => batch.push(box);
  for (const biome of biomes) {
    const draw = () => {
      const boxes = [];
      for (const roll of [.04,.21,.48,.61,.89]) {
        const hash = () => roll;
        coast.dress(boxes,0,0,level,-4,4,true,biome,land,types,hash,push);
        assert.equal(boxes.length,0);
      }
      for (const x of [-4,4]) {
        coast.dress(boxes,x,0,level,-4,4,true,biome,land,types,() => .04,push);
      }
      return boxes;
    };
    const boxes = draw();
    assert.deepEqual(boxes,draw());
    assert.ok(boxes.length > 0);
    for (const box of boxes) {
      assert.ok(box.every(Number.isFinite));
      assert.ok(box[0] + box[3] <= -4 + 1e-9 || box[0] >= 5 - 1e-9);
    }
  }
});


test('open water covers cutouts with no seams or overlap, including around Tundra', () => {
  const inland = (x,z) => x*x+z*z < 100 && !(z > 2 && Math.abs(x) < 3);
  for (const biome of biomes) {
    let dry = 0;
    for (let x=-22; x<22; x++) for (let z=-22; z<22; z++) dry += +inland(x,z);
    const mesh = coast.surface(-22,21,level,6,biome,land,types,inland);
    assert.equal(area(mesh), 56**2-dry);
    assert.ok(mesh.length < (44**2-dry)*24, 'deep ocean rows should be batched');
    for (let i=0; i<mesh.length; i+=4) assert.ok(mesh[i+3]<0);
    assert.equal(coast.surface(-22,21,level,0,biome,land,types,inland).length,0);
  }
});
