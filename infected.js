// A cycle covers both steps. Stride is measured in unscaled model units.
// Stance is the fraction of a cycle each boot spends on the ground.
const infectedGaits = {
  normal:  {stride:1.43, stance:.46, lift:.115, drag:.49, shift:.053, dip:.047, lean:.048, arms:.41},
  speedy:  {stride:1.96, stance:.31, lift:.203, drag:.94, shift:.027, dip:.064, lean:.108, arms:.82},
  brute:   {stride:1.25, stance:.53, lift:.132, drag:.85, shift:.076, dip:.069, lean:.059, arms:.36},
  spitter: {stride:1.39, stance:.45, lift:.106, drag:.64, shift:.061, dip:.037, lean:.086, arms:.29},
  grey:    {stride:1.23, stance:.54, lift:.085, drag:.66, shift:.039, dip:.03,  lean:.024, arms:.24}
};

// Local animation envelopes for a change of floor. Flight and recovery
// are in seconds. The root offset is in world units, independent of scale.
const infectedSteps = {
  normal:  {flight:.25, recover:.16, pop:.188, knee:.186, arms:.90, lean:.060, squat:.098, rebound:.016},
  speedy:  {flight:.19, recover:.11, pop:.205, knee:.228, arms:.44, lean:.107, squat:.082, rebound:.012},
  brute:   {flight:.29, recover:.22, pop:.106, knee:.165, arms:.30, lean:.081, squat:.122, rebound:.043},
  spitter: {flight:.23, recover:.16, pop:.153, knee:.196, arms:.56, lean:.184, squat:.091, rebound:.013},
  grey:    {flight:.33, recover:.21, pop:.095, knee:.093, arms:.36, lean:.046, squat:.060, rebound:.008}
};

function stepEase(t) {
  t = Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}

// Observe accepted floor crossings, never the smoothed vertical position.
// A block triggers once, even if the enemy then stops to attack on its lip.
function advanceInfectedStep(e,dt,from,to,approaching) {
  let step = e.terrainStep;
  const change = from && to ? to-from : 0;
  if (!step && !change && !approaching) return;
  const style = infectedSteps[e.variant.kind];
  if (change || !step) {
    const preparing = step && !step.change && change > 0;
    const lead = preparing ? step.lead : (e.walkCycle < .5 ? 1 : -1);
    const prior = step && !preparing ? infectedStepPose(e) : null;
    const flight = style.flight + Math.max(0,-change-1)*.045;
    step = e.terrainStep = {change, floor:to, lead, flight, age:0, prior,
      ready:preparing ? step.ready : 0};
  }
  if (!step.change) {
    step.ready = Math.max(0,Math.min(1,step.ready + (approaching ? 1 : -1)*dt*12));
    if (!step.ready) e.terrainStep = null;
    return;
  }
  step.age += dt;
  if (step.age >= .065) step.prior = null;
  if (step.age >= step.flight + style.recover) e.terrainStep = null;
}

function infectedStepPose(e) {
  const step = e.terrainStep;
  if (!step) return null;
  const {change,age,flight,lead,prior} = step;
  const style = infectedSteps[e.variant.kind];
  const down = change < 0;
  const t = Math.min(1,age/flight);
  const settle = Math.max(0,(age-flight)/style.recover);
  const prep = step.ready*(1-stepEase(t*2.6));
  // Hold the knees briefly at the crest, then plant the soles together.
  const air = Math.sin(Math.PI*t*(down ? 1 : .62+.38*t));
  const plant = stepEase((t-.52)/.48)*(1-stepEase(settle));
  const landing = Math.sin(Math.PI*settle);
  const compress = landing*(1-settle)*1.67;
  const spring = Math.max(0,-Math.sin(settle*Math.PI*2));
  const drive = Math.min(1,air*(down ? .42 : 1) + .6*prep);
  const launch = step.ready*step.ready*(1-stepEase(t*1.6));
  const push = Math.min(1,air*1.15 + .82*launch);
  const depth = down ? 1+.1*(-change-1) : 1;
  // Match the tread near contact without moving the simulation or letting
  // a stopped enemy drift far from its hit region.
  const correction = Math.max(-.18,Math.min(.18,step.floor-e.y));
  const pose = {
    offset: down
      ? .125*Math.sin(Math.PI*Math.min(1,t*1.62)) + correction*plant
      : Math.min(.225,style.pop*push*(1-.38*plant) + correction*plant),
    knee: style.knee*drive,
    lean: style.lean*(drive + compress*.68),
    raise: style.arms*(drive + (down ? .28*air : 0)),
    tuck: (down ? .14 : .135)*air,
    reach: down ? .102*air : 0,
    squat: style.squat*(.45*prep + depth*compress) - style.rebound*spring,
    plant, lead
  };
  // Fast consecutive steps can interrupt the previous landing.
  if (prior) {
    const blend = stepEase(age/.065);
    for (const key in pose) {
      if (key !== 'lead') pose[key] = prior[key]+(pose[key]-prior[key])*blend;
    }
  }
  return pose;
}

// Observe the displacement after steering, surface speed and collisions.
// The walk clock never advances during a blocked move or an attack pause.
function advanceInfectedWalk(e,dx,dz,dt) {
  const distance = Math.hypot(dx,dz);
  if (distance < .00001) return;
  const gait = infectedGaits[e.variant.kind];
  const c = Math.cos(e.face), s = Math.sin(e.face);
  const forward = (dx*s-dz*c)/distance;
  const lateral = (dx*c+dz*s)/distance;
  const blend = e.moveBlend > .02 ? 1-Math.exp(-dt*18) : 1;
  e.walkForward = (e.walkForward ?? forward)*(1-blend) + forward*blend;
  e.walkSide = (e.walkSide ?? lateral)*(1-blend) + lateral*blend;
  e.walkCycle = ((e.walkCycle ?? e.blinkSeed ?? 0) + distance/(gait.stride*e.variant.scale)) % 1;
}

function infectedWalk(kind,cycle,motion,seed,forward=1,lateral=0,terrain=null) {
  const gait = infectedGaits[kind];
  const angle = (cycle-gait.stance*.5)*Math.PI*2;
  const weight = Math.cos(angle)*motion;
  const swing = Math.sin(angle)*motion;
  const limp = seed < .5 ? -1 : 1;
  const dip = gait.dip*motion*(.5-.5*Math.cos(2*angle-.52));
  const shift = -gait.shift*weight;
  const rise = gait.dip*.45*motion - dip + .022*(1-gait.drag)*limp*weight - (terrain?.squat ?? 0);
  const lean = -gait.lean*motion + .021*swing - (terrain?.lean ?? 0);
  const arm = gait.arms*swing*forward + limp*motion*(1-gait.drag)*.15;
  function step(side) {
    const phase = (cycle + (side>0 ? .5 : 0)) % 1;
    const t = Math.max(0,(phase-gait.stance)/(1-gait.stance));
    // Constant backward travel cancels world motion in stance. During
    // recovery ease the foot forward and let the toe trail the knee.
    let travel = gait.stride*motion*(phase-gait.stance*.5 - t*t*(3-2*t));
    const arc = Math.sin(t*Math.PI);
    let lift = gait.lift*arc*arc*motion*(side===limp ? gait.drag : 1);
    if (terrain) {
      const leading = side===terrain.lead;
      const knee = terrain.knee;
      // Fold the leading knee up, trail the other boot, then brace with
      // both soles flat while the hips absorb the landing.
      travel = travel*(1-knee*3.2-terrain.reach*4) + (leading ? -.93 : .74)*knee - terrain.reach;
      lift = Math.max(lift*(1-terrain.plant),leading ? knee : terrain.tuck);
    }
    return {x:side*.15-travel*lateral, z:travel*forward, lift,
      pitch:lift*(t-.64)*4.4*forward};
  }
  return {shift,rise,lean,arm,step};
}

// Two hinged leg segments meet at a forward-facing knee. Boots have
// their own ankle pitch so the sole stays flat during ground contact.
function infectedLeg(box,side,walk,cloth,near,mid,look) {
  const crew = look?.outfit === 'crew';
  const tux = look?.outfit === 'tux';
  const hipX = side*.15+walk.shift, hipY = .565+walk.rise;
  const foot = walk.step(side);
  const ankle = .09+foot.lift;
  const dy = hipY-ankle, dz = foot.z;
  const length = Math.hypot(dy,dz);
  const kneeX = (hipX+foot.x)*.5;
  if (!mid) {
    // Keep the cheaper distant silhouette clear of the floor when tilted.
    const pitch = Math.atan2(-dz,dy);
    const reach = length + (.09-.145*Math.abs(Math.sin(pitch)))/Math.cos(pitch);
    box(kneeX,hipY-reach,0,.255,reach+.04,.29,tux ? 57 : crew ? 16 : look?.skin ?? 99,pitch,hipY,0);
    if (look && look.outfit !== 'swimsuit')
      box(kneeX,hipY-.23,0,.29,.26,.32,look.shorts,pitch,hipY,0);
    return;
  }
  // Soften the extension limit to avoid snapping the knee straight.
  const slack = .27*.27-length*length*.25;
  const bend = Math.sqrt(.5*(slack+Math.sqrt(slack*slack+.000052)));
  const ky = (hipY+ankle)*.5 - dz*bend/length;
  const kz = dz*.5 - dy*bend/length;
  const thigh = Math.atan2(-kz,hipY-ky), shin = Math.atan2(kz-dz,ky-ankle);
  const upper = Math.hypot(hipY-ky,kz), lower = Math.hypot(ky-ankle,kz-dz);
  const shinX = (kneeX+foot.x)*.5;
  box((hipX+kneeX)*.5,hipY-upper-.03,0,.255,upper+.078,.268,look ? (look.outfit === 'swimsuit' ? look.skin : look.shorts) : 99,thigh,hipY,0);
  if (look && !tux && look.outfit !== 'swimsuit')
    box((hipX+kneeX)*.5,hipY-upper,0,.27,.047,.28,16,thigh,hipY,0);
  box(shinX,ky-lower+.01,kz,.228,lower+.028,.213,tux ? 57 : crew ? 16 : look?.skin ?? 99,shin,ky,kz);
  if (near && !look) box(shinX,ky-.105,kz-.108,.19,.105,.036,side===1?98:cloth,shin,ky,kz);
  box(foot.x,foot.lift,dz-.046,.27,.16,.39,27,foot.pitch,ankle,dz);
}

// Visual parts only. All dimensions below are local to the existing two-block
// rig. Movement, attack timing and collision live in the simulation.
function drawInfected(part, pose) {
  const { kind, skin, eye, seed, distance, left, right, bend, warning,
    winding, attack, mouthOpen, time } = pose;
  const brute = kind === 'brute', grey = kind === 'grey', runner = kind === 'speedy';
  const toxic = kind === 'spitter';
  const near = distance < 9, mid = distance < 22;
  const look = pose.look;
  const crew = look?.outfit === 'crew';
  const tux = look?.outfit === 'tux';
  const cloth = look ? look.top : brute ? 98 : grey ? 99 : runner ? 101 : toxic ? 47 : seed < .34 ? 96 : seed < .69 ? 97 : 100;
  const trim = brute ? 13 : grey ? 35 : runner ? 43 : toxic ? 23 : 103;
  const dark = 99, hair = look?.hair ?? 102;
  const shoulders = brute ? .56 : .44;
  const sides = [-1,1];

  const walk = infectedWalk(kind,pose.cycle ?? seed,pose.motion ?? 0,seed,pose.forward,pose.lateral,pose.terrain);
  // Follow the pelvis and pitch the upper body about the belt. Move the
  // pivot of each existing joint as well as the geometry attached to it.
  const c = Math.cos(walk.lean), s = Math.sin(walk.lean);
  function box(x,y,z,w,h,d,material,pitch=0,py=y,pz=z) {
    const dy = walk.rise + (py-.55)*(c-1) - pz*s;
    const dz = (py-.55)*s + pz*(c-1);
    part(x+walk.shift,y+dy,z+dz,w,h,d,material,pitch+walk.lean,py+dy,pz+dz);
  }

  for (const side of sides) {
    infectedLeg(part,side,walk,cloth,near,mid,look);
    // Give attack cues priority over the balancing gesture.
    const balance = pose.terrain
      ? pose.terrain.raise*(side===pose.terrain.lead ? .78 : 1)*(1-warning)*(1-attack) : 0;
    const pitch = (side < 0 ? left : right) + side*.16*attack - side*walk.arm*(pose.armSwing ?? 1) + balance;
    const armX = side * shoulders;
    const width = brute ? .29 : .214;
    box(armX,.71,-.02,width,.50,width,look && !tux ? skin : cloth,pitch,1.18,-.02);
    if (crew || look?.outfit === 'aloha') {
      box(armX,.91,-.02,width+.035,.31,width+.035,cloth,pitch,1.18,-.02);
      if (mid) box(armX,.91,-.02,width+.04,.05,width+.04,16,pitch,1.18,-.02);
    }
    if (mid && !look) {
      box(armX,.73,-.02,width+.02,.084,width+.02,runner ? trim : cloth+.26,pitch,1.18,-.02);
    }
    const y = 1.18 - .47*Math.cos(pitch), z = -.02 - .47*Math.sin(pitch);
    const forearm = pitch+bend;
    box(armX,y-.42,z,width*.91,.45,width*.91,tux ? 57 : skin,forearm,y,z);
    if (near) {
      box(armX,y-.28,z,width,.105,width,side > 0 ? 103 : skin+.28,forearm,y,z);
      box(armX-side*width*.49,y-.43,z-.02,.078,.13,.095,skin+.08,forearm,y,z);
      for (let i=-1; i<=1; i++) {
        const length = i === 0 ? .128 : .09;
        const palmY = y-.39*Math.cos(forearm), palmZ = z-.39*Math.sin(forearm);
        box(armX+i*width*.32,palmY-length,palmZ,width*.26,length,.109,skin+.14,forearm-.28,palmY,palmZ);
      }
    }
  }
  if (look) {
    const suit = look.outfit === 'swimsuit';
    const shirt = tux || crew || look.outfit === 'aloha';
    box(0,.49,0,.68,.82,.47,skin);
    box(0,.45,0,.7,.18,.49,suit ? cloth : look.shorts);
    if (look.outfit !== 'trunks') {
      box(0,.59,0,.7,shirt ? .71 : .53,.49,cloth);
      for (const side of sides) {
        box(side*.24,1.09,0,suit ? .095 : .16,.23,.5,cloth);
        if (mid && !shirt) {
          box(0,1.08,side*.25,.34,.046,.03,16);
          box(side*.3,.64,0,.07,.39,.51,16);
        }
      }
      if (tux) {
        box(0,1.05,-.256,.3,.25,.04,16);
        box(0,.91,-.256,.16,.15,.04,16);
        for (const s of sides) {
          box(s*.087,1.17,-.29,.132,.09,.055,39);
          box(s*.19,1.06,-.27,.09,.24,.05,99);
        }
        box(0,1.18,-.31,.075,.07,.05,39);
        box(.245,1.04,-.266,.12,.05,.05,16);
        if (mid) for (const y of [.72,.84,.96]) box(0,y,-.285,.037,.037,.04,13);
      } else if (crew && mid) {
        for (const side of sides) {
          box(side*.27,1.29,0,.17,.05,.4,57);
          box(side*.27,1.3,-.12,.08,.05,.05,13);
        }
        box(0,.92,-.26,.075,.36,.045,57);
        box(.18,1.06,-.26,.13,.05,.04,13);
        box(0,.56,0,.72,.075,.52,57);
      } else if (shirt && mid) {
        // Hibiscus print on both panels and the back.
        for (const face of sides) {
          for (const [x,y] of [[-.21,.76],[.13,.87],[-.14,1.09],[.22,1.17]]) {
            box(x,y-.03,face*.253,.17,.06,.023,16);
            box(x,y-.085,face*.254,.06,.17,.023,16);
            box(x,y-.025,face*.271,.05,.05,.021,13);
          }
        }
        box(0,.6,-.25,.03,.69,.025,57);
      }
    }
    if (mid && !suit && !crew && !tux) box(0,.56,0,.71,.045,.505,16);
  } else {
    box(0,.5,0,.68,.81,.47,cloth);
    box(0,.49,0,.7,.116,.49,dark);
  }
  if (mid && !look) {
    box(0,.51,-.258,.148,.082,.065,103);
    box(0,.81,-.239,.21,.43,.04,cloth+.38);
    for (const side of sides) {
      box(side*.167,1.08,-.244,.14,.166,.061,cloth+.19);
      box(side*.24,.63,-.241,.135,side < 0 ? .27 : .15,.035,cloth+.21);
      if (near) box(side*.26,.48,-.227,.105,side === 1 ? .17 : .09,.054,cloth+.12);
    }
    if (near) {
      box(.213,.97,-.258,.148,.047,.036,trim);
      box(-.18,.95,-.26,.12,.036,.023,skin);
      box(-.12,.90,-.26,.106,.034,.023,skin+.17);
      box(-.18,.75,.231,.115,.34,.028,cloth+.17);
    }
  }

  // A hinged jaw, asymmetric brow and layered sockets keep the face readable
  // while the arms rise. The original eye colors still signal windups.
  const lean = .09*warning - .18*attack - (runner ? .12 : 0);
  // A smaller counter-motion keeps the eyes tracking the player.
  const head = (x,y,z,w,h,d,m) =>
    box(x-walk.shift*.42,y,z+lean,w,h,d,m,-walk.lean*.7,1.31,lean);
  head(0,1.295,0,.814,.7,.684,skin);
  const jaw = mouthOpen ? .18 + .012*Math.sin(time*18) : .087;
  head(0,1.49-jaw,-.357,.46,jaw,.064,39);
  head(0,1.41-jaw,-.085,.61,.094,.592,skin+.13);
  if (!mid) head(0,1.553,-.359,.695,.205,.05,39);
  for (const side of sides) {
    const x = side*.192;
    if (mid) {
      head(x,1.54,-.355,.30,.226,.061,39);
      head(x+side*.039,1.736,-.365,.268,.081,.094,skin+.24);
      head(x-side*.093,1.697,-.395,.115,.077,.075,skin+.15);
      head(side*.316,1.407,-.349,.15,.124,.096,skin+.10);
      head(side*.409,1.50,0,.082,.157,.18,skin+.27);
    }
    const h = winding ? .161 : .112;
    head(x,1.585,-.396,.155,h,.051,eye);
    if (near && eye !== 21) head(x-side*.017,1.604,-.426,.063,h*.69,.027,winding ? 16 : 104);
    if (near) {
      head(side*.131,1.44,-.39,.074,.061,.05,40);
      head(side*.183,1.477-jaw,-.393,.057,.05,.046,40);
      head(side*.387,1.735,.078,.06,.11,.163,skin+.18);
    }
  }
  if (mid) {
    head(0,1.506,-.389,.106,.108,.116,skin+.29);
    head(-.034,1.427,-.402,.083,.073,.042,40);
    if (mouthOpen) head(.022,1.478-jaw,-.384,.154,.041,.045,toxic ? 23 : 105);
    if (near) {
      head(.303,1.813,-.34,.056,.116,.028,skin+.31);
      head(.248,1.858,-.345,.059,.055,.028,skin+.24);
      head(-.32,1.356,-.344,.052,.073,.03,skin+.34);
    }
  }

  if (crew) {
    // White peaked cap with a navy band, visor and brass badge.
    head(0,1.87,0,.85,.12,.73,57);
    head(0,1.96,0,.93,.15,.79,16);
    head(0,1.86,-.43,.8,.06,.24,57);
    if (mid) head(0,1.91,-.4,.12,.13,.04,13);
  } else if (look && seed < .34) {
    head(0,1.89,.03,.86,.15,.75,hair);
    head(0,1.4,.34,.84,.56,.14,hair);
    for (const side of sides) head(side*.4,1.45,.04,.11,.5,.5,hair);
  } else if (brute) {
    head(0,1.782,0,.914,.196,.79,98);
    head(0,1.91,0,.73,.143,.64,dark);
    for (const s of sides) {
      box(s*.54,1.028,0,.392,.379,.62,98);
      box(s*.54,1.235,0,.405,.084,.637,13);
      if (mid) {
        head(s*.34,1.82,-.4,.063,.068,.04,103);
        box(s*.54,1.109,-.316,.19,.06,.042,dark);
      }
    }
    box(0,.71,-.275,.54,.393,.095,98);
    if (mid) for (let i=0;i<3;i++) box(0,.76+i*.1,-.33,.382,.048,.032,dark);
  } else if (toxic) {
    for (const s of sides) {
      head(s*.418,1.29,-.26,.171,.244,.327,47);
      head(s*.422,1.337,-.417,.10,.14,.072,23);
      if (mid) {
        head(s*.372,1.86,.135,.18,.213,.218,47);
        head(s*.381,2.008,.14,.109,.107,.127,23);
        head(s*.264,1.945,-.133,.112,.113,.136,47);
        box(s*.281,.78,.241,.174,.368,.132,23);
      }
    }
    box(0,.86,-.292,.311,.311,.12,23);
    if (near) head(.079,1.201,-.394,.043,.179,.038,23);
    if (winding) {
      const size = .09+warning*.21;
      head(0,1.4-size/2,-.42-size*.5,size,size,size,23);
    }
  } else if (runner) {
    head(0,1.958,.025,.183,.185,.632,43);
    head(0,2.141,.09,.164,.102,.279,43);
    box(0,1.05,0,.72,.094,.55,43);
    if (mid) {
      head(0,1.87,-.312,.121,.187,.099,43);
      box(.245,.79,.282,.127,.38,.139,101);
      box(-.245,.84,.285,.127,.344,.143,101);
    }
  } else if (grey) {
    head(0,1.798,0,.93,.235,.817,dark);
    head(0,1.765,-.382,.96,.082,.183,98);
    head(0,1.965,0,.69,.113,.647,98);
    for (const s of sides) head(s*.42,1.331,.04,.122,.498,.577,dark);
    box(0,1.174,0,.779,.13,.642,98);
    if (mid) {
      head(0,1.843,-.413,.154,.13,.037,103);
      box(0,.65,-.266,.071,.487,.052,35);
      for (const s of sides) box(s*.219,.652,-.267,.18,.25,.138,98);
    }
  } else {
    const flip = seed > .5 ? -1 : 1;
    head(-flip*.10,1.922,.005,.676,.11,.731,hair);
    if (mid) {
      head(-flip*.333,1.786,.004,.173,.192,.732,hair);
      head(flip*.235,1.833,.214,.377,.158,.323,hair);
      head(-flip*.137,1.859,-.332,.133,.089,.086,hair);
      head(-flip*.212,2.01,.021,.263,.075,.539,hair);
      if (seed > .39) head(flip*.097,1.966,-.129,.282,.093,.353,hair);
    }
  }
}
if (typeof module !== 'undefined') {
  module.exports = Object.assign(drawInfected,{advanceInfectedWalk,infectedWalk,infectedGaits,advanceInfectedStep,infectedStepPose});
}
