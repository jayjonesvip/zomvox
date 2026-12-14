const test = require('node:test');
const assert = require('node:assert/strict');
const createTerminal = require('../terminal.js');

for (const [fx, fz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  test('Dustfield terminal facing ' + [fx, fz] + ' has a clear entrance and loop around the desk', () => {
    const hangar = { x: -16, z: 15 };
    const plan = { hangar, elevation: 13, sideX: -fx, sideZ: -fz, side: 1 };
    const terminal = createTerminal(plan);
    const cells = new Map();
    const key = (u, y, v) => [u, y, v].join(',');
    terminal.stamp((x, y, z, type) => {
      assert.ok(terminal.contains(x, z));
      const dx = x - hangar.x, dz = z - hangar.z;
      const id = key(dx * fz - dz * fx, y - 14, dx * fx + dz * fz);
      assert.ok(!cells.has(id));
      cells.set(id, type);
    });
    const cell = (u, y, v) => cells.get(key(u, y, v));
    for (let u = -5; u <= 5; u++) {
      for (let v = -3; v <= 3; v++) {
        assert.ok(cell(u, -1, v) && cell(u, 4, v));
        if ((v === 3 && Math.abs(u) <= 1) ||
            (Math.abs(u) <= 3 && Math.abs(v) <= 2 && (v !== -1 || Math.abs(u) === 3))) {
          for (let y = 0; y < 3; y++) assert.equal(cell(u, y, v), undefined);
        }
      }
    }
    for (let u = -2; u <= 2; u++) assert.ok(cell(u, 0, -1));
    for (const side of [-1, 1]) {
      for (let v = -1; v <= 2; v++) assert.equal(cell(side * 4, 0, v), createTerminal.FURNITURE);
      for (let u = 2; u <= 4; u++) assert.equal(cell(side * u, 1, 3), createTerminal.GLASS);
    }

    // A seat pad must sit over each of the six corresponding collision cells.
    const pads = [];
    const opaque = [], detail = [];
    terminal.build(opaque, detail, (batch, x, y, z, w, h, d) => {
      if (Math.abs(y - 14.52) < .001 && h === .12) {
        const dx = x + w / 2 - hangar.x - .5, dz = z + d / 2 - hangar.z - .5;
        pads.push(key(Math.round(dx * fz - dz * fx), 0, Math.round(dx * fx + dz * fz)));
      }
    });
    assert.deepEqual(pads.sort(), [-4, 4].flatMap(u => [-1, 0, 1].map(v => key(u, 0, v))).sort());
    for (const lettering of [opaque, detail]) {
      assert.ok(lettering.length > 0 && lettering.length % 54 === 0);
      assert.ok(lettering.every(Number.isFinite));
    }
  });
}
