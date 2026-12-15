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

test('hunt targets span 20 to 30 evenly and average 25', () => {
  const goals = Array.from({length: 1100}, (_, i) => H.huntGoal((i + .5) / 1100));
  assert.equal(H.huntGoal(0), 20);
  assert.equal(H.huntGoal(1 - Number.EPSILON), 30);
  for (let goal = 20; goal <= 30; goal++) {
    assert.equal(goals.filter(value => value === goal).length, 100);
  }
  assert.equal(goals.reduce((a, b) => a + b) / goals.length, 25);
});

test('daily islands change at UTC midnight and remain in the normal goal range', () => {
  const prior = H.dayAt(Date.parse('2026-12-14T18:59:59-05:00'));
  const next = H.dayAt(Date.parse('2026-12-15T00:00:00Z'));
  assert.equal(next, prior + 1);
  assert.deepEqual(H.daily(prior), {day: 20801, seed: 476835385, biome: 'forest', goal: 29});
  assert.notEqual(H.daily(prior).seed, H.daily(next).seed);
  for (let day = next; day < next + 365; day++) {
    const {biome, goal, seed} = H.daily(day);
    assert.ok(H.biomes.includes(biome));
    assert.ok(goal >= 20 && goal <= 30);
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

test('older records receive credit once and level thresholds stay continuous', () => {
  const r = H.load({kills:20, crates:2, wins:1});
  assert.equal(r.xp,90);
  assert.equal(H.load(JSON.parse(JSON.stringify(r))).xp,90);
  for (let n = 1; n <= 20; n++) {
    const threshold = 50*n*(n+3);
    assert.equal(H.rank(threshold-1).level,n);
    assert.equal(H.rank(threshold-1).remaining,1);
    assert.equal(H.rank(threshold).progress,0);
    assert.equal(H.rank(threshold).level,n+1);
  }
});

test('regular extraction chains boost XP up to twice the base, bank once and never alter grades', () => {
  const r = H.load();
  let carry = null;
  let saved = 0;
  for (let n = 1; n <= 6; n++) {
    const result = run(null);
    const { rewards } = H.saveResult(r,result,carry);
    assert.equal(rewards.length,n);
    assert.equal(rewards.base,160);
    assert.equal(rewards.bonus,Math.min(n,4)*40);
    assert.equal(result.score,100);
    assert.equal(r.xp,n*160);
    saved += rewards.bonus;
    assert.equal(r.pendingXP,saved);
    if (n < 6) {
      carry = H.continueChain(r,n);
      assert.equal(r.pendingXP,0);
    }
  }
  const reloaded = H.load(JSON.parse(JSON.stringify(r)));
  assert.equal(H.bank(reloaded),saved);
  assert.equal(H.bank(reloaded),0);
  assert.equal(reloaded.xp,960+saved);
  assert.equal(reloaded.bestChain,6);
});

test('abandoning a continuation costs only the pending bonus, daily retries have no stakes', () => {
  const r = H.load();
  H.saveResult(r,run(null));
  const carry = H.continueChain(r,1);
  const failed = H.saveResult(r,run(null,{kills:3,headshots:1},false),carry);
  assert.equal(failed.rewards.lost,40);
  assert.equal(r.xp,166);
  assert.equal(H.bank(r),0);
  const daily = H.saveResult(r,run(5));
  assert.equal(daily.rewards.base,210);
  assert.equal(H.saveResult(r,run(5)).rewards.base,160);
  assert.equal(r.pendingXP,0);
  assert.equal(r.bestChain,1);
});
