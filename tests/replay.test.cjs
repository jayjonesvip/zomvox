const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');

test('Frontier cycles visit every biome once and respect reloads and boundaries', () => {
  let record = H.load();
  let last;
  for (let cycle = 0; cycle < 60; cycle++) {
    const seen = new Set();
    for (let i = 0; i < H.biomes.length; i++) {
      const value = cycle < 2 ? 0 : cycle < 4 ? .999999 : H.roll(cycle * 7 + i);
      const biome = H.drawFrontier(record, value);
      assert.ok(H.biomes.includes(biome));
      assert.notEqual(biome, last);
      last = biome;
      seen.add(biome);
      const daily = H.daily(20700 + cycle);
      H.start(daily.biome, daily.goal, daily.day);
      assert.deepEqual(H.daily(daily.day), daily);
      record = H.load(JSON.parse(JSON.stringify(record)));
      assert.deepEqual(record.frontierCycle, [...seen]);
    }
    assert.equal(seen.size, H.biomes.length);
  }
});

test('invalid and old rotation data do not lose career progress', () => {
  assert.deepEqual(H.load({frontierCycle: 'forest'}).frontierCycle, []);
  const r = H.load({wins: 37, frontierCycle: ['forest','forest',42,'removed','swamp']});
  assert.deepEqual(r.frontierCycle, ['forest','swamp']);
  assert.equal(r.wins,37);
  assert.ok(!['forest','swamp'].includes(H.drawFrontier(r, .2)));
});

test('hint chooses the closest unfinished reward and never teases the gift', () => {
  const r = H.load();
  const hint = () => H.almostUnlocked(r, 'dustfield');
  assert.equal(hint(),null);
  r.islands.dustfield.wins = 7;
  assert.equal(hint().id,'rust');
  r.headshots = 94;
  assert.equal(hint().item.name,'Deadeye');
  r.headshots = 100;
  r.islands.dustfield.wins = 10;
  assert.equal(hint(),null);
  r.neonPulse = true;
  assert.equal(hint(),null);
  r.barrels = 49;
  assert.equal(hint().id,'toxic');
  H.saveResult(r,H.evaluate({...H.start('dunes',25),headshots:0,kills:0,revives:0,barrels:1},false));
  assert.equal(hint(),null);
});

test('a broken or previously earned streak never shows as one win away', () => {
  const r = H.load({bestWins:4,winStreak:4});
  assert.equal(H.almostUnlocked(r).item.name,'Unbreakable');
  r.winStreak = 0;
  assert.equal(H.almostUnlocked(r),null);
  r.winStreak = 4;
  r.bestWins = 5;
  assert.equal(H.almostUnlocked(r),null);
});

test('crest hint identifies the remaining goal and favors the current island in a tie', () => {
  const island = {wins: 5,kills:100,score:90,flawless:1,finds:[1,2,3]};
  const r = H.load({islands:{forest:island,swamp:island}});
  const hint = H.almostUnlocked(r,'swamp');
  assert.equal(hint.id,'swamp');
  assert.equal(hint.kind,'crest');
  assert.match(hint.task,/artifacts.*3\/5/);
  r.islands.swamp.finds.push(0,4);
  assert.equal(H.almostUnlocked(r,'swamp').id,'forest');
});
