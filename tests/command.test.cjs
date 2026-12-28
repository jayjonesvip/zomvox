const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const radio = require('../audio/command.js');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(require.resolve('../config.js'),'utf8'), sandbox);
const { comms } = sandbox.window.ZOMVOX_CONFIG;

const clips = require('../audio/command-clips.js');
function caption(line, biome='Forest', goal=25) {
  return line.replace('{biome}',biome).replace('{zombieTotal}',goal).replace('{extractionSeconds}',8);
}

test('each cue shuffles independently without repeats, including after reload', () => {
  const saved = new Map();
  const storage = {
    getItem: key => saved.get(key) ?? null,
    setItem: (key,value) => saved.set(key,value)
  };
  const source = fs.readFileSync(require.resolve('../audio/command.js'),'utf8');
  const reload = vm.runInNewContext(source+'\nCommandRadio.createRotation', {
    window:{localStorage:storage}, CommandClips:clips
  });
  for (const [key,lines] of Object.entries(comms)) {
    assert.ok(lines.length >= 3,key);
    let last;
    for (let round=0; round<3; round++) {
      const seen = new Set();
      for (let i=0; i<lines.length; i++) {
        const pick = reload();
        const line = pick(key,lines);
        assert.notEqual(line,last,key);
        seen.add(line);
        last = line;
        pick('other',['a','b','c']);
      }
      assert.deepEqual(seen,new Set(lines),key);
    }
  }
});

test('rotation works without storage and accepts single or disabled lines', () => {
  const pick = radio.createRotation();
  assert.equal(pick('test','Solo'),'Solo');
  assert.equal(pick('test',''),'');
  assert.equal(pick('test',[]),undefined);
  assert.equal(pick('test',['Solo']),'Solo');
  const lines = ['a','b','c'];
  const calls = Array.from({length:12},()=>pick('test',lines));
  for (let i=0; i<calls.length; i+=3) {
    assert.equal(new Set(calls.slice(i,i+3)).size,3);
    if (i) assert.notEqual(calls[i],calls[i-1]);
  }
});

function checkTiming(text, seconds, expectedParts) {
  const score = radio.plan(text,seconds);
  assert.equal(score.parts.length,expectedParts,text);
  assert.ok(score.duration <= seconds && score.rate <= 1.06,text);
  assert.equal(radio.opening(score,-.01),0);
  assert.equal(radio.opening(score,score.duration+.01),0);
  for (const part of score.parts) {
    assert.match(part.mouth,/^[0-9]+$/);
    assert.match(part.mouth,/[5-9]/);
    assert.equal(part.mouth.length,Math.ceil(part.length/20));
    for (let i=0; i<part.mouth.length; i++) {
      const t = (part.start + i*20 + .5)/(1000*score.rate);
      assert.equal(radio.opening(score,t),Number(part.mouth[i]),text);
    }
  }
}

test('all of the standard calls have a matching, complete recorded take', () => {
  const limits = {dropReturn:2.84, huntComplete:1.7, lastOne:2.3, extractionRevive:3.8,
    extraction:4.6, extractionHold:2.6, extractionExit:3.2, extractionFinal:2.6,
    brute:2.5, surrounded:2.5, bitten:4.4, recovered:4.2, death:6.4,
    postRevival:4.2, lowHealth:4.2, ammoCache:3.8, c4Combo:3.8};
  for (const [key,lines] of Object.entries(comms)) {
    if (key === 'dropIn') continue;
    for (const line of lines) checkTiming(caption(line),limits[key] ?? 3,1);
  }
});

test('every island and goal fits in the first half of the drop', () => {
  for (const key of require('../hunts.js').biomes) {
    const biome = key[0].toUpperCase()+key.slice(1);
    for (let goal=20; goal<=30; goal++) {
      for (const line of comms.dropIn) checkTiming(caption(line,biome,goal),2.32,2);
    }
  }
});

test('the two spoken sentences play in order with a silent gap and no adjacent lines', () => {
  const text = caption(comms.dropIn[0]);
  const score = radio.plan(text,2.32);
  const [one,two] = score.parts;
  const source = new Float32Array((two.offset+two.length+100)*16).fill(.9);
  source.fill(.25,one.offset*16,(one.offset+one.length)*16);
  source.fill(.5,two.offset*16,(two.offset+two.length)*16);
  const bank = {sampleRate:16000,getChannelData:()=>source};
  const ctx = { createBuffer(channels,length,rate) {
    assert.equal(rate,16000);
    const data = new Float32Array(length);
    return {getChannelData:()=>data};
  }};
  const pcm = radio.render(ctx,score,bank).getChannelData(0);
  assert.ok(pcm.subarray(0,one.length*16).every(v=>v===.25));
  assert.ok(pcm.subarray(one.length*16,two.start*16).every(v=>v===0));
  assert.ok(pcm.subarray(two.start*16).every(v=>v===.5));
  assert.equal(radio.opening(score,(one.length+10)/(1000*score.rate)),0);
});

test('unrecorded captions never play a partial or stale instruction', () => {
  for (const text of ['New mission.', 'Forest below. Clear 99 infected.', 'Hold for 9s.']) {
    const score = radio.plan(text,3);
    assert.deepEqual(score.parts,[]);
    assert.equal(score.text,text);
    assert.equal(radio.opening(score,1),0);
  }
});
