const test = require('node:test');
const assert = require('node:assert/strict');
const createCruiseShip = require('../cruise.js');

function setup() {
  const ship=createCruiseShip(5,{WOOD:4,METAL:14,RUNWAY_MARK:45,DARK_RED:29,WATER:7});
  const blocks=new Map();
  function set(x,y,z,type) {
    assert.ok(ship.contains(x,z));
    const key=[x,y,z].join();
    if (type) blocks.set(key,type);
    else assert.ok(blocks.delete(key));
  }
  ship.build(set);
  return {ship,blocks,set};
}

test('rooms, crew and formal guests account for the whole manifest', () => {
  const {ship}=setup();
  assert.equal(ship.cabins.length,40);
  assert.equal(ship.passengers.length,50);
  assert.equal(ship.crew.length,6);
  assert.equal(ship.occupants.length,56);
  assert.equal(new Set(ship.occupants.map(p=>[p.x,p.y,p.z].join())).size,56);
  const guests=ship.passengers.filter(p=>p.room==='ballroom');
  assert.equal(guests.length,11);
  for (const p of guests) {
    assert.equal(p.look.outfit,'tux');
    assert.ok(p.z>42 && p.y===ship.middle);
  }
  for (const p of ship.crew) {
    assert.equal(p.look.outfit,'crew');
    assert.equal(p.look.top,16);
    assert.ok(p.z< -42 && p.y===ship.lower);
  }
  for (const c of ship.cabins) {
    const inside=ship.passengers.filter(p=>p.cabin===c);
    assert.equal(inside.length,c.home?0:1);
    for (const p of inside) assert.ok(p.y===c.y && Math.abs(p.z-c.z)<2 && Math.abs(p.x)>3);
  }
  for (const key of ['skin','height','width']) {
    assert.ok(new Set(ship.passengers.map(p=>p.look[key])).size>=5);
  }
});

test('walk from the closed cabin through both flights and breach only matching deck doors', () => {
  const {ship,blocks,set}=setup();
  const {x,y,z}=ship.zone;
  const pad=ship.cell(x,y,z);
  const start=ship.cell(...ship.spawn);
  assert.equal(ship.field(pad)[start.index],-1);
  assert.ok(ship.openDoor(set));
  assert.ok(!ship.openDoor(set));
  const steps=ship.field(pad);
  let n=start, climbs=0;
  while (n!==pad) {
    const next=n.links.find(m=>steps[m.index]===steps[n.index]-1);
    assert.ok(next);
    const gx=Math.floor(next.x), gz=Math.floor(next.z);
    if (next.y>n.y) {
      climbs++;
      assert.equal(blocks.get([gx,n.y,gz].join()),45);
    }
    for (let h=0;h<2;h++) assert.ok(!blocks.has([gx,next.y+h,gz].join()));
    n=next;
  }
  assert.equal(climbs,12);
  const locks=ship.cabins.filter(c=>c.locked);
  assert.equal(locks.length,10);
  for (const p of ship.occupants) {
    assert.equal(steps[ship.cell(p.x,p.y,p.z).index]<0,!!p.cabin?.locked);
  }
  for (const c of locks) {
    const hit=[c.x+.5,c.y+1.5,c.z+1.5];
    assert.ok(!ship.breach([c.x,c.y+3,c.z],set));
    assert.ok(ship.breach(hit,set));
    assert.ok(!ship.breach(hit,set));
    for (let dz=0;dz<2;dz++) for (let h=0;h<3;h++)
      assert.ok(!blocks.has([c.x,c.y+h,c.z+dz].join()));
  }
  const after=ship.field(pad);
  for (const p of ship.occupants) assert.ok(after[ship.cell(p.x,p.y,p.z).index]>=0);
});

test('flyover wakes both floors, locked occupants pace, and others reach the pool from both ends', () => {
  const {ship,set}=setup();
  const crowd=ship.occupants.map(passenger=>({...passenger,passenger,speed:1.7}));
  ship.tick(1,ship.spawn);
  for (const e of crowd) assert.ok(!ship.move(e,.1,56));
  ship.openDoor(set);
  const stairs=new Set();
  for (let i=0;i<600;i++) {
    ship.tick(.1,ship.spawn);
    for (const e of crowd) {
      ship.move(e,.1,56);
      if (e.cabin?.locked) assert.ok(Math.abs(e.x)>2 && e.y===e.cabin.y);
      if (e.y>ship.middle && e.y<ship.upper-1) stairs.add(Math.sign(e.z));
    }
  }
  assert.equal(stairs.size,2);
  assert.ok(crowd.filter(e=>e.y>=ship.upper-1).length>=10);
  assert.ok(crowd.every(e=>e.x!==e.passenger.x || e.z!==e.passenger.z));
});

test('drone waits for the upper deck and requires landing and proximity', () => {
  const {ship}=setup();
  const {x,y,z}=ship.zone;
  ship.tick(20,[x,ship.middle,z]);
  assert.equal(ship.elapsed,0);
  ship.tick(1.5,[x,y,z]);
  assert.equal(ship.ready,false);
  ship.tick(1,[x+5,y,z]);
  assert.equal(ship.ready,false);
  ship.tick(.1,[x,y,z]);
  assert.equal(ship.ready,true);
  assert.equal(ship.rescue.inside([x,ship.middle,z]),false);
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
