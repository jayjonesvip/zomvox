const test = require('node:test');
const assert = require('node:assert/strict');
const createCruiseShip = require('../cruise.js');

test('both decks and all passengers are reachable from the cabin', () => {
  const ship = createCruiseShip(5, {});
  const floors = new Map();
  const cells = new Set();
  ship.build((x,y,z) => {
    assert.ok(ship.contains(x,z));
    cells.add([x,y,z].join());
  });
  for (const cabin of ship.cabins) {
    const occupants = ship.passengers.filter(p => p.cabin === cabin);
    assert.equal(occupants.length, cabin.locked ? 1 : 0);
    const {x,z} = cabin;
    const hit = [x+.5,ship.lower+1.5,z+1.5];
    assert.equal(cells.has(hit.map(Math.floor).join()), cabin.locked);
    const remove = (a,b,c,type) => {
      assert.equal(type, 0);
      assert.ok(cells.delete([a,b,c].join()));
    };
    assert.equal(ship.breach([x,ship.lower+3,z],remove), false);
    const locked = cabin.locked;
    assert.equal(ship.breach(hit,remove), locked);
    assert.equal(ship.breach(hit,remove), false);
    for (let h=0;h<3;h++) for (let dz=0;dz<2;dz++)
      assert.ok(!cells.has([x,ship.lower+h,z+dz].join()));
  }
  for (const cell of cells) {
    const [x,y,z] = cell.split(',').map(Number);
    floors.set([x,z].join(),y+1);
  }
  const seen = new Set(['0,-30']);
  for (const key of seen) {
    const [x,z] = key.split(',').map(Number);
    for (const next of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]) {
      if (Math.abs(floors.get(next.join()) - floors.get(key)) <= 1) seen.add(next.join());
    }
  }
  assert.equal(ship.passengers.length, 50);
  assert.equal(ship.crew.length, 6);
  assert.equal(ship.occupants.length, 56);
  assert.equal(new Set(ship.occupants.map(p => [p.x,p.z].join())).size,56);
  for (const {look} of ship.crew) {
    assert.equal(look.outfit,'crew');
    assert.equal(look.top,16);
    assert.equal(look.shorts,16);
  }
  for (const {x,y,z} of [ship.zone, ...ship.occupants]) {
    const key = [Math.floor(x),Math.floor(z)].join();
    assert.ok(seen.has(key), key);
    assert.equal(floors.get(key), y);
  }
  assert.ok(ship.zone.y > ship.lower);
});

test('cruise passengers have varied proportions, skin tones and vacation clothing', () => {
  const {passengers, cabins} = createCruiseShip(5, {});
  assert.equal(cabins.filter(c=>c.locked).length,4);
  assert.equal(cabins.filter(c=>!c.locked).length,2);
  const values = key => new Set(passengers.map(p=>p.look[key]));
  assert.deepEqual(values('outfit'),new Set(['aloha','tank','swimsuit','trunks']));
  for (const key of ['skin','height','width']) assert.ok(values(key).size >= 5);
});

test('drone waits for the stairs and crate requires landing and proximity', () => {
  const ship = createCruiseShip(5, {});
  ship.tick(20, [.5,ship.lower,-29.5]);
  assert.equal(ship.elapsed, 0);
  const {x,y,z} = ship.zone;
  ship.tick(1.5, [x,y,z]);
  assert.equal(ship.ready, false);
  ship.tick(1, [x+5,y,z]);
  assert.equal(ship.ready, false);
  ship.tick(.1, [x,y,z]);
  assert.equal(ship.ready, true);
  ship.opened = true;
  ship.tick(.1, [x,y,z]);
  assert.equal(ship.ready, false);
  ship.draw([], (_,x) => assert.ok(Math.abs(x)>3), assert.fail);
});

test('rescue flies in, waits for a clear pad and lands only once', () => {
  const {rescue, zone} = createCruiseShip(5, {});
  const center = [zone.x,zone.y,zone.z];
  const clear = [zone.x,zone.y,zone.z-5];
  const start = rescue.position();
  assert.ok(start.x > zone.x+12);
  assert.ok(start.y > zone.y);
  assert.equal(rescue.advance(2,center),false);
  assert.ok(rescue.position().x < start.x);
  assert.equal(rescue.advance(30,center),false);
  assert.equal(rescue.waiting,true);
  assert.equal(rescue.blocks(center),false);
  assert.ok(rescue.position().y > zone.y);
  assert.equal(rescue.advance(1,clear),false);
  assert.equal(rescue.blocks(center),true);
  assert.equal(rescue.blocks(clear),false);
  assert.equal(rescue.advance(2,clear),true);
  assert.deepEqual(rescue.position(),zone);
  assert.equal(rescue.advance(60,clear),false);
  assert.equal(rescue.landed,true);
  assert.equal(rescue.canBoard(clear),false);
});

test('boarding requires touchdown and a side door on the upper deck', () => {
  const {rescue, zone, lower} = createCruiseShip(5, {});
  const {x,y,z} = zone;
  const side = [x,y,z+2];
  assert.equal(rescue.canBoard(side),false);
  rescue.advance(8,side);
  assert.ok(rescue.canBoard(side));
  assert.ok(rescue.canBoard([x,y,z-2]));
  assert.equal(rescue.canBoard([x,lower,z+2]),false);
  assert.equal(rescue.canBoard([x+4,y,z]),false);
  assert.equal(rescue.canBoard([x,y,z]),false);
});
