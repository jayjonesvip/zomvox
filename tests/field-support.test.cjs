const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');
const S = require('../field-support.js');

const player = { pos: [10, 2, 10], yaw: 0 };
const infected = (dx, dz, extra) => ({ x: 10 + dx, y: 2, z: 10 + dz, hp: 1, emerge: 1, ...extra });

test('per-life milestones limit session perk drops and stay useful during extraction', () => {
  const earned = [];
  for (let kills = 0; kills <= 50; kills++) {
    const reward = S.reward(kills);
    if (reward) earned.push([kills, reward]);
  }
  assert.deepEqual(earned, [
    [5, 'supplies'], [10, 'perk'], [15, 'uav'], [20, 'supplies'],
    [25, 'perk'], [30, 'uav'], [35, 'supplies'], [40, 'supplies'],
    [45, 'supplies'], [50, 'supplies']
  ]);
});

test('regular and daily hunts get independent timers using only elapsed game time', () => {
  const a = H.start('forest', 30);
  const b = H.start('dustfield', 30, 12345);
  a.uav = S.duration;
  S.tick(a, 25);
  assert.equal(a.uav, 5);
  assert.equal(b.uav, 0);
  a.magnet = S.duration;
  S.tick(a, 5);
  assert.equal(a.uav, 0);
  assert.equal(a.magnet, 25);
  S.tick(a, 30);
  assert.equal(a.magnet, 0);
  assert.equal(a.uav, 0);
});

test('scope follows the camera through all four headings', () => {
  for (const [yaw, x, z] of [[0, 0, 6], [Math.PI/2, 6, 0], [Math.PI, 0, -6], [-Math.PI/2, -6, 0]]) {
    const result = S.scan({ ...player, yaw }, [
      infected(x,z), infected(-z,x), infected(-x,-z), infected(z,-x)
    ]);
    assert.equal(result.behind, 1);
    const [front, right, back, left] = result.contacts;
    assert.ok(front.y < 56 && right.x > 56 && back.y > 56 && left.x < 56);
  }
});

test('rear callouts count only living, emerged contacts in the 16-block radius', () => {
  const result = S.scan(player, [
    infected(0,-16), infected(0,-16.1), infected(12,-12), infected(0,-4,{ hp:0 }),
    infected(-4,-6,{ dead:true }), infected(0,-5,{ emerge:.99 }), infected(1,0)
  ]);
  assert.equal(result.behind, 1);
  assert.equal(result.contacts.length, 2);
  for (const {x,y} of result.contacts) {
    const radius = Math.hypot(x - 56, y - 56);
    assert.ok(radius >= 10 && radius <= 46);
  }
});

test('warnings require nearby threats at a similar height on three sides or a close brute', () => {
  const brute = { variant: { kind: 'brute' } };
  assert.equal(S.scan(player, [infected(0,9,brute),infected(1,0,{ ...brute, y:9 })]).warning, null);
  assert.equal(S.scan(player, [infected(0,7,brute)]).warning, 'brute');
  const crowd = [infected(1,4), infected(-1,3), infected(-4,0)];
  assert.equal(S.scan(player, crowd).warning, null);
  assert.equal(S.scan(player, [...crowd, infected(1,-4,brute)]).warning, 'surrounded');
});

test('extraction revives target 15 blocks from the beacon instead of the ring edge', () => {
  const ground = [6, 7, 12, 14.7, 15, 15, 16].map(d => ({ d }));
  assert.equal(S.extractionDrop(ground, () => true), ground[4]);
  assert.equal(S.extractionDrop(ground, spot => spot.d !== 15), ground[3]);
  assert.equal(S.extractionDrop(ground, spot => spot.d >= 16), ground[6]);
});

test('a constrained island uses the closest safe distance, skipping obstructed ground', () => {
  const ground = [5.5, 8, 11, 14, 15, 17].map(d => ({ d }));
  assert.equal(S.extractionDrop(ground, s => s.d < 12), ground[2]);
  assert.equal(S.extractionDrop(ground, s => s.d < 12 || s.d > 16), ground[5]);
  assert.equal(S.extractionDrop(ground, () => false), null);
});
