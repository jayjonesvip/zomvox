const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');
const P = H.progress;

function hunt(changes = {}, won = true) {
  return H.evaluate({ ...H.start('forest', 25), kills: 25, headshots: 25, shots: 25,
    hits: 25, seconds: 110, revives: 0, ...changes }, won);
}

test('one repeatable objective per seed, with no unreachable chest requirements', () => {
  const seeds = Array.from({length: 300}, (_, i) => H.roll(i + 1627));
  const full = [{}, {}, {relic:true}];
  const choices = crates => seeds.map(v => P.chooseMission(v, crates));
  assert.deepEqual(new Set(choices(full)), new Set(Object.keys(P.missions)));
  assert.deepEqual(choices(full), choices(full));
  assert.ok(!choices(full.slice(1)).includes('treasure'));
  assert.ok(!choices([{}, {}, {}]).includes('scavenger'));
});

test('five optional missions award 25 XP once, outside scoring and chain calculations', () => {
  const runs = [
    ['treasure', { crates: 2 }, { crates: 3 }],
    ['demolition', { c4Kills: 2 }, { c4Kills: 3 }],
    ['scavenger', { relic: false }, { relic: true, artifact: 2 }],
    ['sharpshooter', { headshots: 4 }, { headshots: 5 }],
    ['untouched', { bitten: true }, { bitten: false, damage: 8 }]
  ];
  for (const [side, short, met] of runs) {
    const record = H.load();
    const missed = H.saveResult(record, hunt({side, ...short}));
    assert.equal(missed.rewards.sideXP, 0);
    assert.equal(record.sideWins, 0);
    const normal = H.load();
    const baseline = H.saveResult(normal, hunt(met));
    const completed = H.saveResult(record, hunt({side, ...met}));
    assert.equal(completed.rewards.sideXP, 25);
    assert.equal(record.sideWins, 1);
    assert.equal(completed.rewards.base, baseline.rewards.base);
    assert.equal(completed.rewards.bonus, baseline.rewards.bonus);
    assert.equal(record.xp, missed.rewards.base + normal.xp + 25);
  }
});

test('earned side XP survives a loss, while a no-bite extraction needs a win', () => {
  const record = H.load();
  assert.equal(H.saveResult(record, hunt({side:'untouched'}, false)).rewards.sideXP, 0);
  assert.equal(H.saveResult(record, hunt({side:'sharpshooter'}, false)).rewards.sideXP, 25);
  assert.equal(record.flawless, 0);
  assert.equal(record.sideWins, 1);
  assert.equal(record.wins, 0);
  const daily = H.saveResult(record, hunt({side:'untouched', day: 44}));
  assert.equal(daily.rewards.firstDaily, true);
  assert.equal(daily.rewards.sideXP, 25);
  assert.equal(record.pendingXP, 0);
});

test('35 unique artifacts, duplicate protection and immediate persistence before extraction', () => {
  const record = H.load();
  const names = new Set();
  for (const biome of H.biomes) {
    for (let i = 0; i < 6; i++) {
      const run = H.start(biome, 20);
      const name = P.collect(record, run, .5);
      assert.equal(run.newFind, i < 5);
      names.add(name);
      const island = H.load(JSON.parse(JSON.stringify(record))).islands[biome];
      assert.equal(island.finds.length, Math.min(5, i + 1));
      assert.ok(island.visited && island.relic);
    }
  }
  assert.equal(names.size, 35);
  assert.equal(record.runs, 0);
});

test('daily retries award the same artifact even after a Frontier discovery', () => {
  const record = H.load();
  const take = day => P.collect(record, H.start('rocky', 20, day), .7);
  const first = take(55);
  assert.notEqual(take(null), first);
  assert.equal(take(55), first);
  assert.equal(record.islands.rocky.finds.length, 2);
});

test('legacy relics, medals and scores migrate without inventing flawless hunts or kills', () => {
  const record = H.load({kills: 500, headshots: 125, perfect: 2, bestWins: 5, xp: 2000, crest:'forest',
    islands: {forest:{relic:true, score:91, wins:3}, dunes:{finds:[2,2,3,-1,8,'4']}}});
  assert.deepEqual(record.islands.forest.finds,[0]);
  assert.deepEqual(record.islands.dunes.finds,[2,3]);
  assert.equal(record.islands.forest.kills,0);
  assert.equal(record.islands.forest.flawless,0);
  assert.equal(record.crest,null);
  assert.equal(P.medals(record).filter(m=>m.earned).length,3);
  assert.deepEqual(H.load(JSON.parse(JSON.stringify(record))), record);
});

test('all eight medals stay unlocked and are announced only once', () => {
  const record = H.load();
  const medals = [];
  for (let i = 0; i < 105; i++) {
    const result = H.saveResult(record, hunt({biome:H.biomes[i%7]}));
    medals.push(...result.medals.map(m=>m.name));
  }
  assert.equal(medals.length,8);
  assert.equal(new Set(medals).size,8);
  H.saveResult(record, hunt({},false));
  assert.equal(P.medals(H.load(record)).filter(m=>m.earned).length,8);
});

test('mastery is island-specific, requires all five goals and keeps the chosen crest', () => {
  const record = H.load();
  for (let i=0; i<5; i++) H.saveResult(record,hunt());
  const forest = record.islands.forest;
  assert.equal(P.mastery(forest).percent,80);
  for (let i=0; i<4; i++) P.collect(record,H.start('forest',25),0);
  const attempt = H.start('forest',25);
  attempt.wasMastered = P.mastery(forest).mastered;
  P.collect(record,attempt,.9);
  const final = H.saveResult(record,hunt({...attempt,kills:25,headshots:0},false));
  assert.ok(final.mastered);
  assert.equal(P.mastery(forest).percent,100);
  assert.equal(H.saveResult(record,hunt()).mastered,false);
  assert.equal(P.mastery(record.islands.swamp).percent,0);
  record.crest = 'forest';
  assert.equal(H.load(record).crest,'forest');
  for (const patch of [{wins:4},{kills:99},{score:89},{finds:[0,1,2,3]},{flawless:0}]) {
    assert.equal(P.mastery({...forest,...patch}).mastered,false);
  }
});
