'use strict';
/* First-person artwork. All shapes are built once, in local model coordinates. */
window.createVoxelBlaster = function createVoxelBlaster(gl, { createProgram, pushBox, makeMesh, bindVoxelMesh, mat4Perspective, mat4Mul }) {
  const program = createProgram(`
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUv;
    attribute float aType;
    uniform mat4 uPose;
    uniform mat4 uProjection;
    uniform float uDay;
    uniform float uPulse;
    uniform float uCharge;
    varying vec3 vColor;
    varying vec2 vUv;

    void main() {
      vec3 normal = mat3(uPose) * aNormal;
      float light = 0.62 + 0.24 * normal.y - 0.13 * normal.x + 0.05 * normal.z;
      vec3 color = vec3(0.065, 0.09, 0.12);
      if (aType == 1.0) color = vec3(0.19, 0.24, 0.29);
      if (aType == 2.0) color = vec3(0.45, 0.54, 0.60);
      if (aType == 3.0) color = vec3(0.96, 0.97, 0.89);
      if (aType == 4.0) color = vec3(1.18, 0.43, 0.05);
      if (aType == 5.0) color = vec3(0.19, 0.28, 0.24);
      color *= light * (0.75 + 0.31 * uDay);
      color += vec3(0.03, 0.068, 0.09) * max(0.0, normal.y);
      if (aType == 6.0) color = vec3(0.12, 0.98, 0.89) * (0.6 + 0.4 * uCharge + uPulse);
      if (aType >= 10.0) {
        float lit = step(aType - 10.0, uCharge + 0.001);
        color = mix(vec3(0.08, 0.17, 0.19), vec3(0.33, 1.0, 0.87), lit);
      }
      vColor = color;
      vUv = aUv;
      gl_Position = uProjection * uPose * vec4(aPosition, 1.0);
    }
  `, `
    precision mediump float;
    varying vec3 vColor;
    varying vec2 vUv;
    void main() {
      vec2 edge = min(vUv, 1.0 - vUv);
      float rim = 1.0 - smoothstep(0.0, 0.035, min(edge.x, edge.y));
      gl_FragColor = vec4(vColor + rim * 0.085, 1.0);
    }
  `);
  const attributes = {
    pos: gl.getAttribLocation(program, 'aPosition'),
    normal: gl.getAttribLocation(program, 'aNormal'),
    uv: gl.getAttribLocation(program, 'aUv'),
    type: gl.getAttribLocation(program, 'aType')
  };
  const pose = gl.getUniformLocation(program, 'uPose');
  const projection = gl.getUniformLocation(program, 'uProjection');
  const daylight = gl.getUniformLocation(program, 'uDay');
  const pulse = gl.getUniformLocation(program, 'uPulse');
  const charge = gl.getUniformLocation(program, 'uCharge');

  const black = 0, graphite = 1, silver = 2, ceramic = 3, orange = 4, fabric = 5, plasma = 6;
  const shell = [];
  const core = [];
  // Stepped ceramic shell, luminous seams and a recessed energy display.
  pushBox(shell, -7.9, -7.9, -50, 15.8, 14.8, 67, black);
  pushBox(shell, -6, -6, -56, 12, 12, 7, graphite);
  pushBox(shell, -7, -7, -53, 14, 14, 2, plasma);
  pushBox(shell, -9, -8, -49, 18, 17, 6, orange);
  pushBox(shell, -8, -6, -42, 16, 15, 17, ceramic);
  pushBox(shell, -7, 9, -42, 14, 1, 16, silver);
  pushBox(shell, -4, 10, -40, 8, 1, 12, graphite);
  for (let i = 0; i < 3; i++) pushBox(shell, -3, 11, -39 + i * 4, 6, .5, 2, black);
  pushBox(shell, -9, -7, -24, 18, 12, 21, graphite);
  pushBox(shell, -8, -7, -2, 16, 16, 18.9, ceramic);
  pushBox(shell, -7, 9, -1, 14, 1, 16, silver);
  pushBox(shell, -9, -8, 13, 18, 17.1, 4, orange);
  pushBox(shell, -8, -7, 17, 16, 14, 3, graphite);
  pushBox(shell, -7, -5, 20, 14, 10, 1, black);
  for (const x of [-6, 5]) {
    pushBox(shell, x, 4, 21, 1, 1, .4, silver);
    pushBox(shell, x, -5, 21, 1, 1, .4, silver);
  }
  pushBox(shell, -3, -4, 21, 6, 1, .4, graphite);
  pushBox(shell, -4, 10, 4, 8, 1.2, 7, black);
  pushBox(shell, -2, 11.2, 5, 4, .5, 4, plasma);
  for (let i = 0; i < 6; i++) {
    pushBox(shell, -5.7 + i * 1.95, -.4, 21, 1.45, 3.5, .3, 10 + (i + 1) / 6);
  }
  for (const side of [-1, 1]) {
    const edge = side === 1 ? 8 : -10;
    pushBox(shell, edge, -6, -42, 2, 12, 17, graphite);
    pushBox(shell, edge, -6, -2, 2, 13, 14, ceramic);
    pushBox(shell, edge, -5, -23, 2, 4, 20, orange);
    pushBox(shell, side * 10 - .4, 1, -39, .8, 2, 11, plasma);
    pushBox(shell, side * 10 - .4, -2, 1, .8, 4, 8, graphite);
    for (let i = 0; i < 3; i++) {
      pushBox(shell, side * 10 - .5, -1.4, 2 + i * 2.3, 1, 2.8, 1, orange);
    }
    pushBox(shell, side * 6 - 1, 10, 8, 2, 3, 6, black);
    pushBox(shell, side * 6 - .65, 11, 14, 1.3, 1.3, .25, plasma);
  }
  // Glove, cuff and sleeve below the shell.
  pushBox(shell, -8, -22, -5, 17, 14, 21, black);
  pushBox(shell, -10, -19, -3, 5, 10, 17, graphite);
  pushBox(shell, -11, -13, -6, 6, 6, 14, fabric);
  pushBox(shell, -9, -24, 10, 20, 12, 11, graphite);
  pushBox(shell, -10, -25, 19, 22, 13, 4, orange);
  pushBox(shell, -10, -27, 23, 23, 15, 22, fabric);

  // A floating crystal and two striped collars rotate as one during the pulse.
  pushBox(core, -6, -4, -9, 12, 8, 18, plasma);
  pushBox(core, -4, -6, -9, 8, 12, 18, plasma);
  for (const z of [-10, 6]) {
    pushBox(core, -7, -6, z, 14, 12, 4, black);
    pushBox(core, -6, -7, z, 12, 14, 4, graphite);
    pushBox(core, -6.5, -6.5, z + 1, 13, 13, 1.5, orange);
  }
  pushBox(core, -7, -7, -1, 14, 14, 2, silver);
  const housingMesh = makeMesh(shell);
  const energyMesh = makeMesh(core);

  function transform(x, y, z, pitch, yaw, roll) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    return new Float32Array([
      cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr, 0,
      -cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr, 0,
      sy * cp, -sp, cy * cp, 0,
      x, y, z, 1
    ]);
  }

  function draw(mesh, matrix) {
    gl.uniformMatrix4fv(pose, false, matrix);
    bindVoxelMesh(mesh, attributes);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  function ease(start, end, t) {
    const k = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return k * k * (3 - 2 * k);
  }

  const tip = { x: 0, y: 0 };
  function render(player, time, day, mobile) {
    const p = player.reloading ? player.reloadTimer / player.reloadDuration : 0;
    const tilt = ease(0, .28, p) - ease(.72, 1, p);
    const lift = ease(.16, .42, p) - ease(.58, .79, p);
    const spin = Math.PI * 2 * ease(.22, .75, p);
    const flash = Math.sin(Math.PI * ease(.34, .74, p));
    const kick = Math.max(0, 1 - player.shotAge / .19) ** 2;
    const walk = Math.min(1, Math.hypot(player.vel[0], player.vel[2]) / 5);
    const sway = Math.sin(time * 10) * walk;
    const bob = Math.cos(time * 20) * walk + Math.sin(time * 2.2) * .48;
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    const proj = mat4Perspective(1.01, aspect, 1, 200);
    // Fit the view model to the shorter side and anchor it to the bottom edge.
    const framing = Math.min(1, aspect);
    proj[0] *= framing;
    proj[5] *= framing;
    proj[9] = 1 - framing;
    const x = Math.min(36, aspect * 20) - (1 - framing) * 10 - tilt * 9 + sway * 1.15;
    const y = (mobile ? -30 : -28) + bob * .82 + kick * 2 + tilt * 3;
    const model = transform(x, y, -81 + kick * 6,
      .065 + kick * .14, .115 + tilt * .53, -.04 - tilt * .35 + sway * .025);
    const crystal = transform(-lift * 9, 7 + lift * 14, -13, 0, 0, spin);

    // Project the same animated point for the screen-space burst.
    const depth = 56 * model[10] - model[14];
    tip.x = innerWidth * (.5 + .5 * proj[0] * (model[12] - 56 * model[8]) / depth);
    tip.y = innerHeight * (.5 * (1 + proj[9]) - .5 * proj[5] * (model[13] - 56 * model[9]) / depth);

    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniformMatrix4fv(projection, false, proj);
    gl.uniform1f(daylight, day);
    gl.uniform1f(pulse, flash * .8 + kick * .75);
    gl.uniform1f(charge, (player.mag + player.reloadTotal * ease(.33, .75, p)) / player.magSize);
    draw(housingMesh, model);
    draw(energyMesh, mat4Mul(model, crystal));
  }

  return { render, tip };
};
