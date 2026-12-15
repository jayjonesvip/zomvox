// Original pixel sprites for Survivor Record. Spaces are transparent.
// The same outline becomes a silhouette until the artifact is discovered.
const ZomVoxArt = (() => {
  const palette = {
    w:'#fff7d4', y:'#ffd45b', o:'#e48a36', b:'#8b4b2e', k:'#182638', s:'#708697',
    l:'#c9dfdb', t:'#39d9c3', a:'#89edff', c:'#3189bf', g:'#a4e34d', f:'#35845d',
    r:'#ef5545', p:'#c084eb', v:'#7946ac'
  };
  const sprites = {
    forest: [
      '    yy/  yyggyy/yyggffggyy/ygggwwgggy/ygfwwwgfgy/yfwwwwwffy/yfffwwfffy/ yyfbbfyy/   yyyy',
      ' bb    bb/boobbbboob/boyooooyob/ boooooob/ bokookob/ booyyoob/ boykkyob/  byyyyb/   bbbb',
      '   ssss/  s    s/  ssssss/ slllllls/  koyyok/  kywwyk/  kywwyk/  koyyok/ ssssssss/ kkkkkkkk',
      ' bbbbbbbb/blyyyyyyyb/blowwwwyob/blowffwyob/blowffwyob/blowwwwyob/bloroooobb/bloroooobb/bwwrwwwwlb/ bbrbbbbbb',
      '    f  g/  gyfgg/   yoyy/  yboyyo/ oyoyboo/ yboyoyob/  yoyobob/  oyobob/   obob/    bb'
    ],
    dunes: [
      '   yyyy/ yywwwyy/ ywyooyyo/ywyoyyoyyo/ywoyyyyoyo/ywoyyyyoyo/yyoyyyoyyo/ yyooyyyo/ oyyyyyoo/   oooo',
      '   yyyy/    cc/ oyaaaayo/ o acac o/ oyccccyo/  ayyyyc/  caaacc/  cccccc/   cccc/   yyyy',
      '    yy/ y oooo y/  ytttty/ ytaattcy/  cccccy/yyattyttyy/  attctc/ ycttctcy/ y cccc y/    yy',
      ' yyyyyyyy/ boooooob/  a    c/  ayyyyc/   ayyc/    yc/   a  c/  a yy c/  ayyyyc/ yyyyyyyy',
      'yyyyyyyyyy/yacccccccy/ycaatttacy/ycttwwttcy/yctwwwwtcy/yctwwwwtcy/ycttwwttcy/ycattttacy/ycccccccyy/yyyyyyyyyy'
    ],
    rocky: [
      '   llll/ slllllls/ssllllllss/sssbobssss/   bob/   bob/   bob/   bob/   bob/   bbb',
      '    a/   waw/   wac  a/ a wac waw/wacwac wac/wacwacttac/ catacatc/ cctccctc/  ssssss',
      '   oyyy/  owwyyyo/ owyssyyyo/ oyyllyyyo/ oyyssyyyo/oooooooooo/yyyyyyyyyy/  bbbbbb',
      '   llll/ llwwwlll/ lwssssswl/lwsllwwlsl/lwslsswlsl/lwslwwwlsl/ lwsssssl/  lwwwwll/    sssll/      ll',
      ' l/ lrrrrrrr/ lryyrr/ lryyyyr/ lryyrrrr/ lrrrrrrr/ s/ s/ s/ s'
    ],
    swamp: [
      ' gwg  gwg/ gkgffgkg/gggggggggf/fgwwwwwwgf/ fggggggf/ggfyyyyfgg/gffyyyyffg/ ffggggff/ggf    fgg',
      '    l/    l/   rr/  rrrr/  wwww/  wwww/   ss/    k/    k/   yy',
      '  oooooo/  bbbbbb/ allllllc/ a g  y c/ a   g  c/ a y  g c/ a  g   c/ a    y c/ attttttc/  cccccc',
      '        yy/       oyo/      oyk/     oyy/    kyk/   oyy/  kyy/ oyy/oyo/yo',
      '   tttt/ ttwwttt/ twcccctt/ttccwwcctt/tcwwwwwwct/tcwwwwwwct/ttcwwwwctt/ tccccctt/  tttttt'
    ],
    ashlands: [
      '      p/     ppv/    ppvv/   pppvk/  pppvvk/  ppvvvk/ ppvvvkk/ pvvvkk/  vvvkk/   kkk',
      '  ssssss/ ssllllss/ slssssls/kkrrkkrrkk/kskksskkss/ sslyylss/  klyylk/  skkkks/   ssss',
      '   oooo/   bbbb/   l  l/  l    s/ l  y   s/ l ryy  s/ lrooyrrs/ lrrrooos/  ssssss',
      '    yy/   yyyy/  yooooo/  yyyooo/  yyyooo/  yyyooo/ yoyyyooo/yyyyyyyyyy/    oo',
      '  ss  ss/  ls  lk/ sssssssk/ lkksskkk/ srrksrrk/ ssskkssk/  skkkks/  skssks/ sskkkkss/ kkkkkkkk'
    ],
    tundra: [
      '  llllll/ lwwwwwwl/ssaaacaaas/kaawaccaak/kaaccccaak/ sccssccs/  ss  ss',
      '   aaaa/  awwwaa/  wwaaac/  walccc/  aacccc/  ssssss/  waaacc/  wwaacc/  waaccc/   cccc',
      '    rrrr/   rrrrrr/   rrwrrr/ r rwwwrr/ rrrrwrrr/ rrrrrrrr/  rrrrrrr/   rrrrr/   wwww/   llll',
      '        wy/       yo/  ss  yo/  ll yyy/   oyy yo/  oyy  yo/ oyyy  yo/oy  yyyyyo/  oooooo',
      '  aaaaaa/ awrrrrac/ arrrwrac/ arrbrrac/ a rrr ac/ ag f  ac/ a gf gac/ a  fg ac/  aaaaac'
    ],
    dustfield: [
      'ww      ww/yyyy  yyyy/ oyyaayyo/  oyccyo/   oyyo/    oo',
      '   yy/   oo/  yyyyyy/ ywttktty/oyttrrttyo/oytrrkttyo/oyttklltyo/ ytktttty/  yyyyyy/   oooo',
      '  ssssss/ s      s/ orrrrrro/rorrrrrror/royyyyyyor/rokkkkkkor/rorrrrrror/ oooooooo',
      '  yyyy/ yy  yy/ yy  yy/  yyyy/   yo/   yyy/   yo/   yyyy/   oo',
      'wwwwwwwwww/waaaaaayrw/wacyyyayrw/wccyyccwww/wggccffflw/wooooooobw/wwwwwwwwww'
    ]
  };
  const emblems = {
    forest: '    g/   ggg/  ggggf/   ggf/  ggggf/ ggggfff/   gff/ ggggfff/gggggffff/   yyy',
    dunes: '   yyy/  yyyyy/  yyyyy/   yyy/      ooo/   oooooo/ yyyyyooo/yyyyyyyyy',
    rocky: '    w/   www/  wwlww/  llsll  w/ lllssslwl/llssssslll/ssssssssss',
    swamp: '  g   g/  gg gg/  fg gf/   ggf/    f/ttt   ttt/  ttttt/ttt   ttt',
    ashlands: '    y/    yy/  r oyo/  royyo r/ royyyoor/ royyyoor/ roooyoor/  rrorrr/   rrrr',
    tundra: '    w/ a  a  a/  a a a/   aaa/wwaawaaww/   aaa/  a a a/ a  a  a/    w',
    dustfield: '    w/    w/   ywy/  yywyy/yyywwwyyy/    w/    w/   ywy/  yywyy'
  };
  const insignia = [
    '   w/  www/  www/ wwwww/wwwwwww/wwwwwww/ wwwww',
    '   w/w  w  w/wwwwwww/ wwwww/   w/  www',
    '  www/ w   w/w     w/w  w  w/w     w/ w   w/  www',
    '   w/  www/   w/  www/ wwwww/wwwwwww',
    '  ww ww/ w  ww/ w ww w/  ww w/ ww  w/ww ww',
    ' wwwww/wwwwwww/w  w  w/w  w  w/www www/ wwwww/ w w w',
    'wwwwwww/wwwwww /www  ww/ w  ww/ wwwww/  www/   w',
    '   w/   w/wwwwwww/ wwwww/  www/ ww ww/ w   w'
  ];

  // Coalesce adjacent pixels of a color into a single SVG path.
  function pixels(sprite, shadow = false, ink = '') {
    const rows = sprite.split('/');
    const width = Math.max(...rows.map(row => row.length));
    const paths = new Map();
    rows.forEach((row, y) => {
      for (const run of row.matchAll(/([a-z])\1*/g)) {
        const fill = shadow ? '#415655' : ink || palette[run[1]];
        const n = run[0].length;
        paths.set(fill, (paths.get(fill) || '') + 'M' + run.index + ' ' + y + 'h' + n + 'v1h-' + n + 'z');
      }
    });
    return '<svg aria-hidden="true" viewBox="0 0 ' + width + ' ' + rows.length + '" shape-rendering="crispEdges">' +
      [...paths].map(([fill,d]) => '<path fill="' + fill + '" d="' + d + '"/>').join('') + '</svg>';
  }

  const artifact = (name, i, found) => pixels(sprites[name][i], !found);
  const crest = name => pixels(emblems[name]);
  const medal = i => pixels(insignia[i], false, 'currentColor');
  // Small reward emblems use the same pixel grid as the journal.
  const rewards = {
    quickReload: '  aaaaa/ aawwwaa / aa   aa /a     aaa/       a/ a/aaa     a/ aa   aa / aawwwaa /  aaaaa',
    doubleMag: '  aaaaaa/ awwwwwa/ aaaaaca/ ccccccc/       /  aaaaaa/ awwwwwa/ aaaaaca/ ccccccc',
    premiumGrip: '    waw/   waaww/  waaacaw/ waacccca/wacccccca/ accccca/  accca/   aca/    a',
    hairTrigger: '     waa/    waa/   waa/  waaaaa/  aaaaac/     ac/    ac/   ac/  c',
    fleetFeet: '      aaa/  ww  aaa/     waac/ www waac/     waaaa/  ww waaaaa/    aaaaaac/    ccccccc',
    rapidRecovery: '   aaa/   awa/   awa/aaaawaaaa/awwwwwwwa/aaawwwaaa/   awa/   awa/   aaa',
    ammoBelt: ' a  a  a/awaawaawa/awaawaawa/acaacaaca/acaacaaca/acaacaaca/ c  c  c /aaaaaaaaa/ccccccccc',
    blastPack: 'a   a   a/ a     a/   aaa/  awwwa/aaawwawaa/  awwwa/   aaa/ a     a/a   a   a',
    ammo: ' g  g  g/ gw gw gw/gwggwggwg/ggggggggg/gfggfggfg/fffffffff/ggggggggg',
    c4: '    yy/   yyyy/  yywwyy/ yywoowyy/yywoooowyy/ yywoowyy/  yywwyy/   yyyy/    yy',
    health: ' rr   rr/rrrr rrrr/rwwrrrrrr/rwrrrrrrr/ rrrrrrr/  rrrrr/   rrr/    r',
    crate: ' yyyyyyy/yoooooooy/yyyyyyyyy/bbbwwwbbb/oooyyyooo/ooobbbboo/booooooob/bbbbbbbbb',
    legendary: '   yy/   ww/  ywwy/yywwwwyy/ yywwyy/  ywwy/   yy/   oo',
    streak: '    y/   yyy/  yyoyy/ yyoooyy/yyyo oyyy/    y/   yyy/  yyoyy/ yyoooyy/yyyo oyyy',
    mission: '      gg/     gwg/    gwg/g  gwg/gwgwg/ gwg/  g',
    notice: '  aa/  aa/  aa/  aa/  aa/    /  aa'
  };
  const reward = key => pixels(rewards[key] || rewards.notice);
  return { artifact, crest, medal, reward };
})();
