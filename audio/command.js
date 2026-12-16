// Low Radio. Each digit represents one syllable, with 1 for stress.
// Score the actual caption after substitutions, including rotating replies.
const CommandRadio = (() => {
  const stress = {
    eyes:'1', dunes:'1', forest:'10', rocky:'10', ashlands:'10', tundra:'10', dustfield:'10', island:'10',
    below:'01', infected:'010', return:'01', extraction:'010', follow:'10',
    cyan:'10', beacon:'10', inside:'01', timer:'10', reset:'01', seconds:'10',
    confirmed:'01', welcome:'10', bitten:'10', contact:'10', until:'01',
    vitals:'10', steady:'10', going:'10', signal:'10', almost:'10', critical:'100',
    ammo:'10', nearby:'01', detonation:'1010', uav:'101', online:'01', scanning:'10',
    radar:'10', behind:'01', moving:'10', closing:'10', surrounded:'010',
    "radar's":'10', yourself:'01', again:'01', around:'01', attention:'010'
  };
  const light = new Set('a an the to this for on at and do you your me that are can i my from with of in'.split(' '));
  const small = ['1','1','1','1','1','1','1','10','1','1','1','01','1','01','01','01','01','101','01','01'];
  function number(n) {
    if (n < 20) return small[n];
    if (n < 100) return (n >= 70 && n < 80 ? '100' : '10') + (n % 10 ? small[n % 10] : '');
    return Array.from(String(n), d => small[d]).join('');
  }
  function pattern(word) {
    if (/^\d/.test(word)) return number(parseInt(word,10)) + (word.endsWith('s') ? '10' : '');
    if (Object.hasOwn(stress, word)) return stress[word];
    if (light.has(word)) return '0';
    // Contractions in the operator's vocabulary are spoken as a single beat.
    if (word.includes("'")) return '1';
    const groups = word.replace(/(?:[^aeiou]e|ed)$/, '').match(/[aeiouy]+/g);
    return '1' + '0'.repeat(Math.max(0,(groups?.length || 1)-1));
  }

  // Start and duration in milliseconds in the original B recording. Reuse
  // its different vowel shapes, falling endings and short linking sounds.
  const clips = [
    [120,165],[295,114],[454,104],[562,272],[976,225],[1262,155],
    [1420,105],[1551,210],[1825,104],[1933,166],[2107,151],
    [2543,102],[2650,216],[2917,108],[3036,129],[3200,178],
    [3406,269],[3847,260],[4135,114],[4309,218],[4578,182],[4765,247]
  ];
  const strong = [0,4,5,7,9,12,15,17,19,20];
  const weak = [1,2,6,8,11,13,14,18];
  const endings = [3,10,16,21];

  // Draw without replacement per cue. Keep the last choice out of the
  // first draw of the next cycle, including after a page reload.
  function createRotation() {
    const storageKey = 'zomvoxRadioV1';
    let history = {};
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey));
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) history = saved;
    } catch { /* Continue in memory if storage is unavailable. */ }

    return (key, lines) => {
      if (!Array.isArray(lines)) return lines;
      if (lines.length < 2) return lines[0];
      const used = Array.isArray(history[key]) ? history[key] : [];
      const all = lines.map((_,i) => i);
      let choices = all.filter(i => !used.includes(i));
      if (!choices.length) {
        choices = all.filter(i => i !== used[used.length-1]);
        used.length = 0;
      }
      const index = choices[Math.floor(Math.random()*choices.length)];
      used.push(index);
      history[key] = used;
      try { window.localStorage.setItem(storageKey, JSON.stringify(history)); } catch {}
      return lines[index];
    };
  }

  function plan(text, seconds) {
    const words = text.toLowerCase().replaceAll('’',"'").match(/[a-z']+|\d+s?|[.!?,:;]+/g) || [];
    const beats = [];
    let cursor = 0, last = -1;
    for (let i=0; i<words.length; i++) {
      const word = words[i];
      if (!/^[a-z0-9]/.test(word)) { cursor += 91; continue; }
      const accents = pattern(word);
      for (let j=0; j<accents.length; j++) {
        const stressed = accents[j] === '1';
        const end = j === accents.length-1 && !/^[a-z0-9]/.test(words[i+1] || '');
        const pool = end ? endings : stressed ? strong : weak;
        let index = (word.charCodeAt(0)+beats.length*3+j) % pool.length;
        if (pool[index] === last) index = (index+1) % pool.length;
        last = pool[index];
        const [offset, length] = clips[last];
        beats.push({ offset, length, start: cursor, strength: stressed ? 1 : .62 });
        cursor += length + 9;
      }
      cursor += 18;
    }
    const budget = Math.max(100, seconds*1000-46);
    const intro = budget < 1100 ? 30 : 114;
    const available = budget - intro - 55;
    const scale = Math.min(1,available/Math.max(cursor,1));
    // The 850 ms sign-off still needs a visible opening and closing for
    // each syllable. Space its beats evenly instead of crushing short ones.
    const slot = available / Math.max(beats.length,1);
    beats.forEach((beat,i) => {
      beat.start = (intro + (scale < .75 ? i*slot : beat.start*scale))/1000;
      beat.duration = (scale < .75 ? slot*.82 : beat.length*scale)/1000;
    });
    return { beats, duration: (intro+cursor*scale+55)/1000 };
  }

  // Render one mono buffer per call. No per-syllable timers or network
  // requests, so interrupting a call also cancels every remaining sound.
  function render(ctx, score, recording) {
    const rate = 12000;
    const buffer = ctx.createBuffer(1,Math.ceil(score.duration*rate),rate);
    const out = buffer.getChannelData(0);
    const samples = recording?.getChannelData(0);
    function copy(start, offset, length, duration, volume) {
      const count = Math.round(duration*rate), base = Math.round(start*rate);
      // Crop the shoulders of each wah on very short calls rather than
      // transposing the operator up an octave for the extraction sign-off.
      const span = Math.min(length/1000,duration*1.08);
      const step = span*recording.sampleRate/count;
      const origin = (offset/1000 + (length/1000-span)*.46)*recording.sampleRate;
      for (let i=0; i<count; i++) {
        const pos = origin + i*step, k = Math.floor(pos);
        const fade = Math.min(1,i/48,(count-1-i)/72);
        out[base+i] = volume*fade*(samples[k]+(samples[k+1]-samples[k])*(pos-k));
      }
    }
    if (samples && score.beats[0]?.start > .1) copy(0,0,112,.112,.8);
    for (const beat of score.beats) {
      if (samples) {
        copy(beat.start,beat.offset,beat.length,beat.duration,1);
      } else {
        // File previews and slow first loads can precede sample decoding.
        const count = Math.round(rate*beat.duration), base = Math.round(rate*beat.start);
        let phase = 0;
        for (let i=0; i<count-1; i++) {
          const t = i/(count-1), open = Math.sin(Math.PI*t);
          phase += 2*Math.PI*(128+beat.offset%23+29*open-17*t)/rate;
          out[base+i] = .23*open*beat.strength*(Math.sin(phase*2)+Math.sin(phase*3)+
            open*(Math.sin(phase*5)+.55*Math.sin(phase*7)));
        }
      }
    }
    if (samples) copy(score.duration-.052,2284,52,.052,.65);
    return buffer;
  }

  function opening(score, time) {
    for (const beat of score.beats) {
      if (time < beat.start) break;
      // Close across the quiet edges of adjacent samples. Keep a distinct
      // closed pose between syllables even on a 30 fps phone.
      const lead = Math.min(.012, beat.duration*.15);
      const span = beat.duration - Math.min(.034, beat.duration*.4);
      const u = (time-beat.start-lead)/span;
      if (u >= 0 && u < 1) return Math.round(9*beat.strength*Math.min(1,u/.31,(1-u)/.48));
    }
    return 0;
  }
  return { createRotation, plan, render, opening };
})();
if (typeof module !== 'undefined') module.exports = CommandRadio;
