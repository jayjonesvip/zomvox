const test = require('node:test');
const assert = require('node:assert/strict');
const createTrailer = require('../trailer.js');
const createPickupModels = require('../pickups.js');

test('the fifth wheel is repeatable, solid and at least 55 clear cells beyond the runway', () => {
  const directions = new Set();
  for (const dirX of [0,1]) {
    for (let seed = 1; seed <= 64; seed++) {
      const plan = { dirX, cx: seed % 8 - 4, cz: (seed * 5) % 8 - 4, halfWidth: 4 };
      const hash = (x,z) => Math.abs(Math.sin(71*x+37*z+seed)*9248) % 1;
      const make = () => createTrailer(plan, -70, 83, hash, (x,z) => 9 + (hash(x,z) > .7));
      const site = make();
      const cells = t => {
        const result = [];
        t.stamp((x,y,z) => result.push([x,y,z]));
        return result;
      };
      const stamped = cells(site);
      directions.add([site.fx,site.fz].join());
      assert.deepEqual(stamped,cells(make()));
      const columns = new Set();
      const blocked = new Set();
      for (const [x,y,z] of stamped) {
        assert.ok(site.contains(x,z));
        assert.ok(x >= -64 && x <= 77 && z >= -64 && z <= 77);
        const across = dirX ? z-plan.cz : x-plan.cx;
        assert.ok(Math.abs(across)-plan.halfWidth-1 >= 55);
        assert.ok(across*(dirX ? site.fz : site.fx) < 0);
        columns.add([x,z].join());
        if (y === site.elevation+2) blocked.add([x,z].join());
      }
      assert.equal(columns.size,30);
      assert.deepEqual(blocked,columns);
    }
  }
  assert.equal(directions.size,4);
});

test('a tiny custom island without outer desert skips the trailer', () => {
  assert.equal(createTrailer({dirX:1,cz:0,halfWidth:4},-12,12,()=>.5,()=>9),null);
});

test('nearby pickup markings face the viewer on all four sides and drop out at distance', () => {
  // Omit the box geometry to isolate the stencil faces in the dynamic mesh.
  const append = createPickupModels(() => {});
  for (const [kind,accent] of Object.entries({ammo:124,c4:125,perk:126,health:127})) {
    const drop = Object.freeze({kind,x:5,z:-3});
    for (const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const mesh = [];
      append(mesh,drop,1,[5+x*3,1.2,-3+z*3]);
      assert.ok(mesh.length > 54 && mesh.length % 54 === 0);
      assert.ok(mesh.every(Number.isFinite));
      for (let i=0; i<mesh.length; i+=9) {
        assert.deepEqual(mesh.slice(i+3,i+6),[x,0,z]);
        assert.equal(mesh[i+8],i<54 ? 99 : accent);
      }
    }
    const far = [];
    append(far,drop,1,[5,1,20]);
    assert.equal(far.length,0);
  }
});
