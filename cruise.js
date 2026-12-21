// One walkable height per column keeps both decks on the pursuit grid.
function createCruiseShip(water, B) {
  const lower = water + 5, upper = lower + 4;
  const deck = z => lower + Math.max(0, Math.min(4, Math.floor((z + 10) / 2)));
  const width = z => 12 - Math.max(0, z - 25, -z - 30);
  const contains = (x,z) => z >= -32 && z <= 35 && Math.abs(x) <= width(z);
  const zone = { x:.5, y:upper, z:6.5 };
  const cabins = [];
  for (const side of [-1,1]) {
    for (const z of [-29,-23,-17]) {
      cabins.push({ x:side*5, z, locked: z !== (side < 0 ? -29 : -17) });
    }
  }
  const aboard = ([x,z]) => ({x:x+.5, y:deck(z), z:z+.5});
  const crew = [[-4,-23],[9,-6],[-9,9],[3,14],[-4,24],[4,29]].map(aboard);
  const passengers = [
    [-3,-16], [6,-12], [-9,-7],
    [10,1], [-10,4], [8,13], [-7,15], [2,18], [-3,20],
    [9,22], [-10,23], [1,30], [-2,33],
    [-10,-12], [-7,-11], [10,-11], [8,-9], [-6,-7], [7,-5],
    [-10,-2], [-7,1], [8,0], [10,5],
    [-10,13], [-4,16], [0,16], [6,15], [10,16],
    [-10,20], [-6,19], [-1,19], [4,20], [6,21], [10,19],
    [-8,25], [-6,23], [-1,23], [2,25], [5,23], [8,26],
    [-6,28], [-3,27], [0,28], [6,28], [-4,31], [2,32]
  ].map(aboard);

  for (const cabin of cabins) {
    if (cabin.locked) passengers.push({x:Math.sign(cabin.x)*8+.5, y:lower, z:cabin.z+1, cabin});
  }
  // Match the rendered height and build to the projectile hitbox.
  const occupants = passengers.concat(crew);
  occupants.forEach((p,i) => {
    const uniform = i >= passengers.length;
    p.look = {
      outfit: uniform ? 'crew' : ['aloha','tank','swimsuit','trunks'][i%4],
      skin: 128 + (i*3)%5,
      top: uniform ? 16 : [133,134,135,136,137,138,139][i%7],
      shorts: uniform ? 16 : [57,135,134,137,133,138][i%6],
      hair: [102,4,99,122,35][(i*2)%5],
      height: [.91,1.08,1,.86,1.16,1.03,.97][(i*3)%7],
      width: [.88,1.14,.94,1.03,1.19][(i*2)%5]
    };
  });

  function breach(point,set) {
    const [x,y,z] = point.map(Math.floor);
    if (y<lower || y>=lower+3) return false;
    const cabin = cabins.find(c => c.locked && x===c.x && (z===c.z || z===c.z+1));
    if (!cabin) return false;
    cabin.locked = false;
    for (let h=0; h<3; h++) for (let dz=0; dz<2; dz++) set(x,lower+h,cabin.z+dz,0);
    return true;
  }

  function build(set) {
    for (let z=-32; z<=35; z++) {
      const y = deck(z), w = width(z);
      for (let x=-w; x<=w; x++) {
        const edge = Math.abs(x) === w || z === -32 || z === 35;
        for (let h=water; h<y-1; h++) {
          set(x,h,z,h===water ? B.DARK_RED : h===water+1 ? B.SPIRE_METAL : B.METAL);
        }
        const stripe = Math.abs(x) === 3 && z < 5;
        set(x,y-1,z,stripe ? B.LAMP : z>=-8 && z<=-2 ? B.RUNWAY_MARK : B.WOOD);
        if (edge) set(x,y,z,B.METAL);
        // Full-height bulkheads isolate each cabin from the sea and its neighbors.
        const ax = Math.abs(x);
        if (z>=-31 && z<=-13 && (ax===5 || ax===11 || (ax>5 && ax<11 && (z+31)%6===0) ||
            (z===-31 && ax<5))) {
          const door = cabins.find(c => x===c.x && (z===c.z || z===c.z+1));
          for (let h=0;h<4;h++) {
            if (door) {
              // The header is visual only so navigation sees the threshold.
              if (door.locked && h<3) set(x,y+h,z,B.METAL,true);
            } else set(x,y+h,z,h===2 && ax===11 && z%3 ? 42 : B.RUNWAY_MARK);
          }
        }
        if (z===-26 && Math.abs(x)>=2 && Math.abs(x)<5)
          for (let h=0;h<4;h++) set(x,y+h,z,B.METAL);
        // Twin striped funnels either side of the sun deck.
        if (Math.abs(Math.abs(x)-8)<=1 && z>=17 && z<=19)
          for (let h=0;h<9;h++) set(x,y+h,z,h>6 ? 57 : h===5 ? B.RUNWAY_MARK : B.DARK_RED);
      }
    }
  }

  function trim(arr, box) {
    const add = (...args) => box(arr,...args);
    add(-11,lower+4,-31,23,.3,19,B.RUNWAY_MARK);
    for (const {x,z,locked} of cabins) {
      add(x,lower+3,z,1,1,2,B.RUNWAY_MARK);
      const side = Math.sign(x), jamb = x+.5-side*.56;
      for (const dz of [-.15,2]) add(jamb-.07,lower,z+dz,.14,3,.15,57);
      add(jamb-.07,lower+2.98,z-.15,.14,.18,2.3,57);
      add(jamb-.08,lower+3.3,z+.55,.16,.13,.9,B.LAMP);
      if (!locked) {
        // Doors already left ajar fold against the room's inner wall.
        const hinge = side<0 ? x-1.9 : x+1;
        add(hinge,lower,z+1.98,1.9,2.95,.12,B.WOOD);
        add(hinge+(side<0 ? .2 : 1.4),lower+1.25,z+1.87,.3,.09,.12,B.METAL);
      }
      const bed = side<0 ? -10 : 8;
      add(bed,lower,z-1,3,.52,1.5,B.METAL);
      add(bed,lower+.52,z-1,3,.13,1.5,134);
      add(side<0 ? -10 : 10,lower+.65,z-.9,.8,.16,1.3,16);
    }
    for (let z=-29;z<-12;z+=4) add(-.5,lower+3.9,z,2,.12,.4,B.LAMP);
    // Bunk, pillow and folded blanket.
    add(-4,lower,-30,2,.55,3,B.METAL);
    add(-4,lower+.55,-30,2,.18,3,B.RUNWAY_MARK);
    add(-3.8,lower+.73,-29.9,1.6,.18,.6,B.LAMP);
    add(-4,lower+.73,-28,2,.1,1,B.DARK_RED);
    for (const s of [-1,1]) {
      const x = .5+s*12;
      for (let z=-30;z<=25;z++) {
        add(x-.07,deck(z)+1.22,z,.14,.1,1,B.RUNWAY_MARK);
        if (z%2===0) add(x-.06,deck(z)+1,z,.12,.3,.12,B.METAL);
      }
      for (const z of [-26,-17,1,10]) {
        const y=deck(z), boat=x+s*1.8;
        add(boat-1,y-.5,z,2,1,6,15);
        add(boat-.85,y+.5,z+.4,1.7,.55,5.2,B.RUNWAY_MARK);
        for (const dz of [1,4]) add(Math.min(x,boat),y+1,z+dz,1.9,.14,.15,B.METAL);
      }
      for (const z of [7,11,23]) {
        const seat=.5+s*6;
        add(seat-.55,upper,z,1.1,.3,2.6,B.RUNWAY_MARK);
        add(seat-.55,upper+.3,z+2,1.1,.65,.45,B.SPIRE_METAL);
      }
    }
  }

  // Approach from starboard, hover clear of the player, then settle onto the skids.
  const approach = 5, descent = 3;
  const smooth = u => u*u*(3-2*u);
  const rescue = {
    elapsed:0, rotor:0, landed:false, waiting:false,
    inside(pos) {
      return Math.abs(pos[0]-zone.x)<3.2 && Math.abs(pos[2]-zone.z)<1.65;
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
    draw(arr,box,rotate,joint) {
      const {x,y,z} = this.position();
      const white=16, red=133, navy=57, glass=58;
      const part = (dx,dy,dz,w,h,d,m) => box(arr,x+dx-w/2,y+dy,z+dz-d/2,w,h,d,m);
      // Painted landing circle and H, visible from either end of the ship.
      for (let i=0;i<32;i++) {
        const a=i*Math.PI/16;
        rotate(arr,zone.x,upper+.01,zone.z,3.7,0,-.32,.16,.025,.64,a,B.BEACON);
      }
      for (const sign of [-1,1]) box(arr,zone.x+sign-.15,upper+.02,zone.z-1.5,.3,.02,3,white);
      box(arr,zone.x-1,upper+.02,zone.z-.15,2,.02,.3,white);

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
          this.rotor*1.6+i*Math.PI/2,Math.PI/2,navy);
      }
      for (let i=0;i<4;i++) {
        const a = this.rotor+i*Math.PI/2;
        rotate(arr,x,y+3.87,z,0,0,-.13,5.35,.08,.26,a,navy);
        rotate(arr,x,y+3.87,z,5.35,0,-.13,.4,.08,.26,a,B.LAMP);
      }
    }
  };

  const state = { rescue, cabins, breach, contains, build, trim, passengers, crew, occupants, zone, lower, elapsed:0, opened:false, ready:false,
    tick(dt,pos) {
      if (pos[2]>=-9 || state.elapsed) state.elapsed += dt;
      state.ready = !state.opened && state.elapsed>=2.4 && Math.hypot(pos[0]-zone.x,pos[1]-upper,pos[2]-zone.z)<2.6;
    },
    draw(arr,box,rotate) {
      for (const {x,z,locked} of cabins) {
        if (!locked) continue;
        const side = Math.sign(x), face = x+.5-side*.51;
        box(arr,x,lower,z,1,3,2,57);
        for (const dz of [.07,1.04]) box(arr,face-.04,lower+.09,z+dz,.08,2.82,.89,4);
        box(arr,face-.08,lower+1.05,z+.78,.16,.75,.44,57);
        box(arr,face-.1,lower+1.52,z+.87,.2,.17,.26,B.RED_LIGHT);
        box(arr,face-.12,lower+1.23,z+.65,.24,.1,.7,B.METAL);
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
