// Each outline runs clockwise around the shore in local island coordinates.
// A hunt's seed bends the headlands before the outline is scaled to the old
// square's area. The larger storage grid is never itself a playable boundary.
const IslandShape = (() => {
  const outlines = {
    forest: [
      [-95,-24],[-82,-57],[-52,-84],[-26,-91],[-19,-76],[-31,-57],
      [-8,-51],[11,-68],[24,-88],[58,-74],[87,-44],[86,-22],[65,-26],
      [52,-6],[72,8],[91,5],[92,31],[63,73],[28,92],[-6,84],[-14,63],
      [-34,55],[-48,75],[-67,69],[-94,35],[-85,12],[-67,14],[-68,-5]
    ],
    dunes: [
      [-109,7],[-97,-27],[-69,-53],[-28,-69],[7,-68],[48,-58],[74,-37],
      [101,-33],[111,-18],[78,-22],[77,-9],[104,6],[98,30],[61,54],
      [25,68],[-16,72],[-47,58],[-59,38],[-83,35],[-104,54],[-88,28]
    ],
    rocky: [
      [-94,-27],[-73,-35],[-81,-54],[-48,-82],[-34,-75],[-12,-98],[4,-80],
      [34,-86],[36,-63],[69,-76],[79,-51],[68,-39],[97,-17],[81,-3],[94,19],
      [69,36],[84,53],[45,83],[26,71],[5,97],[-14,78],[-48,89],[-50,65],
      [-79,67],[-72,45],[-100,32],[-79,11],[-93,5]
    ],
    swamp: [
      [-88,-50],[-59,-82],[-39,-77],[-46,-51],[-35,-36],[-27,-60],[-26,-92],
      [10,-93],[50,-71],[32,-66],[19,-50],[37,-48],[66,-63],[89,-37],
      [91,-8],[63,-17],[46,-8],[73,-5],[94,12],[82,42],[56,46],[40,34],
      [29,39],[43,54],[66,63],[37,88],[6,75],[-11,92],[-42,78],[-27,58],
      [-31,42],[-44,53],[-57,74],[-86,58],[-88,23],[-65,14],[-47,22],
      [-51,9],[-70,2],[-95,8],[-98,-19],[-72,-24],[-59,-36],[-82,-33]
    ],
    tundra: [
      [-94,-28],[-68,-73],[-36,-73],[-23,-95],[26,-95],[37,-70],[35,-49],
      [46,-71],[73,-62],[91,-30],[78,-8],[96,24],[82,50],[51,46],[72,61],
      [57,85],[14,85],[-5,69],[-34,91],[-71,74],[-61,48],[-79,62],
      [-96,31],[-73,8],[-44,5],[-73,-3]
    ],
    ashlands: [
      [94,-70],[49,-95],[-8,-100],[-57,-83],[-89,-54],[-105,-9],[-94,38],
      [-63,76],[-20,97],[22,99],[71,85],[101,62],[112,24],[87,55],[55,56],
      [32,38],[22,3],[30,-31],[54,-54],[88,-54],[110,-31]
    ],
    dustfield: [
      [-108,-13],[-90,-41],[-56,-62],[-25,-67],[9,-66],[33,-60],[55,-65],
      [91,-43],[108,-10],[101,23],[78,45],[46,51],[19,70],[-18,69],
      [-52,61],[-85,43],[-103,18]
    ]
  };

  function roundCorners(points) {
    const result = [];
    points.forEach(([x,z], i) => {
      const [u,v] = points[(i+1) % points.length];
      for (const t of [.22,.78]) result.push([x+(u-x)*t,z+(v-z)*t]);
    });
    return result;
  }

  function create(biome, seed, min, max, targetWidth, eastWest) {
    const width = max - min + 1;
    const center = width / 2;
    const phase = n => (seed * (.0137 + .0173*n) + n*97) % (2*Math.PI);
    const swap = biome === 'dustfield' ? !eastWest : Math.sin(phase(7)) > 0;
    // Keep the open caldera on the side with more room beyond the drop.
    const flipX = biome === 'ashlands' || Math.sin(phase(8)) > 0 ? 1 : -1;
    const flipZ = Math.cos(phase(9)) > 0 ? 1 : -1;
    const angular = biome === 'tundra' || biome === 'rocky';
    let points = outlines[biome];
    if (!angular) points = roundCorners(roundCorners(points));

    // Two shears vary the widths of coves without folding the coastline.
    const bend = (t, n) => 6*Math.sin(t*.059+phase(n)) +
      2.6*Math.sin(t*.153+phase(n+1)) + 1.1*Math.sin(t*.39+phase(n+2));
    const contour = [];
    points.forEach(([x,z], i) => {
      const [u,v] = points[(i+1) % points.length];
      const steps = angular ? 1 : Math.ceil(Math.hypot(u-x,v-z)/3);
      for (let j=0; j<steps; j++) {
        let a = x + (u-x)*j/steps, b = z + (v-z)*j/steps;
        a += bend(b,0);
        b += bend(a,3);
        contour.push(swap ? [b*flipZ,a*flipX] : [a*flipX,b*flipZ]);
      }
    });
    let twiceArea = 0;
    const xs = [], zs = [];
    contour.forEach(([x,z], i) => {
      const [u,v] = contour[(i+1) % contour.length];
      twiceArea += x*v - z*u;
      xs.push(x);
      zs.push(z);
    });
    // Limit elongated axes to the backing grid while retaining area.
    const areaScale = 2 * targetWidth ** 2 / Math.abs(twiceArea);
    const spanX = Math.max(...xs)-Math.min(...xs);
    const spanZ = Math.max(...zs)-Math.min(...zs);
    const scaleX = Math.min((width-4)/spanX,
      Math.max(Math.sqrt(areaScale), areaScale*spanZ/(width-4)));
    const scaleZ = areaScale / scaleX;
    const midX = (Math.max(...xs)+Math.min(...xs))/2;
    const midZ = (Math.max(...zs)+Math.min(...zs))/2;
    // Shift the crescent outward so the drop stays in its broad interior.
    const offset = biome === 'ashlands' ? targetWidth*.065 : 0;
    const cx = center + (swap ? 0 : Math.min(offset, (width-spanX*scaleX)/2-2));
    const cz = center + (swap ? Math.min(offset, (width-spanZ*scaleZ)/2-2) : 0);
    const shore = contour.map(([x,z]) => [cx+(x-midX)*scaleX,cz+(z-midZ)*scaleZ]);

    // Rasterize at block centers. Store distance to open ocean so terrain,
    // movement, placement and the water mesh agree on every voxel.
    const land = new Uint8Array(width*width);
    for (let row=0; row<width; row++) {
      const z = row + .5, cuts = [];
      for (let i=0; i<shore.length; i++) {
        const [x0,z0] = shore[i], [x1,z1] = shore[(i+1)%shore.length];
        if ((z0 > z) !== (z1 > z)) cuts.push(x0+(x1-x0)*(z-z0)/(z1-z0));
      }
      cuts.sort((a,b) => a-b);
      for (let i=0; i<cuts.length; i+=2) {
        land.fill(1, row*width+Math.round(cuts[i]), row*width+Math.round(cuts[i+1]));
      }
    }
    // A very sharp cape can rasterize into diagonal-only stepping stones.
    // Keep only cells connected by a shared edge to the island center.
    const depth = new Uint8Array(land.length);
    const queue = new Int32Array(land.length);
    const offsets = [-1,1,-width,width];
    let count = 1;
    queue[0] = Math.floor(center)*(width+1);
    depth[queue[0]] = 255;
    for (let i=0; i<count; i++) {
      for (const offset of offsets) {
        const next = queue[i]+offset;
        if (land[next] && !depth[next]) {
          depth[next] = 255;
          queue[count++] = next;
        }
      }
    }
    for (let i=0; i<depth.length; i++) {
      if (depth[i]) depth[i] = Math.min(255, 1+depth[i-1], 1+depth[i-width]);
    }
    for (let i=depth.length-1; i>=0; i--) {
      if (depth[i]) depth[i] = Math.min(depth[i],1+depth[i+1],1+depth[i+width]);
    }
    return (x,z) => x < min || x > max || z < min || z > max ? 0 : depth[(z-min)*width+x-min];
  }
  return { create };
})();
if (typeof module !== 'undefined') module.exports = IslandShape;
