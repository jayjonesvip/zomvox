// All dimensions are local to the terminal. Positive v faces the airstrip,
// positive u is right as seen from the runway. Floor level is y = 0.
function createDustfieldTerminal({ hangar, elevation, sideX, sideZ, side }) {
  const fx = -sideX * side, fz = -sideZ * side;
  const worldX = (u, v) => hangar.x + fz * u + fx * v;
  const worldZ = (u, v) => hangar.z - fx * u + fz * v;
  const floor = elevation + 1;
  const navy = 57, teal = 58, gold = 59, cream = 60, tile = 61;
  const lamp = 62, rust = 63, steel = 64, black = 39, screen = 48;

  function contains(x, z, margin = 0) {
    return Math.abs(x - hangar.x) <= (fx ? 4 : 6) + margin &&
           Math.abs(z - hangar.z) <= (fx ? 6 : 4) + margin;
  }

  function stamp(set) {
    for (let u = -5; u <= 5; u++) {
      for (let v = -3; v <= 3; v++) {
        const x = worldX(u, v), z = worldZ(u, v);
        const a = Math.abs(u);
        set(x, floor - 1, z, tile);
        set(x, floor + 4, z, steel);
        if (a === 5 || Math.abs(v) === 3) {
          for (let y = 0; y < 4; y++) {
            if (v === 3 && y < 3 && a <= 1) continue;
            if (v === 3 && a < 5 && (y === 1 || y === 2)) {
              set(x, floor + y, z, createDustfieldTerminal.GLASS);
              continue;
            }
            set(x, floor + y, z, y === 0 ? rust : cream);
          }
        } else if (a <= 2 && v === -1) {
          set(x, floor, z, teal);
        } else if (a === 4 && v >= -1) {
          set(x, floor, z, createDustfieldTerminal.FURNITURE);
        }
      }
    }
  }

  function build(opaque, detail, pushBox) {
    // Centered horizontally, measured from the bottom vertically.
    function box(u, y, v, width, height, depth, material, batch = detail) {
      const w = fx ? depth : width, d = fx ? width : depth;
      pushBox(batch, worldX(u, v) + .5 - w / 2, floor + y,
        worldZ(u, v) + .5 - d / 2, w, height, d, material);
    }
    const trim = (...args) => box(...args, opaque);

    // Only draw the front of each lit stroke. Group contiguous pixels into runs.
    function lettering(text, center, top, v, size, material, batch = detail) {
      const font = {
        C:'34443', D:'65556', E:'74647', F:'74644',
        H:'55755', I:'72227', K:'55655', L:'44447', N:['10001','11001','10101','10011','10001'],
        S:'74317', T:'72222', U:'55557', ' ':'00000'
      };
      for (let row = 0; row < 5; row++) {
        const pixels = Array.from(text, c => {
          const glyph = font[c];
          return Array.isArray(glyph) ? glyph[row] : Number(glyph[row]).toString(2).padStart(3, '0');
        }).join('0');
        for (const run of pixels.matchAll(/1+/g)) {
          const left = center + (run.index - pixels.length / 2) * size;
          const right = left + run[0].length * size;
          const y = floor + top - row * size;
          for (const [u, h] of [[left,y-size],[right,y-size],[right,y],[left,y-size],[right,y],[left,y]]) {
            batch.push(worldX(u, v) + .5, h, worldZ(u, v) + .5, fx, 0, fz, .5, .5, material);
          }
        }
      }
    }

    // Stepped fascia, striped canopy and window frames.
    trim(0, 4.76, 0, 11.52, .25, 7.5, navy);
    trim(0, 4.59, 0, 11.4, .17, 7.4, gold);
    trim(0, 3.24, 3.85, 11.35, .32, 1.5, teal);
    trim(0, 3.1, 3.85, 11.35, .14, 1.5, navy);
    trim(0, 3.51, 3.65, 7.35, 1.16, .36, navy);
    lettering('DUSTFIELD', .51, 4.51, 3.85, .14, lamp, opaque);
    // Winged roundel beside the airfield name.
    for (let i = 0; i < 3; i++) trim(-2.83, 4.31 - .14 * i, 3.86, 1.18 - .24 * i, .095, .06, gold);
    trim(-2.83, 3.8, 3.88, .23, .59, .07, gold);
    for (const s of [-1, 1]) {
      trim(s * 4.92, 0, 3.54, .38, 3.1, .18, steel);
      trim(s * 1.5, 0, 3, .12, 3.09, 1.16, navy);
      trim(s * 3, .89, 3, 3.08, .14, 1.23, navy);
      trim(s * 3, 2.9, 3, 3.08, .14, 1.13, navy);
      trim(s * 3, 1, 3.44, .1, 1.9, .14, steel);
      trim(s * 3, 2.51, 3.44, 3, .08, .14, steel);
      trim(s * 3, 3.05, 4.05, 2.16, .06, .25, lamp);
      trim(s * 5.52, 3.04, 0, .1, .38, 7.06, teal);
      trim(s * 5.52, .03, 0, .1, .19, 7.06, navy);
    }
    trim(0, 3.04, -3.52, 11, .38, .1, teal);
    trim(0, .03, -3.52, 11, .19, .1, navy);

    // Ceiling light troughs and a continuous painted dado.
    box(0, 1, -2.48, 9, .18, .055, teal);
    box(0, .01, -2.48, 9, .13, .065, navy);
    for (const s of [-1, 1]) {
      box(4.47 * s, 1, 0, .07, .18, 5, teal);
      box(4.47 * s, .01, 0, .07, .13, 5, navy);
      box(2.5 * s, 3.84, 0, .76, .17, 3.9, navy);
      for (const offset of [-.17, .17]) box(2.5 * s + offset, 3.78, 0, .21, .07, 3.58, lamp);
    }
    box(0, 2.06, -2.42, 5.15, 1.22, .17, navy);
    box(0, 2.07, -2.32, 5.15, .09, .05, gold);
    lettering('CHECK IN', 0, 3.05, -2.31, .13, lamp);

    // A pair of stations on a ribbed counter with a light overhanging slab.
    box(0, .005, -1, 5.04, .15, 1.04, navy);
    box(0, .79, -1, 5.04, .08, 1.04, gold);
    box(0, .91, -1, 5.16, .1, 1.15, navy);
    box(0, 1.01, -1, 5.16, .09, 1.15, cream);
    for (let i = -9; i <= 9; i++) box(i * .26, .16, -.495, .05, .62, .03, teal + .24);
    for (const s of [-1, 1]) {
      const x = s * 1.39;
      box(x, 1.1, -1.14, .5, .05, .28, steel);
      box(x, 1.15, -1.14, .13, .28, .12, navy);
      box(x, 1.28, -1.13, .8, .48, .13, navy);
      box(x, 1.33, -1.055, .69, .37, .03, black);
      for (let i = 0; i < 3; i++) box(x - .085 + i * .03, 1.61 - i * .092, -1.036, .39 + i * .06, .04, .012, screen);
      box(x + .53 * s, 1.1, -.8, .28, .09, .32, steel);
      box(x + .53 * s, 1.19, -.8, .18, .02, .13, gold);
    }
    box(0, 1.1, -.84, .46, .05, .32, cream);
    box(.03, 1.15, -.84, .36, .015, .06, rust);

    // Three connected seats on each wall, including one replaced cushion.
    for (const s of [-1, 1]) {
      const x = 4 * s;
      box(x, .006, 0, .96, .012, 3, tile + .45);
      box(x, .3, 0, .17, .13, 2.89, navy);
      for (const v of [-1, 1]) {
        box(x, .025, v, .68, .075, .16, steel);
        box(x, .1, v, .13, .21, .13, steel);
      }
      for (const v of [-1, 0, 1]) {
        const cushion = s < 0 && v === 0 ? gold : teal;
        box(x, .42, v, .86, .1, .89, navy);
        box(x - .05 * s, .52, v, .78, .12, .84, cushion);
        box(4.33 * s, .52, v, .15, .81, .88, navy);
        box(4.23 * s, .64, v, .14, .65, .81, cushion);
        box(4.21 * s, 1.19, v, .16, .12, .77, cushion + .14);
      }
      for (const v of [-1.46, -.5, .5, 1.46]) {
        box(x, .37, v, .11, .42, .08, steel);
        box(x, .77, v, .63, .085, .09, navy);
      }

      // Left-behind cases at the window ends of the rows.
      const h = s < 0 ? .72 : .52;
      box(x, .015, 2, .91, .055, .56, navy);
      box(x, .07, 2, .88, h, .51, s < 0 ? rust : gold);
      for (const d of [-.27, .27]) box(x + d, .06, 2, .08, h + .03, .53, navy);
      for (const d of [-.1, .1]) box(x + d, h + .07, 2, .045, .1, .08, steel);
      box(x, h + .17, 2, .245, .05, .08, navy);
      box(x - .12, h - .16, 1.74, .15, .14, .02, cream);
    }

    // Two framed travel prints, built up from strips of flat color.
    for (const s of [-1, 1]) {
      const paint = (layer, v, y, w, h, color) =>
        box(s * (4.46 - layer * .014), y, v, .015, h, w, color);
      box(s * 4.485, 1.65, 0, .05, 1.68, 2.42, navy);
      paint(0, 0, 1.72, 2.28, 1.54, cream);
      paint(1, 0, 1.81, 2.1, 1.36, s < 0 ? gold : teal);
      paint(2, -.52, 2.59, .44, .44, lamp);
      paint(2, .5, 2.93, .62, .055, cream);
      paint(2, .63, 2.83, .51, .04, cream);
      if (s < 0) {
        // Sunset over stepped mesas.
        paint(3, 0, 1.81, 2.1, .38, rust);
        paint(3, .37, 2.19, .79, .2, rust);
        paint(3, .46, 2.39, .42, .33, rust);
        paint(3, -.82, 2.19, .46, .27, rust);
        paint(4, -.52, 1.81, 1.06, .25, navy);
        paint(4, -.8, 2.06, .5, .19, navy);
      } else {
        // Snow peaks above a lake.
        for (const peak of [-.43, .36]) {
          for (let i = 0; i < 5; i++) {
            const top = peak > 0 ? 4 : 3;
            if (i <= top) paint(peak > 0 ? 4 : 3, peak, 2.12 + i * .14,
              (top - i) * .25 + .22, .14, i >= top - 1 ? cream : steel);
          }
        }
        paint(5, 0, 2.03, 2.1, .09, navy);
        paint(5, -.41, 1.94, .56, .04, cream);
        paint(5, -.3, 1.86, .26, .04, cream);
      }
    }

    // Departures board and an old station clock.
    box(-3.49, 1.48, -2.41, 1.58, 1.57, .18, navy);
    box(-3.49, 2.79, -2.305, 1.4, .15, .04, gold);
    for (let i = 0; i < 6; i++) {
      const y = 2.58 - .19 * i;
      box(-4, y, -2.3, .21, .08, .04, lamp);
      box(-3.72 + (i % 3) * .05, y, -2.3, .24 + (i % 3) * .1, .08, .04, cream);
      box(-3, y, -2.3, .31, .08, .04, i === 2 ? rust : teal);
    }
    box(3.48, 1.93, -2.42, 1.08, 1.08, .2, navy);
    box(3.48, 2, -2.31, .94, .94, .05, cream);
    box(3.48, 2.44, -2.27, .055, .38, .05, navy);
    box(3.6, 2.44, -2.27, .27, .06, .05, navy);
    box(3.48, 2.42, -2.21, .1, .1, .07, rust);

    // Faded queue line and a rubber entrance mat.
    box(0, .006, .38, 4.42, .012, .085, gold);
    for (const s of [-1, 1]) box(2.17 * s, .006, .68, .085, .012, .55, gold);
    box(0, .004, 2.76, 2.82, .018, 1.44, navy);
    for (let i = 0; i < 7; i++) box(0, .022, 2.2 + i * .18, 2.58, .01, .05, steel);
    for (const [x, z] of [[-2.59, .12], [-2.2, 1.48], [1.65, .9]]) {
      box(x, .008, z, .27, .01, .36, cream);
      box(x, .018, z - .1, .2, .008, .04, rust);
    }
  }

  return { contains, stamp, build };
}
createDustfieldTerminal.FURNITURE = 65;
createDustfieldTerminal.GLASS = 66;

if (typeof module !== 'undefined') module.exports = createDustfieldTerminal;
