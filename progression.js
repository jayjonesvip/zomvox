// Optional goals and collectibles. Only use the hunt's seed, never the combat RNG.
const ZomVoxProgression = (() => {
  const missionXP = 25;
  const missions = {
    sharpshooter: { name: 'Sharpshooter', task: 'Land 5 headshot kills', target: 5, count: r => r.headshots },
    treasure: { name: 'Treasure Hunter', task: 'Open 3 chests', target: 3, count: r => r.crates },
    untouched: { name: 'Untouchable', task: 'Extract without a bite', target: 1, count: r => Number(r.won && !r.bitten) },
    scavenger: { name: 'Scavenger', task: 'Recover the artifact', target: 1, count: r => Number(r.relic) },
    demolition: { name: 'Demolition Expert', task: 'Get 3 C4 kills', target: 3, count: r => r.c4Kills }
  };

  function chooseMission(value, crates) {
    const choices = Object.keys(missions).filter(key => {
      if (key === 'treasure') return crates.length >= 3;
      if (key === 'scavenger') return crates.some(box => box.relic);
      return true;
    });
    return choices[Math.floor(value * choices.length)];
  }

  function objective(run) {
    const mission = missions[run.side];
    if (!mission) return null;
    const progress = Math.min(mission.target, mission.count(run) || 0);
    return { ...mission, progress, done: progress === mission.target };
  }

  // Slot order is part of the save format. Keep the first slot for legacy finds.
  const artifacts = {
    forest: [
      ['Ranger patch', 'A pine stitched in green thread. There’s ash in the seams.'],
      ['Carved bear', 'Someone cut a tiny smile into the cedar.'],
      ['Trail lantern', 'The initials on the handle match the ones on the lookout.'],
      ['Field notebook', 'The final page lists seven islands. One is circled twice.'],
      ['Amber pinecone', 'A drop of sap holds a perfectly still green spark.']
    ],
    dunes: [
      ['Sun coin', 'It stays warm long after sundown.'],
      ['Blue amphora', 'A line of salt marks the water level of a vanished oasis.'],
      ['Scarab seal', 'The underside bears the impression of a map.'],
      ['Sand timer', 'A few grains are stuck halfway up the glass.'],
      ['Oasis tile', 'One corner of a much larger blue mosaic.']
    ],
    rocky: [
      ['Survey hammer', 'Five tally marks run down the worn wooden grip.'],
      ['Quartz cluster', 'Hold it to the light and every peak splits in two.'],
      ['Miner’s helmet', 'The headlamp still flickers when the ground shakes.'],
      ['Fossil shell', 'A trace of the sea found high above the tide.'],
      ['Summit pennant', 'The wind tore away all but the last two letters.']
    ],
    swamp: [
      ['Marsh frog', 'A glazed little sentinel from the ferry office.'],
      ['Fishing float', 'The line is knotted around a ring of copper.'],
      ['Firefly jar', 'Three cold lights drift behind the glass.'],
      ['Reed flute', 'A reed from the western marsh, polished by hand.'],
      ['Ferry token', 'Stamped for one crossing. The return side is blank.']
    ],
    ashlands: [
      ['Obsidian shard', 'The black glass reflects a sky free of smoke.'],
      ['Kiln mask', 'The inside is spotless despite its scorched edges.'],
      ['Ember vial', 'A tiny coal glows beneath a layer of grey dust.'],
      ['Foundry bell', 'It rings softly whenever the ground cools.'],
      ['Basalt idol', 'Two bright eyes peer out of the volcanic stone.']
    ],
    tundra: [
      ['Snow goggles', 'A band of aurora is caught in the lenses.'],
      ['Ice core', 'A dark stripe marks the winter the radio went quiet.'],
      ['Wool mitten', 'A little white star is stitched over a repaired hole.'],
      ['Brass sextant', 'The last bearing points back to the ice shelf.'],
      ['Frozen rose', 'Every petal is still red beneath the frost.']
    ],
    dustfield: [
      ['Pilot’s badge', 'A pair of wings from the last flight out.'],
      ['Cracked compass', 'A fracture runs from north to the old runway heading.'],
      ['Flight recorder', 'The last transmission is a burst of familiar static.'],
      ['Motel key', 'Room 07. The key tag still smells of desert rain.'],
      ['Weathered postcard', '“Wish you were here.” No address, no stamp.']
    ]
  };

  function slots(biome) {
    return artifacts[biome].map((_, i) => i);
  }

  function restoreIsland(biome, saved) {
    const allowed = slots(biome);
    const found = Array.isArray(saved?.finds) ? [...new Set(saved.finds.filter(i => allowed.includes(i)))] : [];
    if (!found.length && saved?.relic === true) found.push(0);
    return found;
  }

  function collect(record, run, value) {
    const island = record.islands[run.biome];
    const all = slots(run.biome);
    // Frontier hunts favor new finds. Daily retries always have the same artifact.
    const missing = all.filter(i => !island.finds.includes(i));
    const pool = run.day === null && missing.length ? missing : all;
    const index = pool[Math.floor(value * pool.length)];
    run.relic = island.relic = island.visited = true;
    run.artifact = index;
    run.newFind = !island.finds.includes(index);
    if (run.newFind) island.finds.push(index);
    return artifacts[run.biome][index][0];
  }

  function medals(record) {
    const islands = Object.values(record.islands);
    return [
      ['First Blood', 'Eliminate your first infected', record.kills, 1],
      ['Frequent Flyer', 'Extract 25 times', record.wins, 25],
      ['Deadeye', 'Get 100 headshot kills', record.headshots, 100],
      ['Island Hopper', 'Extract from every island', islands.filter(i => i.wins).length, islands.length],
      ['Unbreakable', 'Extract five hunts in a row', record.bestWins, 5],
      ['Exterminator', 'Eliminate 1,000 infected', record.kills, 1000],
      ['Untouched', 'Extract 10 times without damage', record.flawless, 10],
      ['Legend', 'Extract 100 times', record.wins, 100]
    ].map(([name, task, value, target], icon) => ({ name, task, icon, value: Math.min(target, value), target, earned: value >= target }));
  }

  function mastery(island) {
    const goals = [
      ['Extract five times', island.wins, 5],
      ['Eliminate 100 infected', island.kills, 100],
      ['Earn an S grade', Number(island.score >= 90), 1],
      ['Find all five artifacts', island.finds.length, 5],
      ['Extract without damage', Number(island.flawless > 0), 1]
    ].map(([task, value, target]) => ({ task, value: Math.min(target, value), target, done: value >= target }));
    const mastered = goals.every(g => g.done);
    const progress = goals.reduce((total, g) => total + g.value / g.target, 0) / goals.length;
    return { goals, mastered, percent: mastered ? 100 : Math.min(99, Math.round(progress * 100)) };
  }

  return { missionXP, missions, chooseMission, objective, artifacts, restoreIsland, collect, medals, mastery };
})();

if (typeof module !== 'undefined') module.exports = ZomVoxProgression;
