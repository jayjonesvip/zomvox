// Small traces of earlier visitors, drawn with the nearby ground cover.
// All parts fit on a single supporting tile, under half a block tall.
function buildRemnant(arr,kind,x,y,z,turn,shade,pushBox) {
  const wood=4, burnt=68, clay=63, cream=60, iron=64, black=99, red=8, teal=58, paper=40;
  function box(u,h,v,w,height,d,color) {
    const dx = turn===0 ? u : turn===1 ? -v : turn===2 ? -u : v;
    const dz = turn===0 ? v : turn===1 ? u : turn===2 ? -v : -u;
    if (turn%2) [w,d]=[d,w];
    pushBox(arr,x+.5+dx-w/2,y+h,z+.5+dz-d/2,w,height,d,color+shade*.68);
  }
  if (kind === 'forest') {
    // Cold fire ring with a forgotten enamel mug.
    box(-.05,0,-.04,.56,.022,.54,27);
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4;
      box(-.05+.31*Math.cos(a),0,-.04+.31*Math.sin(a),.177,.11+.026*(i%3),.184,i%2?22:54);
    }
    box(-.06,.022,-.07,.4,.081,.105,burnt);
    box(.04,.103,-.05,.086,.078,.38,28);
    box(.325,0,.32,.145,.15,.14,teal);
    box(.325,.15,.32,.15,.016,.15,cream);
    box(.325,.166,.32,.115,.006,.115,black);
    box(.42,.06,.32,.06,.06,.044,teal);
  } else if (kind === 'swamp') {
    // A faded life ring caught on a few broken dock boards.
    for (let i=-1;i<=1;i++) box(.04*i,0,i*.208,.88-.14*Math.abs(i),.052,.195,i===1?28:wood);
    for (const s of [-1,1]) {
      box(s*.28,.052,0,.138,.12,.408,clay);
      box(0,.052,s*.28,.408,.12,.138,clay);
      box(s*.28,.052,0,.146,.125,.106,cream);
      box(0,.052,s*.28,.106,.125,.146,cream);
      for (const t of [-1,1]) box(s*.22,.052,t*.22,.14,.119,.14,clay);
    }
  } else if (kind === 'dunes') {
    // Broken, painted terracotta with one handle and scattered shards.
    box(-.105,0,-.06,.34,.08,.34,red);
    box(-.105,.08,-.06,.46,.14,.46,clay);
    box(-.105,.22,-.06,.47,.042,.47,cream);
    box(-.105,.262,-.06,.4,.06,.4,teal);
    box(-.105,.322,-.06,.31,.084,.31,clay);
    box(-.105,.406,-.06,.225,.045,.225,red);
    box(-.105,.451,-.06,.16,.006,.16,28);
    box(-.38,.17,-.06,.083,.195,.083,clay);
    box(-.31,.34,-.06,.17,.052,.083,clay);
    box(.28,0,.15,.14,.047,.1,red);
    box(.13,0,.32,.19,.051,.085,clay);
    box(.38,0,-.18,.11,.056,.16,cream);
  } else if (kind === 'tundra') {
    // A snapped sled runner and a striped scarf trailing into the snow.
    for (const s of [-1,1]) {
      box(0,0,s*.23,s<0?.63:.94,.075,.056,iron);
      box(.38,.068,s*.23,.15,.075,.068,red);
      box(0,.075,s*.23,.71,.07,.072,red);
    }
    for(let i=-2;i<=2;i++) box(i*.152,.145,0,.135,.052,.59,wood);
    box(-.18,.197,.02,.172,.036,.65,red);
    box(-.18,.015,.34,.172,.21,.041,red);
    box(-.18,0,.404,.17,.03,.135,red);
    for(const v of [-.21,-.12,.17]) box(-.18,.233,v,.172,.009,.038,cream);
    box(.24,.197,-.12,.26,.053,.31,31);
  } else if (kind === 'ashlands') {
    // A burned cart wheel with a scorched hub and missing spokes.
    for(const s of [-1,1]) {
      box(s*.38,0,0,.084,.09,.56,iron);
      box(0,0,s*.38,.56,.09,.084,iron);
      for(const t of [-1,1]) box(s*.302,0,t*.302,.127,.087,.127,clay);
    }
    box(0,.016,0,.68,.074,.082,burnt);
    box(0,.018,-.12,.081,.071,.46,28);
    box(0,0,0,.198,.158,.198,iron);
    box(0,.158,0,.108,.032,.108,clay);
    box(.12,0,.214,.07,.081,.158,wood);
  } else if (kind === 'rocky') {
    // A trail cairn and part of a route map weighed down by a pebble.
    box(-.1,0,-.1,.68,.105,.45,22);
    box(-.16,.105,-.084,.52,.109,.382,54);
    box(-.09,.214,-.12,.38,.084,.28,cream);
    box(-.12,.298,-.11,.295,.105,.219,22);
    box(-.09,.403,-.105,.18,.07,.155,clay);
    box(.12,0,.305,.54,.017,.276,paper);
    box(.05,.017,.302,.24,.005,.032,red);
    box(.16,.017,.26,.035,.005,.081,red);
    box(.26,.017,.224,.17,.005,.027,red);
    box(-.077,.017,.34,.124,.072,.127,iron);
  } else {
    // Open luggage with a folded shirt, brass catches and a loose ticket.
    box(0,0,.075,.76,.14,.465,28);
    box(0,.14,.075,.78,.036,.48,wood);
    box(0,.176,.075,.686,.013,.383,cream);
    box(0,.023,-.198,.77,.426,.084,28);
    box(0,.192,-.15,.68,.219,.023,cream);
    box(0,.241,-.135,.68,.032,.014,wood);
    for (const s of [-1,1]) box(.27*s,.097,.32,.068,.079,.028,13);
    box(0,.08,.337,.175,.039,.055,iron);
    box(-.12,.189,.06,.305,.069,.32,teal);
    box(-.12,.258,.05,.305,.009,.055,cream);
    box(.171,.189,.02,.211,.076,.264,red);
    box(.319,0,.411,.206,.012,.105,paper);
    box(.388,.012,.411,.023,.006,.105,teal);
  }
}
if (typeof module !== 'undefined') module.exports = buildRemnant;
