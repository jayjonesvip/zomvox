// Render-only rig in eye-local coordinates. Bake the fabric, lines and
// shoulder fittings once, then swing them together about the harness.
const DropCanopy = (() => {
  const mesh = [];
  const ink = 57, webbing = 64, orange = 43, ivory = 60, amber = 59;
  const subtract = (a,b) => a.map((v,i) => v-b[i]);
  function perpendicular(a,b) {
    const x = a[1]*b[2]-a[2]*b[1], y = a[2]*b[0]-a[0]*b[2], z = a[0]*b[1]-a[1]*b[0];
    const length = Math.hypot(x,y,z);
    return [x/length,y/length,z/length];
  }
  function quad(a,b,c,d,color) {
    const n = perpendicular(subtract(b,a),subtract(d,a));
    mesh.push(...a,...n,0,0,color, ...b,...n,1,0,color, ...c,...n,1,1,color,
      ...a,...n,0,0,color, ...c,...n,1,1,color, ...d,...n,0,1,color);
  }

  // Square-section cords and flat reinforced risers. All endpoints are
  // shared with the skirt or the metal links, including during sway.
  function strap(a,b,width,thickness,color) {
    const axis = subtract(b,a);
    const u = perpendicular(axis,[1,0,0]);
    const v = perpendicular(axis,u);
    const corners = p => [[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t]) =>
      p.map((x,i) => x+(s*width*u[i]+t*thickness*v[i])*.5));
    const start = corners(a), end = corners(b);
    for (let i=0; i<4; i++) {
      const j = (i+1)%4;
      quad(start[i],start[j],end[j],end[i],color);
    }
    quad(...end,color);
    quad(...start.reverse(),color);
  }

  // The crown is vented. Each inflated panel rises between its sewn ribs
  // and ends in a scalloped lip with a dark binding and a safety stripe.
  const ribs = 16;
  const angle = i => (i+.5)*Math.PI*2/ribs;
  const ring = (i,r,h) => [Math.cos(angle(i))*r,h,Math.sin(angle(i))*r];
  const profile = [
    // radius, height, billow, trim
    [.36,8.55,0,ink], [.49,8.55,0,amber], [.57,8.54,0,null],
    [1.14,8.44,.07,null], [1.89,8.16,.12,null], [2.57,7.72,.16,null],
    [2.96,7.27,.18,ink], [3.03,7.15,.18,ivory], [3.1,7.02,.18,null],
    [3.22,6.57,.16,ink], [3.23,6.46,.14,null]
  ];
  for (let i=0; i<ribs; i++) {
    const fabric = [orange,orange,ivory,ivory][i%4];
    const panel = ([r,y,lift]) => [
      ring(i,r,y),ring(i+.5,r+lift*.23,y+lift),ring(i+1,r,y)
    ];
    for (let j=1; j<profile.length; j++) {
      const inner = profile[j-1], outer = profile[j];
      const [a,b,c] = panel(inner), [d,e,f] = panel(outer);
      const dye = inner[3] || fabric;
      quad(a,d,e,b,dye);
      quad(b,e,f,c,dye+.085);
      if (j>2) {
        const seam = (k,[r,y]) => ring(k,r-.023,y-.023);
        quad(seam(i-.017,inner),seam(i-.017,outer),seam(i+.017,outer),seam(i+.017,inner),webbing);
      }
    }
    const anchor = ring(i,3.23,6.46);
    const x = Math.sign(anchor[0]), z = Math.sign(anchor[2]);
    const link = [x*.53,.78,z*.25];
    strap(link,anchor,.018,.018,ink);
    strap(ring(i,3.19,6.35),anchor,.092,.07,webbing);
  }
  for (const x of [-1,1]) for (const z of [-1,1]) {
    const point = y => [x*(.4+y/6),y,z*(.14+y*.14)];
    strap(point(-.33),point(.68),.068,.032,ink);
    strap(point(.25),point(.58),.036,.036,webbing);
    strap(point(.51),point(.55),.071,.04,amber);
    strap(point(.66),point(.73),.088,.042,61);
    strap(point(.73),[x*.53,.79,z*.25],.06,.026,ink);
  }

  function model(eye,yaw,time,reducedMotion) {
    const lean = reducedMotion ? 0 : .037*Math.sin(time*1.84);
    const sway = reducedMotion ? 0 : .026*Math.sin(time*1.37+.3);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const a = Math.cos(lean), b = Math.sin(lean);
    const u = Math.cos(sway), v = Math.sin(sway);
    // Column-major rotation about the two harness axes, then player heading.
    return new Float32Array([
       c*a+s*v*b, u*b, c*v*b-s*a, 0,
      -c*b+s*v*a, u*a, c*v*a+s*b, 0,
       s*u,        -v, c*u,       0,
       eye[0], eye[1], eye[2], 1
    ]);
  }
  return { mesh, model };
})();
if (typeof module !== 'undefined') module.exports = DropCanopy;
