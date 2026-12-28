// Pure hunt rules, shared by the game and the offline regression tests.
const ZomVoxHunts = (() => {
  const progress = typeof module !== 'undefined' ? require('./progression.js') : ZomVoxProgression;
  const skins = (typeof module !== 'undefined' ? require('./skins.js') : createSkinCollection)(rank);
  const DAY = 86400000;
  const dayAt = (ms = Date.now()) => Math.floor(ms / DAY);
  const dateLabel = day => new Date(day * DAY).toISOString().slice(0, 10);
  const biomes = ['forest', 'dunes', 'rocky', 'swamp', 'ashlands', 'tundra', 'dustfield'];
  const grades = ['S', 'A', 'B', 'C', 'D', 'F'];
  const titles = ['Elite', 'Excellent', 'Skilled', 'Survivor', 'Barely alive', 'Mission failed'];
  const tiers = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

  // Integer mixing keeps the daily roll independent of the local clock zone and game RNG.
  function roll(n) {
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  // Both modes draw uniformly from 20 through 30, inclusive.
  function huntGoal(value) {
    return 20 + Math.floor(value * 11);
  }

  // Draw without replacement. Keep the previous cycle until the next draw
  // so closing the app between cycles cannot cause a back-to-back repeat.
  function drawFrontier(record, value) {
    const cycle = record.frontierCycle;
    const last = cycle[cycle.length - 1];
    if (cycle.length === biomes.length) cycle.length = 0;
    const pool = biomes.filter(key => key !== last && !cycle.includes(key));
    const biome = pool[Math.floor(value * pool.length)];
    cycle.push(biome);
    return biome;
  }

  function daily(day = dayAt()) {
    return {
      day, seed: 100000000 + Math.floor(roll(day * 3) * 900000000),
      biome: biomes[Math.floor(roll(day * 3 + 1) * biomes.length)],
      goal: huntGoal(roll(day * 3 + 2))
    };
  }

  function loot(seed) {
    const r = i => roll(seed + i * 379);
    const list = Array(2 + Math.floor(3 * r(1))).fill(0);
    list.push(1);
    if (r(2) < .5) list.push(1);
    if (r(3) < .30) list.push(2);
    if (r(4) < .10) list.push(3);
    if (r(5) < .02) list.push(4);
    return list.reverse();
  }

  // buildCrates supplies only reachable, barrel-free candidates. Keep the
  // loot roll independent of how many dry paths a particular island offers.
  const lootRadius = 56;
  function placeLoot(seed, spots, canPlace = () => true) {
    const tiers = loot(seed);
    const far = spots.filter(p => p.d >= 30);
    const outer = far.filter(p => p.d >= 50);
    const boxes = [];
    const relicSlot = Math.floor(roll(seed + 769) * tiers.length);
    // Test terrain lazily so invalid tiles don't shift every seeded start index.
    const suitable = p => boxes.every(b => Math.hypot(b.x - p.x, b.z - p.z) >= 10) && canPlace(p);
    function choose(pool, index) {
      const start = Math.floor(roll(seed + 137 * index) * pool.length);
      for (let i = 0; i < pool.length; i++) {
        const p = pool[(start + i) % pool.length];
        if (suitable(p)) return p;
      }
    }
    // Reserve an outer site before filling the other slots. On small dry
    // islands, prefer the farthest remaining site over losing a reward.
    let fallback;
    for (let i = 0; i < tiers.length; i++) {
      let spot = choose(i ? far : outer, i);
      if (!spot) {
        fallback ??= spots.slice().sort((a, b) => b.d - a.d);
        spot = fallback.find(suitable);
      }
      if (!spot) break;
      boxes.push({ ...spot, tier: tiers[i], opened: 0, chimed: false });
    }
    if (boxes.length) {
      const relic = boxes.reduce((a, b) => a.d > b.d ? a : b);
      relic.relic = true;
      // Avoid always pairing the island relic with the highest tier.
      const other = boxes[relicSlot % boxes.length];
      [relic.tier, other.tier] = [other.tier, relic.tier];
    }
    return boxes;
  }

  function start(biome, goal, day = null) {
    return { biome, goal, day, seconds: 0, shots: 0, hits: 0, damage: 0, bestCombo: 0,
      crates: 0, barrels: 0, relic: false, magnet: 0, uav: 0, c4Kills: 0, bitten: false };
  }

  function gradeOf(score) {
    if (score >= 90) return 'S';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    return score >= 40 ? 'D' : 'F';
  }

  function evaluate(run, won) {
    const accuracy = run.shots ? run.hits / run.shots : 0;
    const par = 30 + run.goal * 5;
    const speed = Math.max(0, Math.min(1, 2 - run.seconds / par));
    const points = [
      won ? 40 : 0,
      Math.round(15 * accuracy),
      Math.round(15 * run.headshots / Math.max(1, run.kills)),
      Math.round(15 * Math.max(0, 1 - run.damage / 100)),
      Math.round(10 * speed),
      run.revives ? 0 : 5
    ];
    const score = won ? points.reduce((a, b) => a + b, 0) : 0;
    const grade = gradeOf(score);
    const badges = [];
    if (won) {
      if (!run.damage) badges.push('Untouchable');
      if (run.seconds <= par * .8) badges.push('Speed demon');
      if (accuracy >= .8) badges.push('Deadeye');
      if (run.wounded) badges.push('Last stand');
      if (grade === 'S' && !run.revives) badges.push('Perfect run');
    }
    return { ...run, won, seconds: Math.ceil(run.seconds), accuracy: Math.round(accuracy * 100),
      score, points, grade, title: titles[grades.indexOf(grade)], badges };
  }

  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  function best(raw) {
    return { wins: count(raw?.wins), time: count(raw?.time), score: count(raw?.score),
      visited: raw?.visited === true, relic: raw?.relic === true };
  }

  function load(raw) {
    const record = { legacy: count(raw?.legacy), islands: {}, days: {}, gold: raw?.gold === true, goldOn: raw?.goldOn !== false };
    for (const key of ['runs','wins','kills','headshots','shots','hits','seconds','bestCombo','bestTime',
      'flawless','sideWins','bestAccuracy','bestScore','winStreak','bestWins','crates','perfect','bestDaily']) {
      record[key] = count(raw?.[key]);
    }
    const cycle = Array.isArray(raw?.frontierCycle) ? raw.frontierCycle : [];
    record.frontierCycle = [...new Set(cycle.filter(key => biomes.includes(key)))];
    // Older saves contain totals but no historical grades. Credit the guaranteed points.
    record.xp = raw?.xp == null ? 2 * record.kills + 5 * record.crates + 40 * record.wins : count(raw.xp);
    record.bestChain = count(raw?.bestChain);
    record.pendingXP = count(raw?.pendingXP);
    for (const biome of biomes) {
      const saved = raw?.islands?.[biome];
      const finds = progress.restoreIsland(biome, saved);
      record.islands[biome] = { ...best(saved), kills: count(saved?.kills),
        flawless: count(saved?.flawless), finds, relic: finds.length > 0 };
    }
    record.crest = biomes.includes(raw?.crest) && progress.mastery(record.islands[raw.crest]).mastered
      ? raw.crest : null;
    for (const [day, value] of Object.entries(raw?.days || {})) {
      if (/^\d+$/.test(day) && count(value?.wins)) record.days[day] = best(value);
    }
    // Older saves kept perfect runs and best scores, but no lifetime S count.
    // Each group can overlap, so credit the largest provable count only.
    const bestS = group => Object.values(group).filter(item => item.score >= 90).length;
    record.sGrades = raw?.sGrades == null
      ? Math.max(record.perfect, bestS(record.islands), bestS(record.days)) : count(raw.sGrades);
    record.barrels = count(raw?.barrels);
    record.neonPulse = raw?.neonPulse === true;
    record.skin = skins.selected(record, raw?.skin).id;
    return record;
  }

  function streak(record, day = dayAt()) {
    if (!record.days[day]) day--;
    let length = 0;
    while (record.days[day--]) length++;
    return length;
  }

  const ranks = ['Rookie', 'Scout', 'Tracker', 'Ranger', 'Veteran', 'Vanguard', 'Elite', 'Legend'];
  function rank(xp) {
    // First promotion at 200 XP, then 100 more per level. Legends keep leveling.
    const index = Math.floor((Math.sqrt(9 + .08 * xp) - 3) / 2);
    const floor = 50 * index * (index + 3);
    const span = 200 + 100 * index;
    return { level: index + 1, name: ranks[Math.min(index, ranks.length - 1)],
      progress: (xp - floor) / span, remaining: floor + span - xp };
  }

  const multiplier = length => 1 + Math.min(4, length) / 4;

  // Only unclaimed bonus XP travels to the next regular hunt.
  function bank(record) {
    const bonus = record.pendingXP;
    record.xp += bonus;
    record.pendingXP = 0;
    return bonus;
  }

  function continueChain(record, length) {
    const carry = { length, bonus: record.pendingXP };
    record.pendingXP = 0;
    return carry;
  }

  function award(record, r, carry) {
    const daily = r.day !== null;
    const firstDaily = daily && r.won && !record.days[r.day];
    const base = r.kills * 2 + r.crates * 5 + r.score + (firstDaily ? 50 : 0);
    const length = r.won && !daily ? (carry?.length || 0) + 1 : 0;
    const bonus = length ? Math.round(base * (multiplier(length) - 1)) : 0;
    // Optional XP is banked once, outside the extraction multiplier.
    const sideXP = progress.objective(r)?.done ? progress.missionXP : 0;
    if (sideXP) record.sideWins++;
    const previous = rank(record.xp);
    record.xp += base + sideXP;
    record.bestChain = Math.max(record.bestChain, length);
    record.pendingXP = length ? bonus + (carry?.bonus || 0) : 0;
    return { base, sideXP, length, bonus, firstDaily, lost: r.won ? 0 : carry?.bonus || 0,
      promoted: previous.level < rank(record.xp).level };
  }

  // Compare fractions across different goals. Only show a close, actionable
  // reward. Completed items are already announced in the unlocks row.
  function almostUnlocked(record, current) {
    let best = null;
    function consider(kind, id, item, task, value, target) {
      if (value >= target || value / target < .7) return;
      if (!best || value / target > best.value / best.target) {
        best = { kind, id, item, task, value, target };
      }
    }
    for (const skin of skins.list) {
      if (skin.gift || !skin.target) continue;
      consider('skin', skin.id, skin, skin.task, skin.count(record), skin.target);
    }
    for (const medal of progress.medals(record)) {
      if (medal.earned) continue;
      // A broken streak is no longer close, even if the career high was four.
      const value = medal.name === 'Unbreakable' ? record.winStreak : medal.value;
      consider('medal', medal.icon, medal, medal.task, value, medal.target);
    }
    for (const key of [current, ...biomes.filter(b => b !== current)]) {
      const island = record.islands[key];
      if (!island) continue;
      const { goals } = progress.mastery(island);
      const left = goals.filter(g => !g.done);
      if (left.length !== 1) continue;
      const [goal] = left;
      const detail = goal.target > 1 ? ' · ' + goal.value + '/' + goal.target : '';
      consider('crest', key, null, goal.task + detail, goals.length - 1, goals.length);
    }
    return best;
  }

  function saveResult(record, r, carry = null) {
    const prior = progress.medals(record);
    const owned = skins.collected(record);
    const island = record.islands[r.biome];
    const wasMastered = r.wasMastered ?? progress.mastery(island).mastered;
    const rewards = award(record, r, carry);
    const news = [];
    function summary() {
      const medals = progress.medals(record).filter((m, i) => m.earned && !prior[i].earned);
      const mastered = !wasMastered && progress.mastery(island).mastered;
      const finishes = skins.collected(record).filter(skin => !owned.includes(skin));
      return { news, rewards, medals, mastered, finishes };
    }
    record.barrels += count(r.barrels);
    island.kills += r.kills;
    record.runs++;
    island.visited = true;
    for (const key of ['kills','headshots','shots','hits','seconds','crates']) record[key] += r[key];
    record.bestCombo = Math.max(record.bestCombo, r.bestCombo);
    record.winStreak = r.won ? record.winStreak + 1 : 0;
    record.bestWins = Math.max(record.bestWins, record.winStreak);
    if (r.relic && !island.relic) {
      island.relic = true;
      island.finds.push(r.artifact ?? 0);
    }
    if (!r.won) return summary();
    if (!r.damage && !r.revives) {
      island.flawless++;
      record.flawless++;
    }
    record.wins++;
    if (r.grade === 'S') record.sGrades++;
    if (r.badges.includes('Perfect run')) record.perfect++;
    if (r.day !== null) {
      const today = record.days[r.day] ||= best();
      today.wins++;
      if (r.score > today.score || (r.score === today.score && r.seconds < today.time)) {
        today.score = r.score;
        today.time = r.seconds;
        news.push('Daily best');
      }
      record.bestDaily = Math.max(record.bestDaily, streak(record, r.day));
    }
    if (r.score > record.bestScore) news.push('Personal best');
    if (!island.wins || r.seconds < island.time) {
      news.push(island.wins ? 'Island best by ' + (island.time - r.seconds) + 's' : 'First island win');
      island.time = r.seconds;
    }
    island.wins++;
    island.score = Math.max(island.score, r.score);
    record.bestTime = record.bestTime ? Math.min(record.bestTime, r.seconds) : r.seconds;
    record.bestScore = Math.max(record.bestScore, r.score);
    record.bestAccuracy = Math.max(record.bestAccuracy, r.accuracy);
    return summary();
  }

  return { skins, progress, DAY, dayAt, dateLabel, biomes, tiers, huntGoal, drawFrontier, almostUnlocked, daily, loot, lootRadius, placeLoot, roll, start, gradeOf, evaluate, load, streak, saveResult, rank, multiplier, bank, continueChain };
})();
if (typeof module !== 'undefined') module.exports = ZomVoxHunts;
