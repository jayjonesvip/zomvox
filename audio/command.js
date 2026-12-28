// Keep the spoken take and portrait on the same timeline, even when muted.
const CommandRadio = (() => {
  const recordings = typeof module !== 'undefined' ? require('./command-clips.js') : CommandClips;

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

  // Match the resolved caption, so edits can never play an unrelated line.
  // Drop briefings use two complete sentences recorded separately. This
  // covers all island/goal combinations without storing 308 full takes.
  function plan(text, seconds) {
    const split = text.indexOf('. ') + 1;
    const clips = recordings[text] ? [recordings[text]]
      : [recordings[text.slice(0,split)], recordings[text.slice(split+1)]];
    if (!clips.every(Array.isArray)) return { text, parts: [], rate: 1, duration: seconds };
    let cursor = 0;
    const parts = clips.map(([offset, length, mouth]) => {
      const start = cursor;
      cursor += length + 55;
      return { offset, length, mouth, start };
    });
    const ms = cursor - 55;
    const rate = Math.max(1, ms / Math.max(100, seconds*1000-55));
    return { text, parts, rate, duration: ms/(1000*rate) };
  }

  function opening(score, seconds) {
    const ms = seconds*1000*score.rate;
    for (const { start, length, mouth } of score.parts) {
      const pos = ms-start;
      if (pos >= 0 && pos < length) return Number(mouth[Math.floor(pos/20)]);
    }
    return 0;
  }

  function render(ctx, score, bank) {
    const samples = bank.getChannelData(0);
    const perMs = bank.sampleRate/1000;
    const last = score.parts[score.parts.length-1];
    const result = ctx.createBuffer(1, Math.ceil((last.start+last.length)*perMs), bank.sampleRate);
    const target = result.getChannelData(0);
    for (const { offset, start, length } of score.parts) {
      const from = Math.round(offset*perMs);
      target.set(samples.subarray(from, from+Math.round(length*perMs)), Math.round(start*perMs));
    }
    return result;
  }

  return { createRotation, plan, render, opening };
})();
if (typeof module !== 'undefined') module.exports = CommandRadio;
