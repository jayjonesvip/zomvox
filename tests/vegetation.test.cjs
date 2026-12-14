const test = require('node:test');
const assert = require('node:assert/strict');
const build = require('../vegetation.js');

function render(plant, biome) {
  const opaque = [], detail = [];
  const hash = (x, z) => {
    const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  build(plant, biome, hash, opaque, detail, (batch, ...box) => batch.push(box));
  return { opaque, detail };
}

// Check that everything connects to the trunk even if nearby detail is culled.
function checkConnected(boxes) {
  const seen = new Set([boxes[0]]);
  for (const a of seen) {
    for (const b of boxes) {
      if (seen.has(b)) continue;
      if ([0, 1, 2].every(i => a[i] <= b[i] + b[i + 3] + 1e-6 &&
          b[i] <= a[i] + a[i + 3] + 1e-6)) seen.add(b);
    }
  }
  assert.equal(seen.size, boxes.length, 'Detached parts: ' + JSON.stringify(boxes.filter(b => !seen.has(b))));
}

for (const biome of ['forest', 'swamp', 'ashlands', 'tundra', 'rocky', 'dunes', 'dustfield']) {
  test(biome + ' vegetation stays seeded, rooted and connected at both detail levels', () => {
    for (let i = 0; i < 36; i++) {
      const plant = { x: i - 18, h: 12, z: 16 - i * 2, height: 6 + i % 3 };
      if (biome === 'ashlands' || (biome === 'swamp' && i % 2)) {
        Object.assign(plant, { height: 6, armY: 5 + i % 2, armX: i % 2 ? 1 : -1, armZ: i % 4 < 2 ? 1 : -1 });
      } else if (biome === 'tundra') {
        plant.height++;
      } else if (biome === 'dunes' || biome === 'dustfield') {
        plant.height -= 2;
        Object.assign(plant, { armA: i % 2 ? 1 : -1, yA: 1, armB: plant.height === 6 ? 1 : 0, yB: 3 });
      }
      const result = render(Object.freeze(plant), biome);
      assert.deepEqual(result, render(plant, biome));
      const all = result.opaque.concat(result.detail);
      assert.equal(Math.min(...all.map(b => b[1])), plant.h + 1);
      for (const b of all) {
        assert.ok(b.every(Number.isFinite));
        assert.ok(b[3] > 0 && b[4] > 0 && b[5] > 0);
      }
      checkConnected(result.opaque);
      checkConnected(all);
    }
  });
}
