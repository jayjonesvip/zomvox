const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function load(url) {
  const tags = [];
  const window = { innerHeight: 844, innerWidth: 390, ZOMVOX_CONFIG: { buildVersion: 'test' } };
  const document = { createElement: () => ({}), head: { append: tag => tags.push(tag) } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../analytics.js'),'utf8'), {
    window, document, location: new URL(url), navigator: {}
  });
  return { window, tags, analytics: window.ZomVoxAnalytics };
}

test('local files and previews never initialize the production tag', () => {
  for (const url of ['file:///index.html','http://localhost:8000','https://preview.example.com/']) {
    const { window, tags } = load(url);
    assert.equal(tags.length, 0);
    assert.equal(window.dataLayer, undefined);
  }
});

test('one tag keeps campaign attribution without the gift fragment', () => {
  const { window, tags, analytics } = load('https://zomvox.com/?utm_source=test#gift=private');
  assert.equal(tags.length,1);
  const q = window.dataLayer;
  assert.equal(q[1][0],'config');
  assert.equal(q[1][2].page_location,'https://zomvox.com/?utm_source=test');
  analytics.levelStart('Forest Island', { hunt_mode:'frontier', rotation_slot:7 });
  assert.equal(q[2][1],'level_start');
  assert.equal(q[2][2].orientation,'portrait');
  assert.equal(q[2][2].rotation_slot,7);
  window.innerWidth = 950;
  analytics.levelEnd('Forest Island',false,{reason:'reroll',score:0,absent:NaN});
  assert.equal(q[3][1],'level_end');
  assert.equal(q[3][2].success,false);
  assert.equal(q[3][2].score,0);
  assert.equal(q[3][2].orientation,'landscape');
  assert.ok(!('absent' in q[3][2]));
  assert.ok(!JSON.stringify(q).includes('private'));
  window.gtag = () => { throw Error('blocked'); };
  assert.equal(analytics.track('hunt_report'),false);
});
