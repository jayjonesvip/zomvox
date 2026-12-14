// Lightweight 3D precipitation. All motion uses the hunt clock, independent of gameplay RNG.
function createIslandWeather(gl, createProgram, roll) {
  const rain = { tint: [.30,.42,.56], color: [.75,.88,1], wind: [-1.8,-11,.4], size: 1, lines: true };
  const snow = { tint: [.60,.72,.82], color: [.93,.98,1], wind: [1.1,-1.5,.2], size: 2.1 };
  const dust = { tint: [.88,.63,.38], color: [1,.82,.48], wind: [3.2,-.28,-.5], size: 1.65 };
  const ash = { tint: [.59,.34,.32], color: [1,.55,.22], wind: [1.35,.85,-.3], size: 1.9 };
  const climates = { forest: rain, swamp: rain, rocky: rain, tundra: snow, dunes: dust, dustfield: dust, ashlands: ash };
  let climate = rain;
  let intensity = 0;
  let time = 0;

  const program = createProgram(`
    attribute vec4 aDrop;
    uniform mat4 uMVP;
    uniform vec3 uEye;
    uniform vec3 uWind;
    uniform float uClock;
    uniform float uSize;
    varying mediump float vAlpha;
    void main() {
      vec3 p = aDrop.xyz + uWind * (uClock - aDrop.w * .024);
      p.x += sin(uClock * 1.5 + aDrop.z) * .45;
      vec3 offset = mod(p - uEye + 12., 24.) - 12.;
      float d = length(offset);
      gl_Position = uMVP * vec4(offset + uEye, 1.);
      gl_PointSize = clamp(uSize * 8. / max(d, 2.), 1., 4.);
      float viewRadius = length(gl_Position.xy) / max(.01, gl_Position.w);
      vAlpha = smoothstep(1.0, 3.0, d) * (1.0 - smoothstep(8., 11.6, d))
        * smoothstep(.12, .44, viewRadius) * (1.0 - .8 * aDrop.w);
    }
  `, `
    precision mediump float;
    uniform vec4 uTint;
    varying mediump float vAlpha;
    void main() { gl_FragColor = vec4(uTint.rgb, uTint.a * vAlpha); }
  `);
  const attr = gl.getAttribLocation(program, 'aDrop');
  const loc = {};
  for (const key of ['uMVP','uEye','uWind','uClock','uSize','uTint']) loc[key] = gl.getUniformLocation(program, key);
  const count = 1700;
  const vertices = new Float32Array(count * 8);
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++) {
      const value = roll(731 + i * 3 + axis) * 24;
      vertices[i*8 + axis] = vertices[i*8 + 4 + axis] = value;
    }
    vertices[i*8 + 7] = 1;
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  function update(run, seed, daylight, sky, horizon) {
    intensity = 0;
    if (!run) return intensity;
    climate = climates[run.biome] || rain;
    time = run.seconds;
    // Calm intervals separate passing showers, flurries or gusts.
    const period = 62 + roll(seed + 19) * 30;
    const phase = (time + roll(seed + 31) * 13) % period;
    const front = Math.min(1, Math.max(0, (phase - 5) / 10), Math.max(0, (49 - phase) / 14));
    intensity = front * front * (3 - 2 * front);
    for (let i = 0; i < 3; i++) {
      const target = climate.tint[i] * (.23 + daylight * .77);
      sky[i] += (target - sky[i]) * intensity * .72;
      horizon[i] += (target - horizon[i]) * intensity * .42;
    }
    return intensity;
  }

  // Draw after the terrain with depth testing and alpha blending already enabled.
  function draw(mvp, eye, mobile) {
    if (intensity <= .01) return;
    const n = mobile ? 1250 : count;
    const { lines, color, wind, size } = climate;
    gl.useProgram(program);
    gl.uniformMatrix4fv(loc.uMVP, false, mvp);
    gl.uniform3fv(loc.uEye, eye);
    gl.uniform3fv(loc.uWind, wind);
    gl.uniform1f(loc.uClock, time);
    gl.uniform1f(loc.uSize, size * Math.min(2, window.devicePixelRatio || 1));
    gl.uniform4f(loc.uTint, color[0], color[1], color[2], intensity * (lines ? .53 : .85));
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, lines ? 16 : 32, 0);
    gl.drawArrays(lines ? gl.LINES : gl.POINTS, 0, lines ? n * 2 : n);
    gl.disableVertexAttribArray(attr);
  }
  return { update, draw };
}
