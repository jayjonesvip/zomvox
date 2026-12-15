const test = require('node:test');
const assert = require('node:assert/strict');
const draw = require('../infected.js');
const {advanceInfectedStep, infectedStepPose, infectedGaits} = draw;

function actor(kind) {
  return {variant:{kind}, walkCycle:.36, y:10};
}

for (const kind of Object.keys(infectedGaits)) {
  test(kind+' prepares, climbs once and settles even when steering stops', () => {
    const e = actor(kind);
    advanceInfectedStep(e,.05,10,10,false);
    assert.equal(infectedStepPose(e),null);
    advanceInfectedStep(e,.05,10,10,true);
    const ready = infectedStepPose(e);
    assert.ok(ready.knee>0 && ready.squat>0);
    advanceInfectedStep(e,.05,0,0,false);
    assert.equal(infectedStepPose(e),null);
    advanceInfectedStep(e,.05,10,10,true);
    advanceInfectedStep(e,.02,10,11,false);
    const step = e.terrainStep;
    assert.equal(step.change,1);
    assert.equal(step.lead,ready.lead);
    advanceInfectedStep(e,.02,11,11,false);
    assert.equal(e.terrainStep,step);
    assert.equal(step.age,.04);
    for (let i=0;i<60;i++) advanceInfectedStep(e,1/60,0,0,false);
    assert.equal(infectedStepPose(e),null);
    assert.equal(e.y,10);
  });

  test(kind+' tucks, plants and bends at all detail levels across frame rates', () => {
    for (const fps of [20,60,120]) for (const change of [1,-1,-2,-3]) {
      const e=actor(kind);
      const dt=1/fps;
      let tuck=0, compression=0, planted=false;
      for (let i=0;i<fps;i++) {
        const floor=10+change;
        e.y+=(floor-e.y)*dt*8;
        advanceInfectedStep(e,dt,i ? floor : 10,floor,false);
        const terrain=infectedStepPose(e);
        if (!terrain) break;
        assert.ok(Object.values(terrain).every(Number.isFinite));
        assert.ok(Math.abs(terrain.offset)<=.225001);
        tuck=Math.max(tuck,terrain.tuck);
        compression=Math.max(compression,terrain.squat);
        if (terrain.plant>.9) planted=true;
        for (const distance of [4,16,30]) {
          const parts=[];
          const pose=Object.freeze({kind,terrain:Object.freeze(terrain),cycle:i*dt*2%1,
            seed:.42,distance,skin:10,eye:9,left:1,right:1,motion:1,
            bend:.3,warning:1,winding:true,attack:0,time:i*dt});
          draw((...p)=>parts.push(p),pose);
          assert.ok(parts.every(p=>p.every(Number.isFinite) && p[3]>0 && p[4]>0 && p[5]>0));
          assert.equal(parts.filter(p=>p[6]===9).length,2);
        }
        assert.deepEqual(infectedStepPose(e),terrain);
      }
      assert.ok(tuck>.09 && planted && compression>.035);
      assert.equal(infectedStepPose(e),null);
    }
  });
}

test('the five climbs have distinct timing, reach and weight', () => {
  function crest(kind) {
    const e = actor(kind);
    advanceInfectedStep(e,.01,10,11,false);
    const {flight} = e.terrainStep;
    advanceInfectedStep(e,flight*.5-.01,11,11,false);
    const pose=infectedStepPose(e);
    advanceInfectedStep(e,flight*.5+.07,11,11,false);
    return {...pose,flight,compression:infectedStepPose(e).squat};
  }
  const {speedy,normal,brute,spitter,grey} = Object.fromEntries(
    Object.keys(infectedGaits).map(kind=>[kind,crest(kind)]));
  assert.ok(speedy.flight<normal.flight && grey.flight>brute.flight);
  assert.ok(speedy.knee>normal.knee && grey.knee<brute.knee);
  assert.ok(normal.raise>speedy.raise && brute.compression>normal.compression);
  assert.ok(spitter.lean>speedy.lean);
});

test('rapid crossings blend out the previous pose without retaining the staircase', () => {
  const e = actor('normal');
  for (const [from,to] of [[10,11],[11,12],[12,11],[11,10],[10,11]]) {
    const last=infectedStepPose(e);
    advanceInfectedStep(e,.001,from,to,false);
    assert.equal(e.terrainStep.change,to-from);
    if (last) assert.ok(Math.abs(infectedStepPose(e).offset-last.offset)<.01);
    advanceInfectedStep(e,.1,to,to,false);
    assert.equal(e.terrainStep.prior,null);
  }
  advanceInfectedStep(e,1,11,11,false);
  assert.equal(infectedStepPose(e),null);
});
