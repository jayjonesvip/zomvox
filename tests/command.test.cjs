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
  dropIn:[11], dropReturn:[11], extraction:[16], extractionHold:[8], extractionExit:[11],
  extractionRevive:[18], extractionFinal:[8], huntComplete:[7,5], bitten:[10,8],
  recovered:[6,8], death:[11], postRevival:[8,7], fewMore:[5,4], lastOne:[6,6],
  lowHealth:[7], longRange:[2,5], ammoCache:[6], c4Combo:[5], uav:[11,11],
  uavRear:[9], uavPair:[9], uavGroup:[9], brute:[6,3], surrounded:[7,5]
};
function caption(line, biome='Forest', goal=25) {
  return line.replace('{biome}',biome).replace('{zombieTotal}',goal).replace('{extractionSeconds}',8);
}

test('each Mission Command variant has one audible beat and mouth opening per syllable', () => {
  assert.deepEqual(Object.keys(comms).sort(),Object.keys(counts).sort());
  for (const [key,lines] of Object.entries(comms)) {
    const captions = [lines].flat();
    assert.equal(captions.length,counts[key].length);
    captions.forEach((line,i) => {
      const limit = {dropIn:2.32, dropReturn:2.84, huntComplete:.85, lastOne:2.3,
        extractionRevive:3.8, extraction:4.6, brute:2.5, surrounded:2.5}[key] || 3;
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
      const score = radio.plan(caption(comms.dropIn,key,goal),2.32);
      const island = ['swamp','dunes'].includes(key) ? 1 : 2;
      const number = goal===20 || goal===30 ? 2 : goal===27 ? 4 : 3;
      assert.equal(score.beats.length,island+6+number,key+' '+goal);
      assert.ok(score.duration <= 2.32);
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
    for (const text of [caption(comms.dropIn),caption(comms.dropReturn),...comms.huntComplete]) {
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
