const test = require('node:test');
const assert = require('node:assert/strict');
const { biomes } = require('../hunts.js');
const sky = require('../sky.js');
const drawInfected = require('../infected.js');

test('each island has its own daylight and bounded transitions at dusk', () => {
  const palettes = new Set();
  for (const biome of biomes) {
    for (const day of [0,.1,.31,.6,1]) {
      const { sky: top, horizon, twilight, cover } = sky.colors(biome, day);
      assert.ok([...top,...horizon,twilight,cover].every(v => v >= 0 && v <= 1));
      if (day === 1) palettes.add(top.join());
    }
  }
  assert.equal(palettes.size, biomes.length);
});

test('cloud texture is deterministic and contains clear and cloudy areas', () => {
  const tile = sky.cloudMap(256);
  assert.deepEqual(tile,sky.cloudMap(256));
  assert.equal(tile.length,256*256);
  assert.ok(tile.some(v => v < 75) && tile.some(v => v > 180));
});

test('all five models retain attack cues with fewer parts at distance', () => {
  for (const [kind,skin] of Object.entries({normal:10,grey:35,speedy:18,spitter:46,brute:19})) {
    const render = (distance,winding) => {
      const boxes = [];
      const pose = Object.freeze({
        kind, skin, distance, seed:.31, attack:.73, left:1.3, right:1.1, bend:.14,
        swing:-.48, warning:winding ? .45 : 0, winding, mouthOpen:winding, time:45,
        eye:winding ? 9 : 21
      });
      drawInfected((...part) => boxes.push(part),pose);
      for (const part of boxes) {
        assert.ok(part.every(Number.isFinite));
        assert.ok(part.slice(3,6).every(v => v > 0));
      }
      assert.equal(boxes.filter(part => part[6] === pose.eye).length,2);
      assert.ok(!boxes.some(part => part[6] === 104));
      if (kind === 'spitter' && winding) assert.ok(boxes.some(p => p[6] === 23 && p[2] < -.43));
      return boxes.length;
    };
    assert.ok(render(4,true) > render(15,true));
    assert.ok(render(15,true) > render(30,true));
    render(4,false);
  }
});
