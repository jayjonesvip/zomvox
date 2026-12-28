const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');
const terrain = require('../terrain.js');

test('seeded treasure keeps tier rolls, chest spacing and one distant relic', () => {
  const spots = [];
  for (let x = -56; x <= 56; x += 4) {
    for (let z = -56; z <= 56; z += 4) {
      const d = Math.hypot(x, z);
      if (d >= 10 && d <= H.lootRadius) spots.push(Object.freeze({ x, y: 12, z, d }));
    }
  }
  for (let seed = 1; seed <= 100; seed++) {
    const crates = H.placeLoot(seed, spots);
    assert.deepEqual(crates, H.placeLoot(seed, spots));
    assert.deepEqual(crates.map(b => b.tier).sort(), H.loot(seed).sort());
    const relics = crates.filter(b => b.relic);
    assert.equal(relics.length, 1);
    assert.ok(relics[0].d >= 50);
    for (const box of crates) {
      assert.ok(box.d >= 30 && box.d <= relics[0].d);
      for (const other of crates) {
        if (box !== other) assert.ok(Math.hypot(box.x - other.x, box.z - other.z) >= 10);
      }
    }
  }
});

test('limited dry routes use the farthest available site and never invent positions', () => {
  const spots = [12, -24, -11, 23].map(x => ({ x, y: 15, z: 0, d: Math.abs(x) }));
  const crates = H.placeLoot(42, spots);
  assert.equal(crates.find(c => c.relic).x, -24);
  assert.ok(crates.every(c => spots.some(p => c.x === p.x)));
  assert.equal(crates.length, Math.min(spots.length, H.loot(42).length));
  assert.deepEqual(H.placeLoot(123, []), []);
});

test('blocked chest and relic sites are skipped without rerolling tiers or breaking spacing', () => {
  const spots = [];
  for (let x = -56; x <= 56; x += 4) {
    for (const z of [-24, 0, 24]) {
      const d = Math.hypot(x,z);
      if (d >= 10 && d <= H.lootRadius) spots.push({x, y:12, z, d});
    }
  }
  for (let seed = 1; seed <= 32; seed++) {
    const original = H.placeLoot(seed, spots);
    const clear = p => !original.some(b => b.x === p.x && b.z === p.z);
    const boxes = H.placeLoot(seed, spots, clear);
    assert.ok(boxes.every(clear));
    assert.deepEqual(boxes.map(b => b.tier).sort(), H.loot(seed).sort());
    assert.equal(boxes.filter(b => b.relic).length, 1);
    assert.ok(boxes.find(b => b.relic).d >= 50);
    for (const box of boxes) {
      assert.ok(boxes.every(b => b === box || Math.hypot(box.x-b.x, box.z-b.z) >= 10));
    }
  }
});

test('limited chest routes never fall back to a blocked tile', () => {
  const spots = [12, 26, 45, 54].map(x => ({x, y:12, z:0, d:x}));
  const boxes = H.placeLoot(42, spots, p => p.x <= 26);
  assert.equal(boxes.find(b => b.relic).x, 26);
  assert.ok(boxes.every(b => b.x <= 26));
  assert.deepEqual(H.placeLoot(42, spots, () => false), []);
});

test('all islands have distinct rock materials and low decorative stones', () => {
  const materials = new Set();
  const boxes = [];
  const push = (arr, ...box) => arr.push(box);
  for (const biome of H.biomes) {
    materials.add(terrain.stone[biome]);
    for (const roll of [0, .5, .999]) {
      terrain.slab(boxes, 0, 0, 0, biome, roll, .34, push);
      terrain.rubble(boxes, .5, 0, .5, biome, 1.28, .34, roll, push);
    }
  }
  assert.ok(!materials.has(undefined));
  assert.equal(materials.size, H.biomes.length);
  for (const box of boxes) {
    assert.ok(box.every(Number.isFinite));
    assert.ok(box[1] >= 0 && box[1] + box[4] < .45);
  }
});

test('tower has a full ring of glass, an aerial beacon and a runway-facing entrance', () => {
  for (const [sideX, sideZ] of [[1, 0], [0, -1], [0, 1], [-1, 0]]) {
    const plan = { tower: { x: -1, z: 13 }, elevation: 10, sideX, sideZ, side: 1 };
    const boxes = [], vertices = [];
    terrain.buildTower(plan, vertices, [], (_, ...box) => boxes.push(box));
    assert.equal(vertices.length % 54, 0);
    assert.ok(vertices.every(Number.isFinite));
    assert.equal(vertices.filter((n, i) => i % 9 === 8 && n === 91).length, 16 * 6);
    assert.ok(boxes.some(b => b[6] === 24 && b[1] > 24));
    const door = boxes.find(b => b[6] === 58 && b[1] === 11);
    assert.ok((-sideX * (door[0] + door[3] / 2 + .5) - sideZ * (door[2] + door[5] / 2 - 13.5)) > 1.5);
  }
});
