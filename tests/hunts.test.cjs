const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');

function run(day, edits = {}, won = true) {
  return H.evaluate({
    ...H.start('forest', 30, day),
    kills: 30, headshots: 30, bestCombo: 30, shots: 30, hits: 30,
    seconds: 120, revives: 0, ...edits
  }, won);
}

test('daily islands change at UTC midnight and remain in the normal goal range', () => {
  const prior = H.dayAt(Date.parse('2026-12-14T18:59:59-05:00'));
  const next = H.dayAt(Date.parse('2026-12-15T00:00:00Z'));
  assert.equal(next, prior + 1);
  assert.deepEqual(H.daily(prior), {day: 20801, seed: 476835385, biome: 'forest', goal: 38});
  assert.notEqual(H.daily(prior).seed, H.daily(next).seed);
  for (let day = next; day < next + 365; day++) {
    const {biome, goal, seed} = H.daily(day);
    assert.ok(H.biomes.includes(biome));
    assert.ok(goal >= 20 && goal <= 40);
    const list = H.loot(seed);
    assert.deepEqual(H.loot(seed), list);
    const common = list.filter(t => t === 0).length;
    const uncommon = list.filter(t => t === 1).length;
    assert.ok(common >= 2 && common <= 4 && uncommon >= 1 && uncommon <= 2);
  }
});

test('score weights, thresholds, zero attempts and failed extraction', () => {
  assert.deepEqual(run(1).points, [40,15,15,15,10,5]);
  assert.equal(run(1).score, 100);
  assert.equal(run(1, {}, false).grade, 'F');
  assert.equal(run(1, {shots:0,hits:0,headshots:0,damage:150,seconds:500,revives:1}).score, 40);
  assert.deepEqual([90,89,80,79,70,69,60,59,40,0].map(H.gradeOf), ['S','A','A','B','B','C','C','D','D','F']);
  assert.ok(run(1).badges.includes('Perfect run'));
  const wounded = run(1, {damage:50,revives:1,wounded:true});
  assert.ok(wounded.badges.includes('Last stand'));
  assert.ok(!wounded.badges.includes('Perfect run') && !wounded.badges.includes('Untouchable'));
});

test('retries keep the best score then fastest tie and do not multiply the streak', () => {
  const r = H.load();
  H.saveResult(r,run(10));
  H.saveResult(r,run(10,{seconds:80,damage:50}));
  H.saveResult(r,run(10,{seconds:108}));
  H.saveResult(r,run(10,{},false));
  assert.deepEqual(r.days[10].time,108);
  assert.equal(r.days[10].wins,3);
  assert.equal(r.bestTime,80);
  assert.equal(H.streak(r,11),1);
  H.saveResult(r,run(11));
  assert.equal(H.streak(r,11),2);
  assert.equal(H.streak(r,12),2);
  assert.equal(H.streak(r,13),0);
  H.saveResult(r,run(13));
  assert.equal(H.streak(r,13),1);
  assert.equal(r.bestDaily,2);
});

test('career survives serialization and separates island stats from daily records', () => {
  const r = H.load({wins: -1, islands:null, days:{bad:true}});
  H.saveResult(r,run(null,{crates:3,relic:true}));
  H.saveResult(r,run(null,{biome:'dunes',shots:60,hits:20,revives:1},false));
  const saved = H.load(JSON.parse(JSON.stringify(r)));
  assert.deepEqual(saved,r);
  assert.deepEqual(saved.days,{});
  assert.equal(saved.wins,1);
  assert.equal(saved.runs,2);
  assert.equal(saved.shots,90);
  assert.equal(saved.hits,50);
  assert.equal(saved.winStreak,0);
  assert.equal(saved.bestWins,1);
  assert.equal(saved.crates,3);
  assert.ok(saved.islands.forest.relic);
  assert.ok(saved.islands.dunes.visited);
  assert.equal(saved.islands.dunes.wins,0);
});
