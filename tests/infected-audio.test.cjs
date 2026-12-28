const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const kinds = ['normal', 'speedy', 'spitter', 'brute', 'grey'];

// Run the public dispatcher with a fixed audio clock and silent output nodes.
function setup(recorded = true) {
  const window = { addEventListener() {} };
  const sandbox = vm.createContext({ window, recorded, performance: { now: () => 100 } });
  for (const name of ['config', 'audio/audio-config', 'audio/dsp', 'audio/voice', 'audio/mixer-runtime', 'audio/index']) {
    vm.runInContext(fs.readFileSync(require.resolve('../' + name + '.js'), 'utf8'), sandbox);
  }
  vm.runInContext(`
    rng = new Rng(42);
    getAudio = () => ({});
    playFileCue = (name, level, rate, options, clip) => recorded
      ? { clip, rate, expiresAt: 3000, stop() {} } : null;
    bark = (ctx, bank, local, options) => BARKS[options.bark];
    routeVoice = voice => ({ voice, expiresAt: 3000, stop() {} });
  `, sandbox);
  const api = window.ZomVoxSound;
  return { api, call: variant => api.play('zombieMoan', .7, 1, { variant }) };
}

test('each infected type plays only its own three clips without repeating a take', () => {
  const { call } = setup();
  for (const [i, kind] of kinds.entries()) {
    let last = -1;
    const seen = new Set();
    for (let j = 0; j < 30; j++) {
      const handle = call(kind);
      const { offset, length } = handle.clip;
      const slot = Math.round(offset / 2.1);
      assert.equal(Math.floor(slot / 3), i);
      assert.notEqual(last, slot);
      assert.ok(length > 0 && length < 2.1);
      assert.ok(handle.rate >= .96 && handle.rate <= 1.04);
      seen.add(slot);
      last = slot;
      handle.stop();
    }
    assert.equal(seen.size, 3);
  }
});

test('missing audio still gives all five variants distinct procedural voices', () => {
  const { call } = setup(false);
  const voices = kinds.map(kind => {
    const h = call(kind);
    assert.ok(h.voice.syl.length);
    h.stop();
    return h.voice;
  });
  assert.equal(new Set(voices).size, kinds.length);
});

test('the three-voice limit releases slots on kill and mute', () => {
  const { api, call } = setup();
  const first = call('speedy');
  call('normal');
  call('grey');
  assert.equal(call('brute'), null);
  first.stop();
  assert.ok(call('spitter'));
  api.setEnabled(false);
  assert.equal(api.report().zombieVoices, 0);
  assert.equal(call('normal'), null);
  api.setEnabled(true);
  assert.ok(call('normal'));
});
