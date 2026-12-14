// Local-space case meshes share the game's dynamic voxel batch. Build the
// markings just once, with a compact silhouette for distant drops.
function createPickupModels(pushBox) {
  const ink = 99, steel = 98, silver = 61;
  const markings = {
    ammo: ['011001000101000100110','100101101101101101001','111101010101010101001','100101000101000101001','100101000101000100110'],
    c4: ['011101001','100001001','100001111','100000001','011100001'],
    perk: ['0000111','0001110','0011100','0111000','1111111','0001110','0011100','0111000','0100000'],
    health: ['0011100','0011100','1111111','1111111','1111111','0011100','0011100']
  };
  // Accent colors match the pickup messages and the original cases.
  const styles = {
    ammo:   {shell:37, edge:38, accent:124, w:.79, d:.54, h:.435},
    c4:     {shell:59, edge:ink, accent:125, w:.70, d:.62, h:.39},
    perk:   {shell:57, edge:42, accent:126, w:.57, d:.57, h:.48},
    health: {shell:16, edge:98, accent:127, w:.70, d:.54, h:.43}
  };

  function build(kind, detailed) {
    const {shell,edge,accent,w,d,h} = styles[kind];
    const guard = kind === 'c4' ? shell : kind === 'ammo' ? 64 : edge;
    const mesh = [];
    const box = (x,y,z,width,height,depth,type) =>
      pushBox(mesh,x-width/2,y,z-depth/2,width,height,depth,type);
    box(0,0,0,w+.012,.066,d+.012,ink);
    box(0,.055,0,w,h-.055,d,shell);
    box(0,h-.045,0,w+.028,.046,d+.028,accent);
    box(0,h,0,w+.036,.078,d+.036,edge);
    box(0,h+.076,0,w-.056,.023,d-.056,shell);

    // Stencils face outward on all four panels. Emit one quad per run of
    // lit pixels, so the fine print needs no extra texture or draw call.
    function label(nx,nz) {
      const width = nx ? d : w, depth = nx ? w : d;
      const rows = markings[kind];
      const glyphW = (width-.19) * (kind === 'ammo' ? 1 : .68);
      const glyphH = h * (kind === 'ammo' ? .34 : .49);
      function panel(left,low,right,high,offset,type) {
        for (const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]) {
          const x = u ? right : left;
          const z = depth/2+offset;
          mesh.push(nx*z+nz*x,v ? high : low,nz*z-nx*x,nx,0,nz,u,v,type);
        }
      }
      panel(-width/2+.064,.092,width/2-.064,h-.073,.004,ink);
      const colWidth = glyphW / rows[0].length, rowHeight = glyphH / rows.length;
      rows.forEach((row,j) => {
        const top = h*.52 + glyphH/2 - j*rowHeight;
        for (const span of row.matchAll(/1+/g)) {
          const x = span.index*colWidth-glyphW/2;
          panel(x,top-rowHeight,x+span[0].length*colWidth,top,.009,accent);
        }
      });
    }
    if (detailed) {
      label(1,0); label(-1,0); label(0,1); label(0,-1);
      for (const s of [-1,1]) {
        for (const t of [-1,1]) {
          box(s*(w/2-.025),.047,t*(d/2-.025),.069,h-.075,.069,guard);
          box(s*(w/2-.025),h-.028,t*(d/2-.025),.089,.117,.089,steel);
        }
        box(0,h-.038,s*(d/2+.022),.115,.105,.038,silver);
        box(0,h-.022,s*(d/2+.043),.054,.045,.013,ink);
      }
    }

    if (kind === 'ammo') {
      for (const s of [-1,1]) {
        box(s*.223,h+.093,0,.061,.024,d-.053,accent);
        box(s*.121,h+.095,0,.05,.058,.08,ink);
      }
      box(0,h+.15,0,.29,.032,.078,silver);
    } else if (kind === 'c4') {
      box(0,h+.096,0,w-.138,.028,d-.143,ink);
      for (let i=-1;i<=1;i++) {
        box(i*.149,h+.121,0,.079,.021,.328,accent);
      }
    } else if (kind === 'health') {
      box(0,h+.095,0,.39,.027,.121,accent);
      box(0,h+.095,0,.121,.027,.39,accent);
    } else {
      box(0,h+.098,0,.38,.026,.38,ink);
      box(0,h+.123,0,.262,.05,.262,accent);
      box(0,h+.171,0,.162,.053,.162,42);
    }
    return new Float32Array(mesh);
  }
  const models = {};
  for (const kind of Object.keys(styles)) models[kind] = [build(kind,false),build(kind,true)];

  return function appendPickup(arr,p,y,eye) {
    const dx=eye[0]-p.x, dy=eye[1]-y, dz=eye[2]-p.z;
    const mesh=(models[p.kind] || models.ammo)[dx*dx+dy*dy+dz*dz < 16*16 ? 1 : 0];
    // Each face has six vertices with a shared outward normal.
    for (let i=0; i<mesh.length; i+=54) {
      const nx=mesh[i+3], ny=mesh[i+4], nz=mesh[i+5];
      if ((dx-mesh[i])*nx+(dy-mesh[i+1])*ny+(dz-mesh[i+2])*nz <= 0) continue;
      for (let j=i; j<i+54; j+=9) {
        arr.push(p.x+mesh[j],y+mesh[j+1],p.z+mesh[j+2],nx,ny,nz,mesh[j+6],mesh[j+7],mesh[j+8]);
      }
    }
  };
}
if (typeof module !== 'undefined') module.exports = createPickupModels;
