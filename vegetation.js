// Render-only models. Offsets are measured from the center of the planted
// cell at ground level. Never consume the gameplay random stream here.
function buildIslandPlant(plant, biome, hash, opaque, detail, pushBox) {
  const { x, h, z, height } = plant;
  const bark = 67, char = 68, fern = 69, leaf = 70, lime = 71, moss = 72;
  const fir = 73, sage = 74, cactus = 75, pear = 76, coral = 77, cream = 78, amber = 79;
  const birch = 80, russet = 81, copper = 82, gold = 83;
  const snow = 31, ember = 56;
  const roll = n => hash(x * 3.71 + n * 12.8, z * 7.1 - n * 2.93);
  const sign = roll(1) < .5 ? -1 : 1;

  function box(dx, y, dz, w, size, d, material, batch = opaque) {
    pushBox(batch, x + .5 + dx - w / 2, h + 1 + y, z + .5 + dz - d / 2, w, size, d, material);
  }
  // A quarter-turn lets one stepped profile describe all four sides.
  function radial(side, offset, y, w, size, d, material, batch) {
    const r = side < 2 ? offset : -offset;
    if (side % 2) box(0, y, r, d, size, w, material, batch);
    else box(r, y, 0, w, size, d, material, batch);
  }

  if (biome === 'dunes' || biome === 'dustfield') {
    const skin = roll(2) < (biome === 'dustfield' ? .72 : .26) ? pear : cactus;
    const bloom = biome === 'dustfield' ? amber : coral;
    function tip(dx, y, dz, width, seed) {
      box(dx, y - .17, dz, width * .74, .17, width * .74, skin);
      if (roll(seed) < .57) return;
      const px = dx + width * .17 * sign;
      box(px, y, dz, .22, .17, .22, bloom);
      box(px, y + .09, dz, .4, .1, .13, bloom, detail);
      box(px, y + .09, dz, .13, .1, .4, bloom, detail);
      box(px, y + .17, dz, .12, .1, .12, cream, detail);
    }
    // Overlapping fluted ribs leave stepped corners and a tapered crown.
    box(0, 0, 0, .92, height - .17, .67, skin + .08);
    box(0, .01, 0, .66, height - .19, .93, skin);
    box(0, 0, 0, .95, .27, .95, skin + .29, detail);
    tip(0, height, 0, .88, 3);
    function arm(side, y, seed) {
      const reach = 1.09 + roll(seed) * .1;
      const top = y + 1.73 + roll(seed + 1) * .27;
      radial(side, .79, y + .03, .97, .54, .59, skin + .11);
      radial(side, reach, y + .16, .64, top - y - .33, .64, skin);
      const offset = side < 2 ? reach : -reach;
      tip(side % 2 ? 0 : offset, top, side % 2 ? offset : 0, .64, seed + 2);
    }
    arm(plant.armA > 0 ? 0 : 2, plant.yA, 5);
    if (plant.armB) arm(plant.armB > 0 ? 1 : 3, plant.yB, 8);
    return;
  }

  if (biome === 'rocky') {
    // Low, wind-pruned junipers confined to the tops of existing outcrops.
    const lean = .29 + roll(2) * .2;
    box(0, 0, 0, .37, .61, .34, bark + .2);
    box(lean * .55, .42, 0, lean + .27, .2, .24, bark);
    box(lean, .54, 0, .22, .64, .21, bark);
    box(lean + .2, 1, 0, 1.38, .39, .92, sage);
    box(lean + .35, 1.36, .07, .77, .21, .68, sage + .09);
    box(-.28, .57, -.22, .9, .32, .69, fir);
    box(lean, .93, .42, .79, .28, .48, fir, detail);
    return;
  }

  const burnt = biome === 'ashlands', swamp = biome === 'swamp';
  const pale = biome === 'forest' && roll(59) < .18;
  const wood = burnt ? char : pale ? birch : bark + (swamp ? .28 : roll(3) * .17);
  const trunk = biome === 'tundra' ? height - 1.16 : height;
  box(0, 0, 0, .96, trunk * .59, .96, wood);
  box(0, trunk * .59, 0, .76, trunk * .41, .76, wood);
  if (swamp) {
    // Moss collects on the wet side of the trunk.
    radial(sign > 0 ? 0 : 2, .48, 0, .065, 1.32 + roll(31), .39, moss + .32, detail);
  }
  for (let i = 0; i < 4; i++) {
    const rise = .42 + roll(10 + i) * (swamp ? 1.01 : .51);
    radial(i, .45, 0, .34, rise, .27, wood + .09, detail);
    radial(i, .64, 0, .36, rise * .32, .25, wood + .17, detail);
  }

  if (biome === 'tundra') {
    // Layered boughs. Thin ledges of snow follow their edges, with occasional
    // drooping tips below the snow line.
    const width = 4.51 + roll(2) * .83;
    const step = (height - 3.7) / 4;
    for (let tier = 0; tier < 4; tier++) {
      const span = width * (1 - tier * .228);
      const y = 3 + tier * step;
      const depth = span * (.51 + roll(20 + tier) * .16);
      const needles = fir + (3 - tier) * .034;
      box(0, y, 0, span, step * .61, depth, needles);
      box(0, y + .09, 0, depth, step * .56, span, needles);
      box(0, y + step * .61, 0, span * .97, .19, depth * .98, snow);
      box(0, y + .09 + step * .56, 0, depth * .98, .24, span * .97, snow);
      if (tier < 3) {
        box(0, y + step * .64, 0, span * .54, step * .48, span * .54, needles);
        for (let i = 0; i < 4; i++) {
          radial(i, span * .4, y - roll(30 + tier * 4 + i) * .36, .44, .5, .57, fir + .16, detail);
        }
      }
    }
    box(0, height - 1.82, 0, .94, 1.4, .94, fir);
    box(0, height - .88, 0, .98, .51, .98, snow);
    box(0, height - .37, 0, .54, .37, .54, snow);
    return;
  }

  if (plant.armX) {
    // Broken trunks follow the two original forks. Ashlands expose embers in
    // the breaks, while the swamp snags have green moss and shelf fungi.
    const fork = (side, top, seed) => {
      const y = top - 1.72 - roll(seed) * .56;
      const reach = 1.23 + roll(seed + 1) * .51;
      const end = top + roll(seed + 2) * .36;
      radial(side, .66, y, .89, .48, .51, wood);
      radial(side, .95, y + .41, .43, .71, .42, wood + .05);
      radial(side, (reach + .89) / 2, y + .88, reach - .59, .34, .36, wood);
      radial(side, reach, y + 1.19, .29, end - y - 1.19, .3, wood);
      radial(side, reach + .2, end - .25, .53, .18, .19, wood, detail);
      radial(side, reach + .42, end - .12, .16, .22 + roll(seed + 3) * .59, .17, wood, detail);
      if (roll(seed + 4) > .45) radial(side, reach, end, .26, .06, .27, burnt ? ember : moss, detail);
    };
    const side = plant.armX > 0 ? 0 : 2;
    fork(side, plant.armY, 21);
    fork(plant.armZ > 0 ? 1 : 3, plant.armY + 1, 26);
    // Snap the third limb at a different point on each tree.
    const broken = 2.91 + roll(30) * 1.83;
    const reach = .83 + roll(31) * .71;
    radial((side + 2) % 4, reach / 2, broken, reach, .36, .39, wood);
    radial((side + 2) % 4, reach - .12, broken + .3, .25, .59, .26, wood, detail);
    box(.14 * sign, height, 0, .42, .27 + roll(34), .56, wood);
    box(-.26 * sign, height, .12, .17, .18 + roll(35) * .37, .3, wood, detail);
    box(-.08 * sign, height, -.31, .39, .04, .1, burnt ? ember : moss, detail);
  } else {
    // Lobed crowns with independently sized shoulders and a brighter cap.
    const base = height - 1.66;
    const autumn = !swamp && !pale && roll(60) < .15;
    const shade = swamp ? fir : autumn ? russet : fern;
    const mid = autumn ? copper : (swamp || roll(2) < .26) ? fern : leaf;
    const high = swamp ? moss : autumn ? gold : mid === fern ? leaf : lime;
    const rise = swamp ? .72 : 1 + roll(6) * .7;
    box(0, base, 0, 3.19, 2.24, 3.23, shade);
    box(0, base + 1.53, 0, 3.51, rise, 3.41, mid);
    box(.32 * sign, base + 1.48 + rise, .14, 2.32, .71, 2.49, high);
    for (let i = 0; i < 4; i++) {
      const y = base - .53 + roll(22 + i) * .82;
      const spread = (pale ? 1.49 : 1.82) + roll(30 + i) * .51;
      const size = 1.27 + roll(35 + i) * .61;
      radial(i, .85, y - .6, 1.18, .38, .41, wood);
      radial(i, 1.31, y - .43, .46, .88, .47, wood);
      radial(i, spread, y, 1.53, size, 2.12, shade + .05);
      radial(i, spread - .2, y + size, 1.69, rise * .56, 1.85, mid);
      radial(i, spread + .79, y + size * .41, .58, .71, 1.04, mid, detail);

      const dx = i < 2 ? 1 : -1, dz = i % 2 ? 1 : -1;
      const corner = base + roll(41 + i) * .95;
      box(dx * 1.53, corner, dz * 1.58, 1.21, 1.17, 1.32, mid + .09);
      box(dx * 1.43, corner + 1.16, dz * 1.51, .9, .58, .97, high, detail);
      if (swamp) {
        const length = .87 + roll(52 + i) * 1.46;
        box(dx * 2.02, corner - length, dz * 1.68, .14, length + .18, .19, moss);
        box(dx * 1.83, corner - length * .68, dz * 1.85, .22, length * .8, .16, fern, detail);
        box(dx * 1.96, corner - length + .27, dz * 1.54, .26, .36, .31, moss, detail);
        if (roll(62 + i) > .32) {
          const tail = .65 + roll(68 + i) * 1.18;
          radial(i, spread + .41, y - tail, .17, tail + .14, .17, fern, detail);
        }
      }
    }
  }
  if (swamp || (!burnt && roll(19) < .41)) {
    const side = Math.floor(roll(20) * 4);
    for (let i = 0; i < 3; i++) {
      const y = .84 + i * .32;
      const span = .25 + roll(71 + i) * .31;
      radial(side, .53, y, .31, .11, span, cream, detail);
      radial(side, .54, y + .11, .33, .065, span + .04, amber, detail);
    }
  }
}

if (typeof module !== 'undefined') module.exports = buildIslandPlant;
