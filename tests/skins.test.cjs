const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../hunts.js');
const skins = H.skins;

function run(changes = {}, won = true) {
  return H.evaluate({ ...H.start('dustfield',25), kills:25, shots:25, hits:25,
    headshots:25, seconds:100, revives:0, ...changes }, won);
}

test('a new survivor owns Frontier and cannot load a locked or unknown skin', () => {
  assert.deepEqual(skins.collected(H.load()).map(s => s.id), ['frontier']);
  for (const skin of ['gold', 'unknown', null, 5, '__proto__']) {
    assert.equal(H.load({skin, gold:true}).skin, 'frontier');
  }
});

test('each finish unlocks exactly at its threshold and survives reloading', () => {
  const levels = [
    ['arctic', n => ({islands:{tundra:{wins:n}}}),10],
    ['rust', n => ({islands:{dustfield:{wins:n}}}),10],
    ['toxic', n => ({barrels:n}),50],
    ['obsidian', n => ({xp:n}),20900],
    ['gold', n => ({sGrades:n}),25],
    ['infected', n => ({kills:n}),5000]
  ];
  for (const [skin, values, target] of levels) {
    assert.equal(H.load({skin,...values(target-1)}).skin, 'frontier');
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
  assert.equal(legacy.skin,'frontier');
  assert.equal(H.load(legacy).sGrades,4);
  assert.equal(H.load({islands:{forest:{score:91},dunes:{score:95}}}).sGrades,2);
});

test('crossing multiple milestones announces them once without changing grade or XP', () => {
  const r = H.load({sGrades:24, barrels:49, kills:4999, islands:{dustfield:{wins:9}},xp:0});
  const result = H.saveResult(r,run({barrels:1}));
  assert.deepEqual(result.finishes.map(s=>s.id),['rust','toxic','gold','infected']);
  assert.equal(r.skin,'frontier');
  assert.equal(r.xp,150);
  assert.equal(result.rewards.bonus,38);
  assert.equal(r.sGrades,25);
  assert.deepEqual(H.saveResult(r,run()).finishes,[]);
});

test('barrel and kill totals accrue on loss, while wins and S grades require extraction', () => {
  const r = H.load({sGrades:24, barrels:49, kills:4999, islands:{dustfield:{wins:9}}});
  assert.deepEqual(H.saveResult(r,run({barrels:2},false)).finishes.map(s=>s.id),['toxic','infected']);
  assert.equal(r.sGrades,24);
  assert.equal(r.islands.dustfield.wins,9);
  assert.equal(r.barrels,51);
});
