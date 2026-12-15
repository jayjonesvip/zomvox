// Lightweight 3D precipitation. All motion uses the hunt clock, independent of gameplay RNG.
function createIslandWeather(gl, createProgram, roll) {
  const rain = { tint: [.30,.42,.56], color: [.75,.88,1], wind: [-1.8,-11,.4], size: 1, lines: true };
  const snow = { tint: [.60,.72,.82], color: [.93,.98,1], wind: [1.1,-1.5,.2], size: 2.1 };
  const dust = { tint: [.88,.63,.38], color: [1,.82,.48], wind: [3.2,-.28,-.5], size: 1.65 };
  const ash = { tint: [.59,.34,.32], color: [1,.55,.22], wind: [1.35,.85,-.3], size: 1.9 };
  const climates = { forest: rain, swamp: rain, rocky: rain, tundra: snow, dunes: dust, dustfield: dust, ashlands: ash };
  // Sparse flecks between fronts. Use the same world-space point field
  // as the storms, with a much slower wind and a separate slice of points.
  const breezes = {
    forest:    {color:[.86,.68,.18], wind:[.66,-.46,.28], size:4.4, leaf:true},
    swamp:     {color:[.76,.82,.38], wind:[.38,-.31,.19], size:3.6, leaf:true},
    rocky:     {color:[.86,.77,.64], wind:[.82,-.15,.33], size:2.2},
    dunes:     {color:[1,.82,.53], wind:[1.24,-.12,-.4], size:2.5},
    dustfield: {color:[1,.72,.42], wind:[1.12,-.16,-.26], size:2.7},
    tundra:    {color:[.94,.98,1], wind:[.72,-.43,.36], size:2.8},
    ashlands:  {color:[1,.57,.25], wind:[.51,.41,-.25], size:2.6}
  };
  let breeze, strength = 0;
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
    uniform float uDrift;
    varying mediump float vTurn;
    varying mediump float vAlpha;
    void main() {
      vec3 p = aDrop.xyz + uWind * (uClock - aDrop.w * .024);
      p.x += sin(uClock * 1.5 + aDrop.z) * .45;
      float phase = aDrop.x * 2.7 + uClock * 1.65;
      vTurn = 0.;
      if (uDrift > 0.) {
        p.z += .55 * sin(phase * .65);
        p.y += .29 * sin(phase);
        vTurn = uDrift > 1. ? cos(phase) : 0.;
      }
      vec3 offset = mod(p - uEye + 12., 24.) - 12.;
      float d = length(offset);
      gl_Position = uMVP * vec4(offset + uEye, 1.);
      gl_PointSize = clamp(uSize * 8. / max(d, 2.), 1., uDrift > 0. ? 9. : 4.);
      float viewRadius = length(gl_Position.xy) / max(.01, gl_Position.w);
      vAlpha = smoothstep(1.0, 3.0, d) * (1.0 - smoothstep(8., 11.6, d))
        * smoothstep(.12, .44, viewRadius) * (1.0 - .8 * aDrop.w);
      if (uDrift > 0.) vAlpha *= smoothstep(.23,.62,viewRadius)*smoothstep(1.8,3.8,d);

    }
  `, `
    precision mediump float;
    uniform vec4 uTint;
    varying mediump float vAlpha;
    varying mediump float vTurn;
    void main() {
      vec3 color = uTint.rgb;
      if (abs(vTurn) > .001) {
        // A stepped leaf, with a darker fold as it tumbles.
        vec2 cell = floor(gl_PointCoord * 5.) - 2.;
        float side = cell.x + sign(vTurn)*cell.y;
        if (abs(side) > 1. + abs(vTurn) || abs(cell.x) + abs(cell.y) > 3.) discard;
        if (side < 0.) color *= vec3(.69,.79,.56);
      }
      gl_FragColor = vec4(color, uTint.a * vAlpha);
    }
  `);
  const attr = gl.getAttribLocation(program, 'aDrop');
  const loc = {};
  for (const key of ['uMVP','uEye','uWind','uClock','uSize','uTint','uDrift']) loc[key] = gl.getUniformLocation(program, key);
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
    intensity = strength = 0;
    if (!run) return intensity;
    climate = climates[run.biome] || rain;
    time = run.seconds;
    // Calm intervals separate passing showers, flurries or gusts.
    const period = 62 + roll(seed + 19) * 30;
    const phase = (time + roll(seed + 31) * 13) % period;
    const front = Math.min(1, Math.max(0, (phase - 5) / 10), Math.max(0, (49 - phase) / 14));
    intensity = front * front * (3 - 2 * front);
    breeze = breezes[run.biome] || breezes.forest;
    const gust = .5 + .5 * Math.sin(time * .57 + roll(seed+86)*6.28);
    strength = (.22 + .55 * gust*gust) * (1-intensity) * (.38+daylight*.62);
    for (let i = 0; i < 3; i++) {
      const target = climate.tint[i] * (.23 + daylight * .77);
      sky[i] += (target - sky[i]) * intensity * .72;
      horizon[i] += (target - horizon[i]) * intensity * .42;
    }
    return intensity;
  }

  // Draw after the terrain with depth testing and alpha blending already enabled.
  function draw(mvp, eye, mobile) {
    if (intensity <= .01 && strength <= .04) return;
    gl.useProgram(program);
    gl.uniformMatrix4fv(loc.uMVP, false, mvp);
    gl.uniform3fv(loc.uEye, eye);
    gl.uniform1f(loc.uClock, time);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(attr);
    if (intensity > .01) layer(climate,mobile ? 1250 : count,intensity,0);
    if (strength > .04) layer(breeze,mobile ? 85 : 145,strength,breeze.leaf ? 2 : 1);
    gl.disableVertexAttribArray(attr);
  }
  function layer({lines,color,wind,size},n,opacity,drift) {
    gl.uniform3fv(loc.uWind, wind);
    gl.uniform1f(loc.uDrift, drift);
    gl.uniform1f(loc.uSize, size * Math.min(2, window.devicePixelRatio || 1));
    gl.uniform4f(loc.uTint, color[0], color[1], color[2], opacity * (lines ? .53 : .85));
    gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, lines ? 16 : 32, drift ? (count-n)*32 : 0);
    gl.drawArrays(lines ? gl.LINES : gl.POINTS, 0, lines ? n * 2 : n);
  }
  return { update, draw };
}

if (typeof module !== 'undefined') module.exports = createIslandWeather;
