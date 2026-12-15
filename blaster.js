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
    uniform vec3 uFinish[5];
    uniform vec3 uEdge;
    uniform float uStudio;
    uniform mediump float uStyle;
    varying vec3 vColor;
    varying vec2 vUv;
    varying float vPanel;
    varying float vCoreZ;

    void main() {
      vec3 normal = mat3(uPose) * aNormal;
      float light = 0.62 + 0.24 * normal.y - 0.13 * normal.x + 0.05 * normal.z;
      light += uStudio * (0.23 + 0.13 * normal.z);
      vPanel = aType == 3.0 || aType == 1.0 ? 1.0 : 0.0;
      vec3 color = vec3(0.065, 0.09, 0.12);
      if (aType == 1.0) color = uFinish[0];
      if (aType == 2.0) color = uFinish[1];
      if (aType == 3.0) color = uFinish[2];
      if (aType == 4.0) color = uFinish[3];
      if (aType == 5.0) color = vec3(0.19, 0.28, 0.24);
      color *= light * (0.75 + 0.31 * uDay);
      color += vec3(0.03, 0.068, 0.09) * max(0.0, normal.y);
      // Facets stay colored even at the peak of the reload pulse.
      vCoreZ = aType == 7.0 ? aPosition.z : -100.0;
      if (aType == 6.0 || aType == 7.0) {
        float facet = aType == 7.0 ? 0.17 * (1.0 - normal.y) : 0.0;
        vec3 energy = mix(uEdge, uFinish[4], 0.62 + 0.38 * uCharge - facet);
        color = energy * (0.64 + 0.36 * uCharge) + (uFinish[4] - energy * 0.78) * uPulse;
      }
      if (aType >= 10.0) {
        float lit = step(aType - 10.0, uCharge + 0.001);
        color = mix(vec3(0.07) + 0.12 * uEdge, uFinish[4], lit);
      }
      // Keep reflected light and charge indicators neutral on the starter finish.
      vColor = uStyle < 0.0 ? vec3(dot(color, vec3(.2126,.7152,.0722))) : color;
      vUv = aUv;
      gl_Position = uProjection * uPose * vec4(aPosition, 1.0);
    }
  `, `
    precision mediump float;
    uniform float uStyle;
    uniform float uSweep;
    varying vec3 vColor;
    varying vec2 vUv;
    varying float vPanel;
    varying float vCoreZ;
    void main() {
      vec2 edge = min(vUv, 1.0 - vUv);
      float rim = 1.0 - smoothstep(0.0, 0.035, min(edge.x, edge.y));
      vec3 paint = vColor;
      if (vCoreZ > -10.0) {
        // A bright voxel stripe travels across the exposed crystal as it spins.
        float distanceToBand = abs(floor(vCoreZ) - floor(uSweep));
        paint = mix(paint, vec3(1.0), 0.64 * (1.0 - step(1.5, distanceToBand)));
      }
      if (vPanel > 0.5 && uStyle > 0.5) {
        vec2 cell = floor(vUv * vec2(9., 12.));
        float noise = fract(dot(cell, vec2(.383,.719)) + cell.x * cell.y * .121);
        if (uStyle < 1.5) paint *= 1.0 - vec3(.31,.18,.07) * step(.73,noise);
        else if (uStyle < 2.5) paint *= 1.0 - vec3(.24,.46,.48) * step(.62,noise);
        else if (uStyle < 3.5) paint *= 1.0 - .63 * step(4.,mod(cell.x+cell.y,6.));
        else if (uStyle < 4.5) paint += vec3(.11,.045,.21) * step(.76,noise);
        else if (uStyle < 5.5) paint += vec3(.22,.19,.11) * step(6.,mod(cell.x+cell.y,8.));
        else if (uStyle < 6.5) paint = mix(paint, vec3(.5,.86,.1), step(.84,noise));
        else {
          // Neon Pulse has a stepped neon waveform on the purple panels.
          float wave = 3.0 + abs(mod(cell.x * 2.0, 10.0) - 5.0);
          float band = abs(cell.y - wave);
          paint *= .78 + .22 * step(1.0, mod(cell.y, 2.0));
          if (band < 1.5) paint = mix(vec3(.91,.06,.54), vec3(1.,.52,.76), step(band,.5));
          if (cell.y == 1.0) paint = vec3(.15,.92,.86);
        }
      }
      gl_FragColor = vec4(paint + rim * 0.085, 1.0);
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

  const studio = gl.getUniformLocation(program, 'uStudio');
  const style = gl.getUniformLocation(program, 'uStyle');
  const finish = gl.getUniformLocation(program, 'uFinish[0]');
  const edge = gl.getUniformLocation(program, 'uEdge');
  const sweep = gl.getUniformLocation(program, 'uSweep');
  const rgb = hex => hex.slice(1).match(/../g).map(n => parseInt(n,16) / 255);
  const palettes = ZomVoxHunts.skins.list.map(skin => {
    const colors = new Float32Array(skin.colors.flatMap(rgb));
    // Preserve Frontier's original shell lighting and overbright orange.
    if (skin.id === 'frontier') colors.set([.19,.24,.29, .45,.54,.60, .96,.97,.89, 1.18,.43,.05]);
    return { colors, edge: new Float32Array(rgb(skin.edge)) };
  });
  // Material patterns are independent of the order of tiles in the collection.
  const patterns = { graphite: -1, frontier: 0, arctic: 1, rust: 2, toxic: 3, obsidian: 4, gold: 5, infected: 6, pulse: 7 };
  function setFinish(skin) {
    const index = ZomVoxHunts.skins.list.indexOf(skin);
    gl.useProgram(program);
    gl.uniform1f(style, patterns[skin.id]);
    gl.uniform3fv(finish, palettes[index].colors);
    gl.uniform3fv(edge, palettes[index].edge);
  }

  const black = 0, graphite = 1, silver = 2, ceramic = 3, orange = 4, fabric = 5, plasma = 6, crystalFace = 7;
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
  // The inspection model omits the player's glove, cuff and sleeve.
  const display = shell.slice();
  pushBox(display, -6, -24, 0, 12, 17, 14, graphite);
  pushBox(display, -6.5, -25, -1, 13, 3, 16, orange);
  pushBox(display, -7, -27, -1, 14, 2, 16, black);
  for (const side of [-1,1]) {
    for (let i = 0; i < 3; i++) pushBox(display, side * 6 - .3, -20 + i * 4, 2, .6, 2, 10, black);
  }
  let displayMesh;

  // Glove, cuff and sleeve below the shell.
  pushBox(shell, -8, -22, -5, 17, 14, 21, black);
  pushBox(shell, -10, -19, -3, 5, 10, 17, graphite);
  pushBox(shell, -11, -13, -6, 6, 6, 14, fabric);
  pushBox(shell, -9, -24, 10, 20, 12, 11, graphite);
  pushBox(shell, -10, -25, 19, 22, 13, 4, orange);
  pushBox(shell, -10, -27, 23, 23, 15, 22, fabric);

  // A floating crystal and two striped collars rotate as one during the pulse.
  pushBox(core, -6, -4, -9, 12, 8, 18, crystalFace);
  pushBox(core, -4, -6, -9, 8, 12, 18, crystalFace);
  for (const z of [-10, 6]) {
    pushBox(core, -7, -6, z, 14, 12, 4, black);
    pushBox(core, -6, -7, z, 12, 14, 4, graphite);
    pushBox(core, -6.5, -6.5, z + 1, 13, 13, 1.5, orange);
  }
  // A stepped luminous socket keeps the energy visible end-on in portrait.
  pushBox(core, -5, -5, 10, 10, 10, .4, black);
  pushBox(core, -4, -2, 10.4, 8, 4, .3, plasma);
  pushBox(core, -2, -4, 10.4, 4, 2, .3, plasma);
  pushBox(core, -2, 2, 10.4, 4, 2, .3, plasma);
  pushBox(core, -2.5, -2.5, 10.7, 5, 5, .3, graphite);
  pushBox(core, -1.5, -1.5, 11, 3, 3, .3, plasma);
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
    const tilt = reloadTilt(p);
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

    // Project the same animated point for the screen-space burst.
    const depth = 56 * model[10] - model[14];
    tip.x = innerWidth * (.5 + .5 * proj[0] * (model[12] - 56 * model[8]) / depth);
    tip.y = innerHeight * (.5 * (1 + proj[9]) - .5 * proj[5] * (model[13] - 56 * model[9]) / depth);

    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniformMatrix4fv(projection, false, proj);
    gl.uniform1f(studio, 0);
    gl.uniform1f(daylight, day);
    drawModel(housingMesh, model, p, kick, player.mag / player.magSize, player.reloadTotal / player.magSize);
  }

  function reloadTilt(p) {
    return ease(0, .28, p) - ease(.72, 1, p);
  }

  // Both views animate the same crystal and meter. Only the hunt reads player state.
  function drawModel(mesh, model, p, kick, initialCharge, refill) {
    const lift = ease(.16, .42, p) - ease(.58, .79, p);
    const spin = Math.PI * 2 * ease(.22, .75, p);
    const flash = Math.sin(Math.PI * ease(.34, .74, p));
    const crystal = transform(-lift * 9, 7 + lift * 14, -13, 0, 0, spin);
    gl.uniform1f(sweep, -12 + 24 * ease(.32, .74, p));
    gl.uniform1f(pulse, flash * .8 + kick * .75);
    gl.uniform1f(charge, initialCharge + refill * ease(.33, .75, p));
    draw(mesh, model);
    draw(energyMesh, mat4Mul(model, crystal));
  }

  function preview(yaw, pitch, progress = null) {
    const p = progress ?? 0;
    const tilt = reloadTilt(p);
    displayMesh ??= makeMesh(display);
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    // Fit the entire turn, not just the initial side view. Keep the focal
    // length stable as the model spins and give steep user tilts extra room.
    const height = 22 * Math.cos(pitch) + 42 * Math.abs(Math.sin(pitch));
    // Ease back as the crystal rises, preserving the user's viewing angle.
    const distance = Math.max(204, height * 6.45, 279 / aspect) + tilt * 52;
    const proj = mat4Perspective(.354, aspect, 1, 500);
    const camera = transform(0, 2 - 4 * tilt, -distance, pitch, 0, -.04);
    const turn = mat4Mul(transform(0, 0, 0, 0, yaw, -.35 * tilt), transform(0, 6, 17, 0, 0, 0));
    const model = mat4Mul(camera, turn);
    gl.clearColor(.033, .088, .096, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.useProgram(program);
    gl.uniformMatrix4fv(projection, false, proj);
    gl.uniform1f(studio, 1);
    gl.uniform1f(daylight, 1);
    drawModel(displayMesh, model, p, 0, progress === null ? 1 : 0, 1);
  }

  return { render, tip, preview, setFinish };
};
