// Three stacked decks share a voxel hull. Navigation uses the actual floor cells,
// including the six treads of each flight and the shallow swimming pool.
function createCruiseShip(water, B) {
  const lower = water+5, middle = lower+6, upper = middle+6;
  const zone = {x:.5,y:upper,z:-9.5};
  const width = z => 16-Math.max(0,z-44,-z-50);
  const contains = (x,z) => Math.abs(z)<=54 && Math.abs(x)<=width(z);
  const pool = (x,z) => Math.abs(x)<=5 && z>=1 && z<=15;
  const cabins = [], crew = [], passengers = [];
  const starts = [-42,-36,-18,-12,-6,0,6,12,30,36];
  for (const y of [lower,middle]) for (const side of [-1,1]) {
    for (const [i,start] of starts.entries()) {
      const home = y===lower && side<0 && start===-18;
      const locked = !home && (i+(side<0?1:0)+(y===middle?2:0))%4===0;
      const cabin = {x:side*2,y,z:start+2,home,locked,closed:home||locked};
      cabins.push(cabin);
      if (!home) passengers.push({x:.5+side*(8+i%5),y,z:start+3.5,cabin});
    }
  }
  const home = cabins.find(c=>c.home);
  const spawn = [-9.5,lower+.001,home.z+1.5];
  for (let i=0;i<6;i++) crew.push({x:-5.5+(i%3)*6,y:lower,z:-50.5+Math.floor(i/3)*5,room:'engine'});
  for (let i=0;i<11;i++) passengers.push({x:-6.5+(i%6)*2.7,y:middle,z:i<6?45.5:49.5,room:'ballroom'});
  const occupants = passengers.concat(crew);
  occupants.forEach((p,i) => {
    const uniform = p.room==='engine', tux = p.room==='ballroom';
    p.index = i;
    p.look = {
      outfit: uniform ? 'crew' : tux ? 'tux' : ['aloha','tank','swimsuit','trunks'][i%4],
      skin:128+(i*3)%5,
      top:uniform ? 16 : tux ? 57 : [133,134,135,136,137,138,139][i%7],
      shorts:uniform ? 16 : tux ? 57 : [57,135,134,137,133,138][i%6],
      hair:[102,4,99,122,35][(i*2)%5],
      height:[.91,1.08,1,.86,1.16,1.03,.97][(i*3)%7],
      width:[.88,1.14,.94,1.03,1.19][(i*2)%5]
    };
  });

  const nodes = new Map(), fields = new Map();
  const key = (x,y,z) => (y*128+Math.floor(z)+60)*64+Math.floor(x)+24;
  function cell(x,y,z) {
    const h = Math.round(y);
    for (const d of [0,-1,1,-2]) {
      const n = nodes.get(key(x,h+d,z));
      if (n) return n;
    }
  }
  function connect() {
    fields.clear();
    for (const n of nodes.values()) {
      n.links = [];
      for (const off of [1,-1,64,-64]) {
        const k = n.id+off;
        const next = nodes.get(k) || nodes.get(k+8192) || nodes.get(k-8192);
        if (!next) continue;
        // Approach stairs along their treads, never by climbing a side wall.
        if (next.x!==n.x && next.y!==n.y && Math.abs(Math.floor(n.z))>=21) continue;
        n.links.push(next);
      }
    }
  }
  function floor(x,y,z) {
    const id = key(x,y,z);
    nodes.set(id,{x:x+.5,y,z:z+.5,id,index:nodes.size});
  }
  // Reverse floods are shared by the crowd and by the player's route indicator.
  function field(goal) {
    if (!goal) return null;
    if (fields.has(goal.id)) return fields.get(goal.id);
    const steps = new Int16Array(nodes.size).fill(-1);
    const queue = [goal];
    steps[goal.index]=0;
    for (let i=0;i<queue.length;i++) {
      const n=queue[i];
      for (const next of n.links) {
        if (steps[next.index]>=0) continue;
        steps[next.index]=steps[n.index]+1;
        queue.push(next);
      }
    }
    if (fields.size>=24) fields.delete(fields.keys().next().value);
    fields.set(goal.id,steps);
    return steps;
  }
  function nextStep(n,steps,seed=0) {
    if (!n || !steps || steps[n.index]<=0) return n;
    for (let i=0;i<n.links.length;i++) {
      const to=n.links[(i+seed)%n.links.length];
      if (steps[to.index]===steps[n.index]-1) return to;
    }
    return n;
  }
  function route(pos,target) {
    const n=cell(...pos), goal=cell(target.x,target.y,target.z);
    const steps=field(goal);
    if (!n || !steps || steps[n.index]<0) return target;
    let to=n;
    for (let i=0;i<4;i++) {
      const next=nextStep(to,steps);
      if (next===to || (to!==n && next.x!==n.x && next.z!==n.z)) break;
      to=next;
    }
    return to;
  }
  function open(c,set) {
    if (!c?.closed) return false;
    c.locked=c.closed=false;
    for (let dz=0;dz<2;dz++) {
      for (let h=0;h<3;h++) set(c.x,c.y+h,c.z+dz,0);
      floor(c.x,c.y,c.z+dz);
    }
    connect();
    return true;
  }
  function breach(point,set) {
    const [x,y,z] = point.map(Math.floor);
    return open(cabins.find(c=>c.locked && c.x===x && y>=c.y && y<c.y+3 && (z===c.z || z===c.z+1)),set);
  }

  function build(set) {
    nodes.clear();
    for (let z=-54;z<=54;z++) for (let x=-width(z);x<=width(z);x++) {
      const ax=Math.abs(x), az=Math.abs(z), edge=ax===width(z)||az===54;
      const lobby=az>18 && az<30;
      const flight=lobby && az>=21 && az<=26 && ax>=3 && ax<=5;
      const stairs=flight ? (x<0?lower:middle) : null;
      for (let h=water;h<lower-1;h++) set(x,h,z,h===water?B.DARK_RED:57);
      for (const y of [lower,middle,upper]) {
        if (stairs && y===stairs+6) continue;
        const outside=y===upper, wet=outside && pool(x,z);
        const rim=outside && ax<=6 && z>=0 && z<=16;
        const dance=y===middle && z>42;
        const surface=wet ? 134 : rim ? B.RUNWAY_MARK : outside ? B.WOOD :
          dance ? ((x+z)&1?57:16) : z< -42 && y===lower ? 57 :
          ax<2 ? (y===lower?B.DARK_RED:135) : B.WOOD;
        set(x,y-1-(wet?1:0),z,surface);
        if (wet) set(x,y-1,z,B.WATER);
        if (edge) {
          const windows=az!==54 && z%4!==0;
          for (let h=0;h<(outside?1:5);h++)
            set(x,y+h,z,windows && (h===1||h===2)?66:B.METAL);
          continue;
        }
        if (y===stairs) {
          const rise=x<0?az-20:27-az;
          for (let h=0;h<rise;h++) set(x,y+h,z,h===rise-1?B.RUNWAY_MARK:57);
          floor(x,y+rise,z);
          continue;
        }
        if (outside) {
          if (Math.abs(ax-10)<=1 && z>=-38 && z<=-36) {
            for (let h=0;h<10;h++) set(x,y+h,z,h>=8?57:h===6?16:B.DARK_RED);
          } else floor(x,y-(wet?1:0),z);
          continue;
        }
        const cabinWall=az<=42 && !lobby && (ax===2 || (ax>2 && z%6===0));
        const threshold=ax===2 && cabins.find(c=>c.y===y && c.x===x && (z===c.z || z===c.z+1));
        const machine=y===lower && z>=-51 && z<=-46 && ax>=8 && ax<=12;
        const stairSide=az>=21 && az<=26 && (ax===2 || ax===6) && (x<0?y===lower:y===middle);
        if (cabinWall || machine || stairSide) {
          for (let h=0;h<(machine?3:5);h++) {
            if (threshold && h<3) {
              if (threshold.closed) set(x,y+h,z,B.METAL,true);
            } else set(x,y+h,z,machine?57:stairSide?135:h===0?57:h===4?B.WOOD:B.RUNWAY_MARK);
          }
          if (threshold && !threshold.closed) floor(x,y,z);
        } else floor(x,y,z);
      }
    }
    connect();
  }

  function trim(arr,box) {
    const add=(...p)=>box(arr,...p);
    // Cabin trim, reading lamps, striped quilts, writing desks and seaward windows.
    for (const {x,y,z,closed,home} of cabins) {
      const s=Math.sign(x), face=x+.5-s*.56;
      for (const dz of [-.14,2]) add(face-.07,y,z+dz,.14,3,.14,57);
      add(face-.07,y+2.98,z-.14,.14,.17,2.28,57);
      add(face-.08,y+3.35,z+.56,.16,.15,.88,B.LAMP);
      if (!closed) add(s<0?x-1.9:x+1,y,z+2,1.9,2.95,.1,B.WOOD);
      const bed=s<0?-14:11;
      add(bed,y,z-1,4,.48,1.8,B.WOOD);
      add(bed,y+.48,z-1,4,.25,1.8,16);
      add(bed+(s<0?0:3),y+.73,z-.9,1,.2,1.6,16);
      add(bed+(s<0?1:0),y+.73,z-1,3,.08,1.8,y===lower?134:135);
      for (let k=0;k<3;k++) add(bed+1.2+k*.45,y+.81,z-1,.14,.025,1.8,16);
      add(bed,y+.94,z+2.9,4,.15,1,B.WOOD);
      for (const leg of [.1,3.7]) add(bed+leg,y,z+3,.16,.94,.8,57);
      // Brass handrail and deck-colored cabin plaques along both walls.
      for (const dz of [-1,2.15]) add(face-.04,y+1,z+dz,.08,.08,.85,13);
      add(face-.055,y+1.62,z-.87,.11,.43,.56,57);
      for (let k=0;k<(y===middle?2:1);k++) add(face-.08,y+1.71,z-.7+.17*k,.16,.25,.08,13);
      add(bed+.3,y+1.09,z+3.25,.14,.61,.14,57);
      add(bed+.1,y+1.66,z+3.06,.54,.38,.52,B.LAMP);
      add(s<0?-10:9,y+4.84,z+.25,2,.16,1.5,16);
      // Framed print and brass latch on the inside wall.
      const wall=s<0?x-.12:x+1;
      add(wall,y+1.25,z-1.7,.12,1.36,1.38,57);
      add(wall+s*.04,y+1.38,z-1.56,.12,1.12,1.1,42);
      add(wall+s*.06,y+1.38,z-1.56,.12,.47,1.1,134);
      if (home) {
        add(-7,y,z+2.65,3,.75,1.2,B.WOOD);
        add(-6.8,y+.75,z+2.8,2.6,.13,.86,16);
        add(-6.4,y+.88,z+3.12,1.2,.5,.38,133);
        add(-6.2,y+1.38,z+3.2,.75,.12,.17,57);
      }
    }
    for (const y of [lower,middle]) {
      for (let z=-41;z<42;z+=3) {
        add(0,y+4.88,z,1,.12,.46,B.LAMP);
        for (const x of [-.94,1.86]) add(x,y+.015,z,.08,.018,3,13);
      }
      for (const s of [-1,1]) {
        const x=y===lower?-5:3;
        for (let i=0;i<6;i++) {
          const z=s*(y===lower?21+i:26-i);
          for (const dx of [.08,2.72]) add(x+dx,y+1.01+i,z,.2,.03,1,B.LAMP);
          add(x,y+.72+i,z+(s===(y===lower?1:-1)?-.02:1),3,.1,.03,57);
        }
        // Direction arrows at the foot of each flight.
        for (let i=0;i<4;i++) for (const d of [-1,1])
          add(x+1.4+d*i*.22,y+.03,.5+s*(y===lower?20-i*.22:27+i*.22),.25,.02,.25,B.LAMP);
      }
    }
    // Brass lettering over the two end entrances, facing the hallway.
    const glyphs = {
      A:[2,5,7,5,5], B:[6,5,6,5,6], E:[7,4,6,4,7], G:[7,4,5,5,7],
      I:[7,2,2,2,7], L:[4,4,4,4,7], M:[5,7,7,5,5], N:[5,7,7,7,5],
      O:[7,5,5,5,7], R:[6,5,6,5,5]
    };
    for (const [name,y,dir] of [['ENGINE',lower,-1],['BALLROOM',middle,1]]) {
      const z=.5+dir*41.3;
      add(-1.95,y+3,z-.1,4.9,1.86,.2,57);
      add(-1.95,y+3,z-.14,4.9,.08,.28,13);
      [...name].forEach((letter,i)=>{
        glyphs[letter].forEach((row,j)=>{
          for (let k=0;k<3;k++) if (row & (4>>k))
            add(.43-dir*(4*i+k-2*name.length+1)*.14,y+4.28-j*.18,z-.15,.14,.18,.3,B.LAMP);
        });
      });
    }
    // Diesel banks, overhead pipes, instrument panels and valve wheels.
    for (const s of [-1,1]) {
      const x=.5+s*10;
      for (const z of [-50,-48,-46]) {
        add(x-2.45,lower+3,z-.85,4.9,.52,1.7,134);
        add(x-.35,lower+3.52,z-.36,.7,1.23,.72,14);
        for (let i=0;i<5;i++) add(x-2.62*s-.13,lower+.55+i*.36,z-.74,.26,.17,1.44,14);
        add(x-2.75*s-.09,lower+1.82,z-.24,.18,.48,.48,133);
      }
      for (let i=0;i<3;i++) add(s<0?-14:3,lower+4.52,-51+i*2,12,.35,.35,[133,14,13][i]);
      add(x-2.7,lower,-45,5.4,1.65,.65,57);
      for (let i=0;i<8;i++) add(x-2.4+i*.62,lower+1,-44.33,.38,.31,.07,i%3?48:24);
    }
    // Manifold and pressure gauges across the aft bulkhead.
    for (let i=-2;i<=2;i++) {
      const x=i*2;
      add(x,lower,-52.95,1,4.5,.48,57);
      add(x+.25,lower,-52.42,.5,4.25,.32,i%2?133:14);
      add(x-.08,lower+1.5,-52.1,1.16,1.16,.28,57);
      add(x+.04,lower+1.62,-51.8,.92,.92,.09,16);
      add(x+.44,lower+1.93,-51.69,.12,.46,.08,133);
      add(x+.27,lower+.96,-52,.46,.12,.26,i%2?B.LAMP:B.RED_LIGHT);
    }
    add(-5,lower+3.6,-52.32,11,.45,.55,13);
    // Ballroom stage, velvet curtains, gold chandeliers and cocktail tables.
    add(-5,middle,51,11,.43,2,4);
    for (let x=-6;x<=6;x++) add(x,middle+.4,52.56,.93,4.58,.36,x%2?133:B.DARK_RED);
    for (const x of [-5,0,5]) {
      add(x+.44,middle+3.62,46.44,.12,1.38,.12,13);
      add(x-.6,middle+3.6,45.4,2.2,.13,2.2,13);
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        add(x+.35+Math.cos(a),middle+3.12,46.35+Math.sin(a),.3,.55,.3,B.LAMP);
      }
    }
    for (const s of [-1,1]) for (const z of [44,47]) {
      const x=.5+s*(z===44?11:9);
      add(x-.14,middle,z,.28,1,.28,13);
      add(x-1,middle+1,z-.8,2,.15,1.6,16);
      add(x-.09,middle+1.15,z,.18,.42,.18,135);
    }
    // Poolside loungers, parasols, lane tiles, ladder and lifeboats.
    for (const s of [-1,1]) {
      for (let z=0;z<=15;z+=3) {
        const x=.5+s*9;
        add(x-1.55,upper,z,3.1,.3,1.38,16);
        add(x-1.5,upper+.3,z+.05,3,.12,1.28,134);
        add(x+s*1.2-.22,upper+.42,z,.44,.68,1.38,16);
        add(x-.6,upper+.42,z,.38,.06,1.38,16);
      }
      for (const z of [2.4,11.4]) {
        const x=.5+s*12;
        add(x-.08,upper,z,.16,3.3,.16,14);
        for (let i=-2;i<=2;i++) add(x+i*.78-.39,upper+3.2-Math.abs(i)*.16,z-1.65,.78,.18,3.3,i%2?16:133);
      }
      for (const z of [-2.8,17.2]) for (const i of [1,3]) {
        add(s*i,upper,z,1,.32,2.4,16);
        add(s*i,upper+.32,z+.16,1,.09,2.1,135);
        add(s*i,upper+.41,z+(z<0?0:2),1,.45,.4,16);
      }
      for (let z=-46;z<44;z++) {
        add(.43+s*16,upper+1.25,z,.14,.12,1,16);
        if (z%2===0) add(.44+s*16,upper+1,z,.12,.3,.12,14);
      }
      for (const z of [-40,-25,-10,5,20,35]) {
        const x=.5+s*18;
        add(x-1,middle+2,z,2,1,7,15);
        add(x-.84,middle+3,z+.45,1.68,.7,6.1,16);
      }
      add(5.84,upper,8+s*.5,.14,.9,.14,14);
      add(5.23,upper+.84,8+s*.5,.75,.12,.14,14);
      add(5.23,upper-.9,8+s*.5,.12,1.8,.14,14);
      add(.4+s*2,upper-.98,1,.2,.04,15,135);
    }
  }

  // Approach from starboard, hover clear of the player, then settle onto the skids.
  const approach = 5, descent = 3;
  const smooth = u => u*u*(3-2*u);
  const rescue = {
    elapsed:0, rotor:0, landed:false, waiting:false,
    inside(pos) {
      return pos[1]>upper-2 && Math.abs(pos[0]-zone.x)<3.2 && Math.abs(pos[2]-zone.z)<1.65;
    },
    blocks(pos) {
      return this.elapsed>approach && this.inside(pos);
    },
    canBoard(pos) {
      return this.landed && !this.inside(pos) && Math.abs(pos[1]-upper)<.6 &&
        Math.abs(pos[0]-zone.x)<=1.65 && Math.abs(pos[2]-zone.z)<=2.95;
    },
    advance(dt,pos) {
      this.rotor = (this.rotor+dt*13)%(2*Math.PI);
      if (this.landed) return false;
      this.elapsed = Math.min(approach+descent,this.elapsed+dt);
      this.waiting = this.elapsed>=approach && this.inside(pos);
      if (this.waiting) this.elapsed = approach;
      this.landed = this.elapsed>=approach+descent;
      return this.landed;
    },
    position() {
      const fly = Math.min(1,this.elapsed/approach);
      const drop = Math.max(0,(this.elapsed-approach)/descent);
      const offset = (1-fly)**2;
      return {x:zone.x+52*offset, y:upper+16*offset+5*(1-smooth(drop)), z:zone.z+6*offset};
    },
    draw(arr,box,rotate,joint,flyby) {
      const {x,y,z} = flyby || this.position();
      const rotor=flyby ? state.clock*13 : this.rotor;
      const white=16, red=133, navy=57, glass=58;
      const part = (dx,dy,dz,w,h,d,m) => box(arr,x+dx-w/2,y+dy,z+dz-d/2,w,h,d,m);
      // Painted landing circle and H, visible from either end of the ship.
      if (!flyby) {
        for (let i=0;i<32;i++) {
          const a=i*Math.PI/16;
          rotate(arr,zone.x,upper+.01,zone.z,3.7,0,-.32,.16,.025,.64,a,B.BEACON);
        }
        for (const sign of [-1,1]) box(arr,zone.x+sign-.15,upper+.02,zone.z-1.5,.3,.02,3,white);
        box(arr,zone.x-1,upper+.02,zone.z-.15,2,.02,.3,white);
      }

      // Rescue cabin, stepped nose, wraparound glazing and engine housing.
      part(0,.5,0,4.9,.5,2.3,red);
      part(-1.73,1,0,1.54,1.65,2.4,white);
      part(1.73,1,0,1.54,1.65,2.4,white);
      part(0,.93,0,1.93,.08,2.4,navy);
      // A recessed jump seat and grab rails make the open cabin visible up close.
      part(.81,1.28,0,.17,1.08,1.4,navy);
      part(.52,1.23,0,.7,.17,1.4,navy);
      part(.71,1.5,0,.08,.72,.15,red);
      part(-.92,1.05,0,.09,1.45,1.9,navy);
      part(-2.63,.83,0,.56,.66,2,red);
      part(-2.56,1.49,0,.36,.88,1.96,glass);
      part(-2.76,1.49,0,.06,.9,.09,navy);
      part(-2.15,2.37,0,.85,.26,2,white);
      part(0,2.65,0,4.4,.24,2.25,red);
      part(.3,2.89,0,2.3,.48,1.45,navy);
      part(0,3.37,0,.22,.5,.22,navy);
      for (const side of [-1,1]) {
        part(-1.78,1.48,side*1.21,1.26,.94,.06,glass);
        part(-2.77,1.08,side*.72,.33,.19,.22,B.LAMP);
        part(1.7,1.64,side*1.22,1.1,.34,.08,red);
        part(1.7,1.26,side*1.23,.34,1.1,.08,red);
        // Split cabin doors open during the final approach.
        part(-.86,1.08,side*.95,.085,1.42,.085,B.LAMP);
        const slide = smooth(Math.max(0,(this.elapsed-approach-descent+.75)/.75));
        for (const half of [-1,1]) {
          const panel = half*(.47+.47*slide);
          part(panel,.91,side*1.27,.93*(1-slide)+.02,1.6,.05,red);
        }
        part(0,.72,side*1.33,1.93,.11,.32,this.landed ? B.BEACON : navy);
        part(0,.06,side*1.09,5.1,.14,.15,navy);
        for (const leg of [-1,1]) part(leg*1.48,.2,side*1.09,.15,.4,.13,navy);
      }
      // Tail boom, stabilizers, navigation lights and transverse tail rotor.
      part(3.42,1.72,0,2,.77,.83,red);
      part(5.16,2.04,0,2.1,.47,.48,white);
      part(6.14,1.87,0,.53,1.96,.32,red);
      part(5.36,2.17,0,.53,.14,2.4,red);
      part(6.14,3.83,0,.19,.15,.2,B.RED_LIGHT);
      part(6.14,2.79,0,.23,.24,.9,navy);
      for (let i=0;i<2;i++) {
        joint(arr,x+6.14,y+2.9,z-.48,-.045,-.07,-.98,.09,.14,1.96,0,0,
          rotor*1.6+i*Math.PI/2,Math.PI/2,navy);
      }
      for (let i=0;i<4;i++) {
        const a = rotor+i*Math.PI/2;
        rotate(arr,x,y+3.87,z,0,0,-.13,5.35,.08,.26,a,navy);
        rotate(arr,x,y+3.87,z,5.35,0,-.13,.4,.08,.26,a,B.LAMP);
      }
    }
  };

  // The first pass pulls groups toward different points along the flight path.
  // Afterwards they patrol between decks, switching to pursuit on close contact.
  const patrol = [[-11,upper,-14],[10,upper,14],[-8,upper,20],[7,upper,-6],
    [0,middle,47],[0,lower,-47],[0,middle,7],[0,lower,35]];
  const roomPatrol = {
    engine:[[0,lower,-43],[-5,lower,-48],[5,lower,-48]],
    ballroom:[[0,middle,43],[-5,middle,48],[5,middle,48]]
  };
  function move(e,dt,remaining) {
    const p=e.passenger;
    if (state.clock<p.wake || !state.awake) return false;
    if (e.wasLocked && !p.cabin.locked) e.node=null;
    const n=e.node || cell(e.x,e.y,e.z);
    if (!n) return false;
    const range=state.trail?.[n.index] ?? -1;
    if (p.cabin?.locked) {
      // Pace between the window and the closed door.
      const x=Math.sign(p.cabin.x)*(e.back?12:4);
      const goal=cell(x,n.y,p.cabin.z+1);
      if (goal===n) e.back=!e.back;
      e.to=goal;
    } else if (!e.to || e.to===n || e.wasLocked) {
      let steps=state.trail;
      const alert=range>=0 && (range<(state.opened?12:4) || remaining<=5 || e.hp<e.maxHp);
      // Some staff and dancers investigate the sound at the entrance, then
      // circle the machinery or dance floor until they spot the player.
      const local=p.room && p.index%2===0;
      if (!alert) {
        const points=local ? roomPatrol[p.room] : patrol;
        e.stop ??= local ? 0 : p.index%4;
        let goal=cell(...points[e.stop]);
        if (n===goal) {
          e.stop=(e.stop+(local ? 1 : 3+(p.index%3)*2))%points.length;
          goal=cell(...points[e.stop]);
        }
        steps=field(goal);
      }
      e.to=nextStep(n,steps,p.index);
      e.chasing=alert;
    }
    e.wasLocked=p.cabin?.locked;
    if (!e.to || e.to===n) return false;
    if (e.chasing && Math.abs(e.y-state.playerPos[1])<1.2 &&
        Math.hypot(e.x-state.playerPos[0],e.z-state.playerPos[2])<1.05) return false;
    const dx=e.to.x-e.x, dz=e.to.z-e.z;
    const distance=Math.hypot(dx,dz);
    const speed=e.speed*(e.chasing?1.18:.65+.065*(p.index%7));
    const fraction=Math.min(1,speed*dt/Math.max(.001,distance));
    e.x+=dx*fraction;
    e.z+=dz*fraction;
    e.y+=(e.to.y-e.y)*fraction;
    if (fraction===1) e.node=e.to;
    return distance>.001;
  }

  const state = { rescue, cabins, breach, contains, build, trim, passengers, crew, occupants,
    zone, lower, middle, upper, spawn, home, move, cell, field, route,
    clock:0, awake:false, elapsed:0, opened:false, ready:false,
    openDoor(set) { return open(home,set); },
    tick(dt,pos) {
      state.clock+=dt;
      state.playerPos=pos;
      const current=cell(...pos);
      if (current) state.trail=field(current);
      if (!state.awake && (!home.closed || state.clock>=5)) {
        state.awake=true;
        state.flyby=state.clock;
        for (const p of occupants) p.wake=state.clock+.12+(p.index*17%23)*.21;
      }
      if (state.opened) return;
      if ((pos[1]>=upper-.1 && Math.hypot(pos[0]-zone.x,pos[2]-zone.z)<19) || state.elapsed)
        state.elapsed+=dt;
      state.ready=state.elapsed>=2.4 && Math.hypot(pos[0]-zone.x,pos[1]-upper,pos[2]-zone.z)<2.6;
    },
    draw(arr,box,rotate,joint) {
      if (state.awake && state.clock-state.flyby<17) {
        const t=state.clock-state.flyby;
        rescue.draw(arr,box,rotate,joint,{x:70-t*7,y:upper+7,z:7});
      }
      for (const {x,y,z,closed,home} of cabins) {
        if (!closed) continue;
        const face=x+.5-Math.sign(x)*(home?-.51:.51);
        box(arr,x,y,z,1,3,2,57);
        for (const dz of [.07,1.04]) box(arr,face-.04,y+.09,z+dz,.08,2.82,.89,4);
        box(arr,face-.08,y+1.05,z+.78,.16,.75,.44,57);
        box(arr,face-.1,y+1.52,z+.87,.2,.17,.26,home?B.BEACON:B.RED_LIGHT);
        box(arr,face-.12,y+1.23,z+.65,.24,.1,.7,B.METAL);
      }
      const t=state.elapsed;
      if (!t || state.opened) return;
      const x=zone.x, z=zone.z;
      const drift=12*Math.max(0,1-t,t-2.4);
      const y=upper+3.5-3.5*Math.min(1,Math.max(0,t-1)**2/1.96);
      if (t<5) {
        const h=upper+4.8, cx=x+drift;
        box(arr,cx-.8,h,z-.55,1.6,.5,1.1,B.SPIRE_METAL);
        box(arr,cx-.3,h+.1,z-.6,.6,.2,.1,B.RED_LIGHT);
        for (const a of [-1,1]) for (const b of [-1,1]) {
          box(arr,cx+Math.min(0,a*1.45),h+.25,z+b*.47-.08,1.45,.15,.16,B.METAL);
          rotate(arr,cx+a*1.4,h+.46,z+b*.47,-.75,0,-.07,1.5,.06,.14,t*30,B.RUNWAY_MARK);
        }
      }
      const left=x+(t<1?drift:0)-.8;
      box(arr,left,y,z-.65,1.6,1.15,1.3,57);
      for (const dx of [.2,1.24]) box(arr,left+dx,y,z-.68,.16,1.19,1.36,B.LAMP);
      box(arr,left+.6,y+.47,z-.7,.4,.3,.1,B.BEACON);
    }
  };
  return state;
}
if (typeof module !== 'undefined') module.exports = createCruiseShip;
