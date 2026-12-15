const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');
const skins = H.skins;

function run(changes = {}, won = true) {
  return H.evaluate({ ...H.start('dustfield',25), kills:25, shots:25, hits:25,
    headshots:25, seconds:100, revives:0, ...changes }, won);
}

test('a new survivor owns Graphite and cannot load a locked or unknown skin', () => {
  assert.deepEqual(skins.collected(H.load()).map(s => s.id), ['graphite']);
  for (const skin of ['frontier', 'gold', 'unknown', null, 5, '__proto__']) {
    assert.equal(H.load({skin, gold:true}).skin, 'graphite');
  }
});

test('each finish unlocks exactly at its threshold and survives reloading', () => {
  const levels = [
    ['frontier', n => ({wins:n}),1],
    ['arctic', n => ({islands:{tundra:{wins:n}}}),10],
    ['rust', n => ({islands:{dustfield:{wins:n}}}),10],
    ['toxic', n => ({barrels:n}),50],
    ['obsidian', n => ({xp:n}),20900],
    ['gold', n => ({sGrades:n}),25],
    ['infected', n => ({kills:n}),5000]
  ];
  for (const [skin, values, target] of levels) {
    assert.equal(H.load({skin,...values(target-1)}).skin, 'graphite');
    const saved = H.load({skin,...values(target)});
    assert.equal(saved.skin, skin);
    assert.equal(H.load(JSON.parse(JSON.stringify(saved))).skin, skin);
    assert.ok(skins.icon(skins.get(skin)).includes('<svg'));
  }
});

test('old saves credit provable S grades only once and keep the gold reticle separate', () => {
  const legacy = H.load({perfect:4, gold:true, islands:{forest:{score:92}},
    days:{1:{score:90,wins:2},2:{score:95,wins:1},3:{score:86,wins:5}}});
  assert.equal(legacy.sGrades,4);
  assert.equal(legacy.barrels,0);
  assert.equal(legacy.skin,'graphite');
  assert.equal(H.load(legacy).sGrades,4);
  assert.equal(H.load({islands:{forest:{score:91},dunes:{score:95}}}).sGrades,2);
});

test('crossing multiple milestones announces them once without changing grade or XP', () => {
  const r = H.load({wins:9, sGrades:24, barrels:49, kills:4999, islands:{dustfield:{wins:9}},xp:0});
  const result = H.saveResult(r,run({barrels:1}));
  assert.deepEqual(result.finishes.map(s=>s.id),['rust','toxic','gold','infected']);
  assert.equal(r.skin,'graphite');
  assert.equal(r.xp,150);
  assert.equal(result.rewards.bonus,38);
  assert.equal(r.sGrades,25);
  assert.deepEqual(H.saveResult(r,run()).finishes,[]);
});

test('barrel and kill totals accrue on loss, while wins and S grades require extraction', () => {
  const r = H.load({wins:9, sGrades:24, barrels:49, kills:4999, islands:{dustfield:{wins:9}}});
  assert.deepEqual(H.saveResult(r,run({barrels:2},false)).finishes.map(s=>s.id),['toxic','infected']);
  assert.equal(r.sGrades,24);
  assert.equal(r.islands.dustfield.wins,9);
  assert.equal(r.barrels,51);
});

test('the first extraction in either mode unlocks Frontier once without changing the equipped finish', () => {
  for (const day of [null, 1234]) {
    const record = H.load({skin:'frontier'});
    assert.deepEqual(H.saveResult(record,run({day},false)).finishes, []);
    assert.equal(skins.owned(record,skins.get('frontier')), false);
    const win = H.saveResult(record,run({day}));
    assert.deepEqual(win.finishes.map(s => s.id), ['frontier']);
    assert.equal(record.skin,'graphite');
    const saved = H.load(JSON.parse(JSON.stringify(record)));
    assert.equal(skins.owned(saved,skins.get('frontier')), true);
    assert.deepEqual(H.saveResult(saved,run({day})).finishes, []);
    assert.equal(H.load({...saved,skin:'frontier'}).skin,'frontier');
  }
});

test('returning survivors keep eligible equipped finishes and Frontier access', () => {
  for (const skin of ['frontier','arctic','graphite']) {
    const record = H.load({wins:10, islands:{tundra:{wins:10}}, skin});
    assert.equal(record.skin,skin);
    assert.equal(skins.owned(record,skins.get('frontier')),true);
  }
});

test('each equipped finish has a distinct readable glow shared with its icon', () => {
  const channels = hex => hex.slice(1).match(/../g).map(c => parseInt(c, 16));
  const intensity = hex => channels(hex).reduce((sum, n, i) => sum + n * [.2126,.7152,.0722][i], 0);
  const glows = new Set();
  for (const skin of skins.list) {
    const glow = skin.colors[4];
    assert.match(glow, /^#[0-9a-f]{6}$/i);
    assert.match(skin.edge, /^#[0-9a-f]{6}$/i);
    assert.ok(skins.icon(skin).includes('fill="' + glow + '"'));
    assert.ok(intensity(glow) > intensity(skin.edge), skin.id);
    if (skin.id === 'graphite') {
      for (const color of [glow, skin.edge]) assert.equal(new Set(channels(color)).size, 1);
    }
    glows.add(glow);
  }
  assert.equal(glows.size, skins.list.length);
});

test('the gift stays hidden until claimed and can then be equipped across saves', () => {
  for (const neonPulse of [undefined, false, 'true', 1]) {
    const locked = H.load({skin:'pulse', neonPulse, kills:9000, wins:100, sGrades:50});
    assert.equal(locked.skin, 'graphite');
    assert.ok(!skins.visible(locked).includes(skins.get('pulse')));
  }
  const career = H.load({neonPulse:true, wins:1, skin:'frontier'});
  assert.equal(career.skin, 'frontier');
  assert.deepEqual(skins.collected(career).map(s => s.id), ['graphite','frontier','pulse']);
  assert.ok(skins.visible(career).includes(skins.get('pulse')));
  career.skin = 'pulse';
  assert.equal(H.load(JSON.parse(JSON.stringify(career))).skin, 'pulse');
  assert.deepEqual(H.saveResult(career, run()).finishes, []);
});

test('unknown gift codes and skin names grant no unlocks or career changes', async () => {
  const career = H.load({wins:1, skin:'frontier'});
  const before = JSON.stringify(career);
  for (const hash of ['', '#gift=', '#gift=gold', '#gift=pulse', '#gift=' + '0'.repeat(24), '#gift=__proto__']) {
    assert.equal(await skins.redeemGift(career, hash), null);
  }
  assert.equal(JSON.stringify(career), before);
});
