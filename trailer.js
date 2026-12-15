// A solid, exterior-only fifth wheel. Its 10 x 3 footprint follows the
// long axis of the strip, with the boarded door facing inland.
function createDustfieldTrailer(plan, min, max, hash, ground, inland) {
  const horizontal = plan.dirX === 1;
  const across = horizontal ? plan.cz : plan.cx;
  const span = max - min + 1;
  const gap = Math.floor(span * .36);
  const nearest = Math.max(25, plan.halfWidth + gap + 2);
  const alongMargin = Math.max(8, Math.floor(span * .12));
  let best;
  // Prefer level desert to grading terrain. Leave at least six blocks to the
  // island edge and keep the whole footprint outside the airport.
  for (let i = 0; i < 80; i++) {
    const side = hash(801+i,79) < .5 ? -1 : 1;
    const limit = side > 0 ? max - 7 - across : across - min - 7;
    if (limit < nearest) continue;
    const lateral = across + side * (nearest + Math.floor(hash(i,853)*(limit-nearest+1)));
    const along = min + alongMargin + Math.floor(hash(83,i)*(span-2*alongMargin));
    const x = horizontal ? along : lateral+.5;
    const z = horizontal ? lateral+.5 : along;
    const fx = horizontal ? 0 : -side, fz = horizontal ? -side : 0;
    // Check the graded pad plus a buffer on the actual coast.
    if (inland && inland(Math.floor(x),Math.floor(z)) < 12) continue;
    const elevation = ground(Math.floor(x),Math.floor(z),plan);
    let cost = 0;
    for (let u=-5.5; u<=5.5; u++) {
      for (let v=-2; v<=2; v++) {
        const h = ground(Math.floor(x+fz*u+fx*v),Math.floor(z-fx*u+fz*v),plan);
        cost += Math.abs(h-elevation);
      }
    }
    if (!best || cost < best.cost) best = {x,z,fx,fz,elevation,cost};
    if (!cost) break;
  }
  // A long oval can leave only a narrow strip at the required distance.
  // If the samples missed it, search both banks at the minimum setback.
  if (!best && inland) {
    for (let along=min+alongMargin; along<=max-alongMargin; along++) {
      for (const side of [-1,1]) {
        const lateral = across + side*nearest;
        const x = horizontal ? along : lateral+.5;
        const z = horizontal ? lateral+.5 : along;
        const clearance = inland(Math.floor(x), Math.floor(z));
        if (clearance < 10 || (best && clearance <= best.clearance)) continue;
        best = { x,z,fx: horizontal ? 0 : -side, fz: horizontal ? -side : 0,
          clearance, elevation: ground(Math.floor(x), Math.floor(z), plan) };
      }
    }
  }
  if (!best) return null; // A reduced custom world may have no outer desert.
  const {x,z,fx,fz,elevation} = best;
  const floor = elevation+1;
  function contains(bx,bz,margin=0) {
    return Math.abs(bx+.5-x) < (horizontal ? 5 : 1.5)+margin &&
           Math.abs(bz+.5-z) < (horizontal ? 1.5 : 5)+margin;
  }
  function stamp(set) {
    for (let u=-4.5; u<=4.5; u++) {
      for (let v=-1; v<=1; v++) {
        const bx=Math.floor(x+fz*u+fx*v), bz=Math.floor(z-fx*u+fz*v);
        // Open space below the hitch is too low for a player to enter.
        for (let j=u < -2.5 ? 1 : 0; j<(u < -1 ? 4 : 3); j++) set(bx,floor+j,bz);
      }
    }
  }
  function build(arr,pushBox,pushBoxJointY) {
    const first = arr.length;
    buildFifthWheel(arr,pushBox,pushBoxJointY);
    // Transform the static mesh once. The same basis drives collision.
    for (let i=first; i<arr.length; i+=9) {
      const u=arr[i], v=arr[i+2], nx=arr[i+3], nz=arr[i+5];
      arr[i]=x+fz*u+fx*v;
      arr[i+1]+=floor;
      arr[i+2]=z-fx*u+fz*v;
      arr[i+3]=fz*nx+fx*nz;
      arr[i+5]=-fx*nx+fz*nz;
    }
  }
  return { x,z,fx,fz,elevation,contains,stamp,build };
}

function buildFifthWheel(arr,pushBox,pushBoxJointY){
  // X along the trailer from the nose to the tail, +Z facing the door.
  const tin=110, sea=111, fire=112, skirt=113, trim=114, rust=115, black=116, dark=117, pane=118, oak=119, red=120, bone=121, grey=122, yellow=123;
  const b=(x,y,z,w,h,d,m)=>pushBox(arr,x-w/2,y,z-d/2,w,h,d,m);
  const slab=(x0,x1,y,z,h,d,m)=>b((x0+x1)/2,y,z,x1-x0,h,d,m);
  const tilt=(x,y,z,w,h,d,m,ang)=>pushBoxJointY(arr,x,y,z,-d/2,-h/2,-w/2,d,h,w,0,0,ang,Math.PI/2,m);
  const sgn=[-1,1];
  const R=1.36;
  // Underframe and pin box under the stepped front bunk.
  b(1.1,.52,0,7.25,.21,2.56,dark);
  b(1.1,.57,0,7.31,.09,2.67,rust);
  for(const side of sgn){
    b(1.05,.409,.88*side,7.24,.135,.164,black);
    for(const x of [-2.19,4.35]){
      b(x,0,side*1.08,.43,.066,.38,oak);
      b(x,.06,side*1.08,.315,.052,.29,dark);
      b(x,.11,side*1.08,.116,.44,.127,trim);
      b(x,.31,side*1.08,.179,.28,.196,rust);
    }
  }
  b(-3.67,1.483,0,2.32,.154,2.57,dark);
  b(-4.06,1.34,0,1.07,.184,.56,rust);
  b(-4.25,1.19,0,.868,.175,.455,dark);
  b(-4.42,1.137,0,.711,.094,.615,black);
  b(-4.54,.947,0,.19,.2,.181,trim);
  b(-4.54,.916,0,.251,.059,.243,rust);
  b(4.897,.475,0,.314,.205,2.948,dark);
  // Corrugated body and raised bedroom.
  b(1.10,.673,0,7.3,2.568,R*2,tin);
  b(-3.63,1.62,0,2.16,2.059,R*2,tin);
  b(-1.96,3.239,0,1.18,.44,R*2,tin);
  b(-4.786,1.736,0,.166,1.777,2.61,tin);
  b(-4.9,1.955,0,.121,1.318,2.48,tin);
  for(let i=0;i<4;i++)b(-1.28+.185*i,3.238,0,.19,.375-.089*i,2.72,tin);
  // Roof drip rails and rusted corner channels.
  for(const [x0,x1,h] of [[-4.738,-1.323,3.678],[-.62,4.79,3.24]]){
    slab(x0-.044,x1+.026,h-.065,0,.079,2.795,rust);
    slab(x0,x1,h,0,.082,2.809,trim);
    slab(x0+.060,x1-.052,h+.078,0,.06,2.59,tin);
  }
  for(let i=0;i<4;i++)b(-1.25+.185*i,3.609-i*.089,0,.197,.127,2.79,trim);
  for(const s of sgn){
    const face=(x,y,z,w,h,d,m)=>b(x,y,s*(R+z),w,h,d,m);
    const stripe=(l,r,y,h,m)=>face((l+r)/2,y,.014,r-l,h,.038,m);
    // Faded turquoise and ochre factory graphics.
    stripe(-2.55,4.75,.669,.27,skirt);
    stripe(-2.55,4.75,.924,.059,rust);
    stripe(-2.55,4.75,1.12,.317,sea);
    stripe(-2.55,4.75,1.505,.097,fire);
    stripe(-2.55,4.75,1.641,.052,yellow);
    stripe(-4.705,-2.55,1.634,.096,skirt);
    stripe(-4.705,-2.55,1.785,.226,sea);
    stripe(-4.705,-2.55,2.043,.072,fire);
    for(let i=0;i<5;i++){
      stripe(-2.55+.16*i,-2.391+.16*i,1.407,.606-.119*i,sea);
      stripe(-2.55+.16*i,-2.391+.16*i,2.044-.104*i,.072,fire);
    }
    for(const [x,y,h] of [[-4.68,1.635,2.02],[-2.524,.676,2.91],[4.715,.673,2.535],[-1.412,1.73,1.82],[2.86,.985,2.21]]){
      face(x,y,.046,.064,h,.047,trim);
      for(let i=.104;i<h;i+=.43)face(x,y+i,.073,.036,.035,.02,dark);
    }
    // Twin axles, stepped sidewalls, corroded steel hubs and lug nuts.
    face(1.46,.58,.047,2.41,.426,.18,dark);
    for(const x of [.92,2.002]){
      const wheel=(z,w,h,m,d)=>face(x,.491-h/2,z,w,h,d,m);
      for(const [w,h] of [[.945,.433],[.812,.728],[.49,.962],[.721,.86]])wheel(.028,w,h,black,.343);
      for(const [w,h] of [[.63,.408],[.431,.63],[.541,.543]])wheel(.202,w,h,dark,.043);
      for(const [w,h] of [[.48,.284],[.283,.48],[.41,.415]])wheel(.229,w,h,trim,.044);
      wheel(.254,.299,.299,rust,.037);
      wheel(.276,.138,.138,grey,.039);
      for(const u of sgn)for(const v of sgn)face(x+.107*u,.47+.104*v,.279,.043,.043,.022,black);
    }
    face(1.46,.995,.084,2.43,.079,.36,trim);
    for(const j of sgn){
      face(1.46+1.21*j,.816,.091,.107,.202,.327,trim);
      face(1.46+1.31*j,.592,.088,.114,.288,.27,rust);
    }
    // Aluminum window frames, mullions, louvers and one boarded pane.
    function windowAt(x,y,w,h,boards=false){
      face(x,y-.046,.05,w+.116,h+.105,.105,rust);
      face(x,y,.114,w,h,.067,dark);
      face(x,y+.052,.153,w-.105,h-.107,.029,pane);
      face(x,y+h,.124,w+.14,.063,.203,trim);
      face(x,y-.019,.128,w+.081,.046,.143,trim);
      face(x,y,.176,.053,h,.05,trim);
      face(x,y+.24,.171,w,.042,.046,dark);
      if(boards){
        for(const [a,f] of [[.16,.32],[-.08,.81]]){
          tilt(x,y+h*f,s*(R+.234),w+.231,.159,.074,oak,a);
          for(const k of sgn)face(x+k*(w*.49),y+h*f-.021+k*(w*.49)*Math.tan(a),.276,.041,.043,.013,dark);
        }
      }
    }
    windowAt(-3.643,2.373,1.37,.704);
    windowAt(1.405,1.91,2.146,.906);
    windowAt(3.82,1.894,1.269,.911,true);
    if(s===-1)windowAt(-.916,2.033,1.731,.714);
    face(-1.989,1.95,.065,.59,.604,.065,trim);
    for(let i=0;i<6;i++)face(-1.989,2.004+.085*i,.113,.472,.037,.06,dark);
    face(3.642,.871,.046,.975,.532,.074,trim);
    face(3.642,.924,.086,.85,.43,.045,skirt);
    face(3.642,1.246,.12,.142,.064,.031,grey);
    for(const [x,y] of [[-4.43,3.405],[4.47,2.97],[-2.341,.784],[4.52,.802]]){
      face(x,y,.084,.17,.109,.08,dark);
      face(x,y+.016,.127,.136,.074,.032,x>4?red:59);
    }
    // Long rust runs down from hardware in the siding.
    for(const [x,y,h] of [[-4.58,3.617,.347],[-3.176,2.326,.215],[-2.45,3.611,.669],[.556,1.855,.307],[2.382,1.866,.315],[4.544,3.09,.561],[3.34,1.825,.142]]){
      for(let j=0;j<3;j++){
        const l=h*[.47,1,.23][j];
        face(x+j*.046,y-l,.039,.046,l,.012,j===1?115:115.17);
      }
    }
  }
  // Boarded door with a recessed panel and an old latch.
  const dx=-.704;
  b(dx,.648,1.442,1.174,2.345,.17,rust);
  b(dx,.69,1.518,1.039,2.255,.082,dark);
  b(dx,.742,1.572,.936,2.149,.052,114);
  b(dx,.802,1.602,.848,2.031,.026,tin);
  b(dx,1.74,1.628,.63,.061,.03,sea);
  b(dx,1.836,1.628,.63,.026,.03,fire);
  b(dx,2.108,1.637,.677,.577,.067,dark);
  b(dx,2.157,1.676,.568,.475,.028,pane);
  b(dx,.936,1.631,.62,.475,.041,skirt);
  for(let i=0;i<5;i++)b(dx,.97+i*.085,1.657,.558,.046,.032,trim);
  b(dx-.37,1.507,1.681,.112,.238,.075,dark);
  b(dx-.37,1.572,1.746,.077,.127,.071,yellow);
  for(const h of [1.07,2.233])b(dx+.529,h,1.595,.131,.17,.057,black);
  tilt(dx,2.432,1.726,1.544,.164,.082,oak,-.176);
  tilt(dx,1.367,1.728,1.548,.161,.086,oak,.159);
  for(const k of sgn){
    b(dx+k*.642,2.415-k*.113,1.771,.044,.044,.019,dark);
    b(dx+k*.642,1.35+k*.103,1.774,.044,.044,.02,dark);
  }
  // Rolled canvas awning and brackets.
  b(1.582,2.994,1.518,5.732,.181,.203,sea);
  b(1.582,3.109,1.536,5.737,.087,.22,trim);
  for(const x of [-1.275,4.426]){
    b(x,2.97,1.51,.143,.209,.303,rust);
    b(x,1.321,1.577,.07,1.7,.102,trim);
  }
  b(dx,3.0,1.671,.356,.103,.116,59);
  // Nose cap with a painted desert sunset motif and amber clearance lights.
  b(-4.971,2.097,0,.025,.89,2.354,tin);
  for(let i=-10;i<=10;i++){
    const p=Math.abs(i);
    const m=.096*Math.round(3.65*Math.sqrt(Math.max(0,1-(i/4.1)**2)));
    if(m>0)b(-4.995,2.526,i*.101,.036,m,.102,fire);
    const h=.083*(p<3?1:p<=6?p-1:11-p);
    b(-5.023,2.39,i*.101,.036,h,.103,sea);
  }
  b(-5.013,2.28,0,.056,.064,2.188,fire);
  b(-5.013,2.17,0,.056,.044,1.68,yellow);
  for(const z of [-1.052,-.289,0,.289,1.052]){
    b(-4.888,3.326,z,.096,.119,.153,skirt);
    b(-4.946,3.339,z,.034,.086,.113,59);
  }
  for(const h of [1.151,1.508])b(4.762,h,0,.06,h>1.4?.087:.284,2.697,h>1.4?fire:sea);
  b(4.793,1.967,.131,.115,.924,1.915,dark);
  b(4.864,2.042,.131,.044,.781,1.76,pane);
  b(4.892,2.042,.131,.033,.781,.087,trim);
  for(const s of sgn){
    b(4.805,.719,s*1.076,.162,.384,.279,dark);
    b(4.894,.85,s*1.076,.026,.201,.206,red);
    b(4.894,.765,s*1.076,.026,.074,.206,bone);
  }
  for(const z of [-1.224,-.778])b(4.981,.96,z,.068,2.667,.073,trim);
  for(let i=0;i<9;i++)b(4.983,1.035+i*.31,-1,.076,.041,.472,trim);
  // Sun-bleached rooftop A/C, skylight and TV aerial.
  b(1.292,3.357,-.142,1.487,.177,1.213,rust);
  b(1.292,3.484,-.142,1.395,.338,1.11,tin);
  b(1.292,3.816,-.142,1.269,.073,1.017,trim);
  for(let j=0;j<10;j++)for(const s of sgn)b(.777+j*.082,3.536,-.142+s*.569,.043,.199,.026,dark);
  b(-3.025,3.805,-.2,.905,.109,.829,rust);
  b(-3.025,3.905,-.2,.801,.054,.729,grey);
  b(3.524,3.335,.2,.357,.328,.361,dark);
  b(3.524,3.648,.2,.449,.089,.467,trim);
  b(-1.96,3.812,-.884,.178,.18,.196,rust);
  b(-1.96,3.988,-.884,.052,.973,.052,dark);
  tilt(-1.96,4.842,-.884,1.347,.046,.039,trim,.147);
  for(let j=-2;j<3;j++)b(-1.96+j*.275,4.832+j*.04,-.884,.04,.043,.973-.122*j,trim);
}

if (typeof module !== 'undefined') module.exports = createDustfieldTrailer;
