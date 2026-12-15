const test = require('node:test');
const assert = require('node:assert/strict');
const draw = require('../infected.js');
const { infectedGaits, infectedWalk, advanceInfectedWalk } = draw;
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-7, a+' != '+b);

for (const [kind,gait] of Object.entries(infectedGaits)) {
  test(kind+' steps track distance, reverse during retreat and pause when blocked', () => {
    const actor = () => ({variant:{kind,scale:.85},face:0,walkCycle:.07,moveBlend:0});
    for (const [x,z] of [[0,-1],[0,1],[1,0]]) {
      const e=actor();
      const d=gait.stride*.85*.15;
      advanceInfectedWalk(e,x*d,z*d,.04);
      close(e.walkCycle,.22);
      const pose = phase => infectedWalk(kind,phase,1,.4,e.walkForward,e.walkSide).step(-1);
      const a=pose(.07), b=pose(e.walkCycle);
      close(a.lift,0);
      close(b.lift,0);
      close((b.x-a.x)*.85+x*d,0);
      close((b.z-a.z)*.85+z*d,0);
      const stopped={...e};
      advanceInfectedWalk(e,0,0,.25);
      assert.deepEqual(e,stopped);
      const f=actor();
      for(let i=0;i<4;i++) advanceInfectedWalk(f,x*d/4,z*d/4,.01);
      close(f.walkCycle,e.walkCycle);
    }
  });

  test(kind+' articulated boots stay above the floor and the two legs alternate', () => {
    let lifted=0;
    for(let i=0;i<100;i++) {
      const cycle=i/100;
      const walk=infectedWalk(kind,cycle,1,.2);
      const left=walk.step(-1);
      close(left.z,infectedWalk(kind,(cycle+.5)%1,1,.2).step(1).z);
      if(left.lift>.01) lifted++;
      for (const distance of [5,14,30]) {
        const pose=Object.freeze({kind,cycle,motion:1,distance,seed:.2,skin:10,eye:12,
          left:.2,right:.2,bend:.3,attack:0,warning:0,time:i/30});
        const parts=[];
        draw((...args)=>parts.push(args),pose);
        assert.ok(parts.every(p=>p.every(Number.isFinite)));
        for (const [,y,z,,,depth,,angle,py,pz] of parts.slice(0,distance<9 ? 4 : distance<22 ? 3 : 1)) {
          const lowest=py+(y-py)*Math.cos(angle)-(z-pz)*Math.sin(angle)-depth*.5*Math.abs(Math.sin(angle));
          assert.ok(lowest>=-1e-7);
        }
        const boots=parts.filter(p=>p[6]===27);
        assert.equal(boots.length,distance<22 ? 2 : 0);
        for(const [,y,z,,,d,,angle,py,pz] of boots) {
          for(const end of [z-d/2,z+d/2]) {
            const sole=py+(y-py)*Math.cos(angle)-(end-pz)*Math.sin(angle);
            assert.ok(sole>=-1e-7);
          }
        }
      }
    }
    assert.ok(lifted>15);
    const idle=infectedWalk(kind,.31,0,.37);
    for(const side of [-1,1]) {
      close(idle.step(side).lift,0);
      close(idle.step(side).z,0);
    }
  });
}
