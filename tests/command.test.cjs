const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const radio = require('../audio/command.js');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(require.resolve('../config.js'),'utf8'), sandbox);
const { comms } = sandbox.window.ZOMVOX_CONFIG;

// Count what the operator actually says, including "eight seconds" and "U A V".
const counts = {
  dropIn:[11,10,12,12], dropReturn:[11,11,12,12], extraction:[16,15,13], extractionHold:[8,8,8], extractionExit:[11,9,10],
  extractionRevive:[18,15,16], extractionFinal:[8,8,7], huntComplete:[7,5,4,3], bitten:[10,8,9,8],
  recovered:[6,8,8,7], death:[11,8,9], postRevival:[8,7,6,8], fewMore:[5,4,6,8], lastOne:[6,6,5,6],
  lowHealth:[7,6,7], longRange:[2,5,5,6,8], ammoCache:[6,8,7], c4Combo:[5,5,6], uav:[11,11,9],
  uavRear:[9,7,9], uavPair:[9,7,9], uavGroup:[9,8,9], brute:[6,3,6], surrounded:[7,5,7]
};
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
    window:{localStorage:storage}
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

test('each Mission Command variant has one audible beat and mouth opening per syllable', () => {
  assert.deepEqual(Object.keys(comms).sort(),Object.keys(counts).sort());
  for (const [key,lines] of Object.entries(comms)) {
    const captions = [lines].flat();
    assert.equal(captions.length,counts[key].length);
    captions.forEach((line,i) => {
      const limit = {dropIn:2.32, dropReturn:2.84, huntComplete:.85, lastOne:2.3,
        extractionRevive:3.8, extraction:4.6, extractionHold:2.6, extractionExit:3.2,
        extractionFinal:2.6, brute:2.5, surrounded:2.5, bitten:4.4, recovered:4.2, death:6.4,
        postRevival:4.2, lowHealth:4.2, ammoCache:3.8, c4Combo:3.8}[key] || 3;
      const score = radio.plan(caption(line),limit);
      assert.equal(score.beats.length,counts[key][i],line);
      assert.ok(score.duration <= limit);
      for (let ms=0; ms<33; ms+=3) {
        let previous = 0, openings = 0;
        for (let t=ms/1000; t<score.duration; t+=1/30) {
          const gap = radio.opening(score,t);
          if (gap && !previous) openings++;
          previous = gap;
        }
        assert.equal(openings,counts[key][i],line);
      }
      assert.equal(radio.opening(score,score.duration),0);
    });
  }
});

test('all island names and targets fit the airborne briefing', () => {
  for (const key of require('../hunts.js').biomes) {
    for (let goal=20; goal<=30; goal++) {
      const island = ['swamp','dunes'].includes(key) ? 1 : 2;
      const number = goal===20 || goal===30 ? 2 : goal===27 ? 4 : 3;
      // Reference counts use Forest (two beats) and twenty-five (three).
      comms.dropIn.forEach((line,i) => {
        assert.ok(line.includes('{biome}') && line.includes('{zombieTotal}'));
        const score = radio.plan(caption(line,key,goal),2.32);
        assert.equal(score.beats.length,counts.dropIn[i]-5+island+number,key+' '+goal);
        assert.ok(score.duration <= 2.32);
      });
    }
  }
});

test('decoded and fallback audio both follow the same mouth clock and leave silent gaps', () => {
  const wav = fs.readFileSync(require.resolve('../assets/command-radio.wav'));
  const offset = wav.indexOf(Buffer.from('data'))+8;
  const samples = Float32Array.from(new Int16Array(wav.buffer,wav.byteOffset+offset,(wav.length-offset)/2),v=>v/32768);
  const bank = { sampleRate:wav.readUInt32LE(24), getChannelData:()=>samples };
  const ctx = {createBuffer(channels,length,sampleRate){
    const data = new Float32Array(length);
    return {sampleRate,getChannelData:()=>data};
  }};
  for (const recording of [bank,null]) {
    for (const line of Object.values(comms).flat()) {
      const text = caption(line);
      const score = radio.plan(text, comms.huntComplete.includes(text) ? .85 : 2.4);
      const sound = radio.render(ctx,score,recording);
      const data = sound.getChannelData(0);
      assert.ok(data.every(Number.isFinite));
      for (const beat of score.beats) {
        const start = Math.round(beat.start*sound.sampleRate);
        const end = start+Math.round(beat.duration*sound.sampleRate);
        assert.ok(data.subarray(start,end).some(v=>Math.abs(v)>.04));
        assert.equal(Math.abs(data[start]),0);
        assert.equal(Math.abs(data[end-1]),0);
      }
    }
  }
});
