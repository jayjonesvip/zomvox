// Cosmetic finishes. Preview, miniature icons and gameplay share this palette.
function createSkinCollection(rank) {
  const list = [
    { id: 'graphite', name: 'Graphite', task: 'Original issue', target: 0, count: () => 0,
      colors: ['#494949','#939393','#bdbdbd','#777777','#ffffff'], edge: '#858585' },
    { id: 'frontier', name: 'Frontier', task: 'Extract once', target: 1, count: r => r.wins,
      colors: ['#303d4a','#738a99','#f5f7e3','#ff6e0d','#1ffae3'], edge: '#00a6ac' },
    { id: 'arctic', name: 'Arctic White', task: 'Extract from Tundra', target: 10, count: r => r.islands.tundra.wins,
      colors: ['#527697','#adcce2','#f9fdff','#73c5ff','#85daff'], edge: '#327bff' },
    { id: 'rust', name: 'Desert Rust', task: 'Extract from Dustfield', target: 10, count: r => r.islands.dustfield.wins,
      colors: ['#754136','#c37c50','#eaab6a','#d34b1e','#ffae42'], edge: '#ff541a' },
    { id: 'toxic', name: 'Toxic Green', task: 'Destroy toxic barrels', target: 50, count: r => r.barrels,
      colors: ['#304239','#92aa38','#b3ed27','#ffc02c','#71ff42'], edge: '#00bf46' },
    { id: 'obsidian', name: 'Obsidian', task: 'Reach level 20', target: 20, count: r => rank(r.xp).level,
      colors: ['#2c2442','#7455aa','#483263','#bc74ff','#df8aff'], edge: '#9136ff' },
    { id: 'gold', name: 'Gold', task: 'Earn S grades', target: 25, count: r => r.sGrades,
      colors: ['#68411e','#ffdc67','#ffc22d','#fff1a0','#ffdf54'], edge: '#f79510' },
    { id: 'infected', name: 'Infected', task: 'Eliminate infected', target: 5000, count: r => r.kills,
      colors: ['#482333','#c2394b','#943442','#91df36','#caff38'], edge: '#84be09' }
  ];
  const get = id => list.find(s => s.id === id) || list[0];
  const owned = (record, skin) => skin.count(record) >= skin.target;
  const collected = record => list.filter(skin => owned(record, skin));
  const selected = (record, id) => owned(record, get(id)) ? get(id) : list[0];

  function icon(skin) {
    const [dark, trim, panel, stripe, glow] = skin.colors;
    return `<svg aria-hidden="true" viewBox="0 0 48 24" shape-rendering="crispEdges">
      <path fill="${skin.id === 'graphite' ? '#101010' : '#071016'}" d="M1 6h4V4h5V2h10v2h12V2h7v2h6v2h2v7h-3v2h-4v7h-9v-7H7v-2H1z"/>
      <path fill="${dark}" d="M2 7h41v6H2zM33 14h6v7h-6zM10 3h9v2h-9zM34 3h4v2h-4z"/>
      <path fill="${panel}" d="M9 5h11v8H9zM31 5h11v9H31z"/>
      <path fill="${trim}" d="M9 5h11v2H9zM31 5h11v2H31zM4 7h2v5H4zM34 16h5v2h-5z"/>
      <path fill="${stripe}" d="M6 5h3v9H6zM41 5h3v9h-3zM20 11h10v2H20zM34 19h5v2h-5z"/>
      <path fill="${dark}" d="M9 8h11v5H9zM33 9h6v3h-6z"/>
      <path fill="${glow}" d="M11 9h7v2h-7zM22 5h7v4h-7zM45 7h1v4h-1z"/>
      <path fill="white" opacity=".5" d="M22 5h7v1h-7zM31 5h10v1H31z"/>
    </svg>`;
  }

  return { list, get, owned, collected, selected, icon };
}

if (typeof module !== 'undefined') module.exports = createSkinCollection;
