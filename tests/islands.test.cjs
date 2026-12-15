const test = require('node:test');
const assert = require('node:assert/strict');
const { create } = require('../islands.js');
const { biomes } = require('../hunts.js');
const trailer = require('../trailer.js');

const min = -112, max = 125, width = 154;
const sample = (key, seed) => create(key, seed, min, max, width, true);
function mask(inland) {
  const cells = [];
  for (let x=min; x<=max; x++) {
    for (let z=min; z<=max; z++) if (inland(x,z)) cells.push(x*512+z);
  }
  return cells;
}

test('all seven outlines depend on the seed and reproduce exactly for daily hunts', () => {
  const shapes = new Set();
  for (const key of biomes) {
    const first = mask(sample(key, 721456));
    assert.deepEqual(first, mask(sample(key, 721456)));
    assert.notDeepEqual(first, mask(sample(key, 721457)));
    shapes.add(first.join());
  }
  assert.equal(shapes.size, biomes.length);
});

test('coastlines retain the area budget, central drop and connected capes', () => {
  for (const key of biomes) {
    for (const seed of [0,1,9207,390734,729641,2147483647]) {
      const inland = sample(key, seed);
      const land = new Set(mask(inland));
      assert.ok(Math.abs(land.size - width**2) < width**2 * .005);
      for (let i=min; i<=max; i++) {
        assert.equal(inland(min,i)+inland(max,i)+inland(i,min)+inland(i,max), 0);
      }
      for (let x=-20; x<=20; x++) for (let z=-20; z<=20; z++) {
        if (x*x+z*z <= 400) assert.ok(inland(x,z));
      }
      const queue = [0];
      land.delete(0);
      for (let i=0; i<queue.length; i++) {
        for (const step of [512,-512,1,-1]) {
          const next = queue[i]+step;
          if (land.delete(next)) queue.push(next);
        }
      }
      assert.equal(land.size, 0, key+' left a detached tip');
    }
  }
});

test('Dustfield fits both runway headings and a remote trailer on the oval', () => {
  for (const horizontal of [true,false]) {
    for (let i=0; i<40; i++) {
      const seed = 7217*(i+1);
      const inland = create('dustfield', seed, min, max, width, horizontal);
      const plan = { dirX: +horizontal, cx: i%8-4, cz: (i*5)%8-4, halfWidth: 4 };
      for (let u=-49; u<=49; u++) for (let v=-21; v<=21; v++) {
        assert.ok(inland(plan.cx+(horizontal?u:v),plan.cz+(horizontal?v:u)));
      }
      // Constant rolls deliberately send every candidate into the same corner.
      const site = trailer(plan, -70, 83, () => .999, () => 10, inland);
      assert.ok(site);
      site.stamp((x,y,z) => {
        assert.ok(inland(x,z) >= 3);
        assert.ok(Math.abs(horizontal ? z-plan.cz : x-plan.cx) >= 60);
      });
    }
  }
});
