// Decorative geometry shares the terrain buffers. Distances and heights use
// the same world units as the underlying walkable voxel grid.
const IslandTerrain = (() => {
  function buildTower(plan, opaque, detail, pushBox) {
    const x = plan.tower.x + .5, z = plan.tower.z + .5, y = plan.elevation + 1;
    const navy = 57, teal = 58, gold = 59, cream = 60, silver = 61, lamp = 62;
    const red = 63, steel = 64, beacon = 24, glass = 91;
    const fx = -plan.sideX * plan.side, fz = -plan.sideZ * plan.side;
    // The service entrance always faces the runway.
    function box(u, base, v, width, height, depth, material, batch = opaque) {
      const w = fx ? depth : width, d = fx ? width : depth;
      pushBox(batch, x + fz * u + fx * v - w / 2, y + base,
        z - fx * u + fz * v - d / 2, w, height, d, material);
    }
    // A band is eight trapezoids. Vary the two radii to flare the cab
    // or to close the underside and roof. The glass leans outwards.
    const half = Math.tan(Math.PI / 8);
    function band(bottom, top, r0, r1, material, segments = 1, frame = 0) {
      const slope = (r0 - r1) / (top - bottom);
      const length = Math.hypot(1, slope);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const c = Math.cos(a), s = Math.sin(a);
        for (let j = 0; j < segments; j++) {
          const left = half * (2 * j / segments - 1) + frame;
          const right = half * (2 * (j + 1) / segments - 1) - frame;
          for (const index of [0, 1, 2, 0, 2, 3]) {
            const upper = index >= 2, end = index === 1 || index === 2;
            const r = upper ? r1 : r0;
            const t = r * (end ? right : left);
            opaque.push(x + r * c - t * s, y + (upper ? top : bottom), z + r * s + t * c,
              c / length, slope / length, s / length, +end, +upper, material);
          }
        }
      }
    }

    // Concrete shaft with service door, access lights and recessed stair windows.
    box(0, 0, 0, 3, 6, 3, cream);
    box(0, 0, 0, 3.18, .48, 3.18, steel);
    box(0, .48, 0, 3.08, .16, 3.08, gold);
    for (const side of [-1, 1]) {
      box(side * 1.38, .48, 0, .26, 5.45, 3.12, silver);
      box(side * 1.51, .64, 0, .08, 5.22, .96, teal);
      for (let j = 0; j < 3; j++) {
        box(side * 1.56, 1.48 + j * 1.47, 0, .08, .62, .61, navy);
        box(side * 1.61, 1.57 + j * 1.47, 0, .03, .43, .41, glass);
      }
    }
    box(0, 0, 1.57, 1.72, 2.49, .18, navy);
    box(0, 0, 1.68, 1.4, 2.31, .09, teal);
    box(0, 1.46, 1.74, 1.12, .55, .05, navy);
    box(0, 0, 1.77, .05, 2.31, .04, steel);
    box(0, 2.49, 1.71, 2.06, .15, .58, steel);
    box(0, 2.42, 1.87, 1.1, .07, .12, lamp);
    // Runway-facing ATC placard.
    box(0, 3.21, 1.52, 2.22, 1.23, .1, navy);
    box(0, 3.21, 1.58, 2.22, .09, .035, gold);
    const lettering = ['01001110011', '10100100100', '11100100100', '10100100100', '10100100011'];
    lettering.forEach((line, row) => {
      for (const run of line.matchAll(/1+/g)) {
        const u = (run.index + run[0].length / 2 - 5.5) * .164;
        box(u, 4.13 - .164 * row, 1.59, run[0].length * .164, .164, .04, lamp);
      }
    });
    box(0, 5.12, 0, 3.12, .32, 3.12, teal);
    box(0, 5.44, 0, 3.14, .18, 3.14, gold);

    // Flared support, projecting balcony and safety railing.
    band(5.6, 6.58, 1.58, 2.75, steel);
    band(6.45, 6.6, 2.52, 3.17, navy);
    band(6.6, 6.79, 3.17, 3.17, gold);
    band(6.79, 6.83, 3.17, 2.12, steel);
    for (const h of [7.11, 7.46]) band(h, h + .061, 3.1, 3.1, navy);
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 3.1 / Math.cos(Math.PI / 8) : 3.1;
      const a = Math.PI * i / 8;
      box(r * Math.cos(a), 6.78, r * Math.sin(a), .077, .76, .077, navy);
    }
    band(6.8, 7.4, 2.28, 2.28, cream);
    band(7.4, 7.62, 2.32, 2.32, teal);
    band(7.62, 9.66, 2.32, 2.82, navy);
    band(7.74, 9.55, 2.368, 2.812, glass, 2, .022);
    band(9.66, 9.73, 2.81, 3.08, navy);
    band(9.73, 9.92, 3.08, 3.08, gold);
    band(9.92, 10.2, 3.08, 3.08, cream);
    band(10.2, 10.32, 3.08, 2.84, navy);
    band(10.32, 10.33, 2.84, 0, steel);

    // Navigation lights, roof equipment, radio whips and striped aerial.
    for (const s of [-1, 1]) {
      box(2.7 * s, 10.32, 0, .21, .2, .21, beacon);
      box(1.66 * s, 10.32, -.62, .32, .55, .32, navy);
      box(1.66 * s, 10.87, -.62, .07, s > 0 ? 1.61 : 1.05, .07, silver);
      box(s * .65, 10.32, 1.2, .91, .51, .66, silver);
      for (let j = 0; j < 3; j++) box(s * .65, 10.42 + j * .12, 1.54, .69, .045, .04, navy, detail);
    }
    box(0, 10.32, 0, 1.25, .51, 1.15, navy);
    box(0, 10.83, 0, .48, .37, .48, steel);
    for (let i = 0; i < 5; i++) box(0, 11.2 + .5 * i, 0, .21, .5, .21, i % 2 ? cream : red);
    box(0, 12.02, 0, 1.86, .1, .1, steel);
    box(0, 13.7, 0, .34, .29, .34, beacon);
  }

  // Visual materials only. World queries continue to see the original rock.
  const stone = { forest: 84, dunes: 85, rocky: 86, swamp: 87, ashlands: 88, tundra: 89, dustfield: 90 };
  const cap = { forest: 72, dunes: 92, rocky: 93, swamp: 69, ashlands: 54, tundra: 31, dustfield: 94 };

  function rubble(arr, cx, y, cz, biome, size, shade, roll, pushBox) {
    const rock = stone[biome];
    const h = size * (.085 + roll * .15);
    const w = size * (.44 + roll * .14);
    const d = size * (.39 - roll * .12);
    pushBox(arr, cx - w * .5, y, cz - d * .5, w, h, d, rock + shade);
    pushBox(arr, cx - w * .39, y + h, cz - d * .32, w * .67, h * .4, d * .69,
      (roll < .55 ? cap[biome] : rock) + shade);
    pushBox(arr, cx + w * .36, y, cz + d * .31, w * .42, h * .56, d * .53, rock + .12 + shade);
    if (biome === 'ashlands' && roll < .36) {
      pushBox(arr, cx - w * .3, y + h * 1.4, cz - .03, w * .39, .022, .054, 56);
    } else if (roll > .73) {
      pushBox(arr, cx - w * .67, y, cz - d * .76, w * .26, h * .36, d * .39, rock + shade);
    }
  }

  // Broad low stones stay below walking height. Keep their footprint
  // inside the supporting tile even at cliff edges.
  function slab(arr, x, y, z, biome, roll, shade, pushBox) {
    const rock = stone[biome], tint = shade * .69;
    const h = .15 + .14 * roll;
    const d = .39 + .24 * roll;
    pushBox(arr, x + .07, y, z + .21, .81, h, d, rock + tint + .08);
    pushBox(arr, x + .18, y + h, z + .26, .55, .075, d * .76, rock + tint);
    pushBox(arr, x + .13, y, z + .09, .39, h * .63, .19, rock + tint);
    pushBox(arr, x + .74, y, z + .12, .21, h * .46, .26, rock + tint);
    if (roll > .47) {
      pushBox(arr, x + .18, y + h + .075, z + .26, .4, .033, d * .64, cap[biome] + tint);
    }
  }

  // Broken shelves hug the exposed vertical faces of the voxel cliff.
  function ledge(arr, x, y, z, normal, biome, hash, pushBox) {
    const [nx, , nz] = normal;
    const roll = hash(x * 7.3 + nx + y, z * 5.1 + nz - y);
    if (roll > .105) return;
    const span = .33 + hash(x - y, z + nx) * .59;
    const depth = .06 + roll * .63;
    const at = .15 + hash(x + z, y + nz) * .54;
    const w = nx ? depth : span, d = nx ? span : depth;
    const bx = x + .5 + nx * (.495 + depth * .5) - w / 2;
    const bz = z + .5 + nz * (.495 + depth * .5) - d / 2;
    pushBox(arr, bx, y + at, bz, w, .15, d, stone[biome] + .16);
    if (roll < .043) pushBox(arr, bx, y + at + .15, bz, w * .95, .05, d * .95, cap[biome]);
  }

  return { buildTower, stone, rubble, slab, ledge };
})();

if (typeof module !== 'undefined') module.exports = IslandTerrain;
