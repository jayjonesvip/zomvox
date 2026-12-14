function createHuntUI({ record, label, clock, url, legacy, sound }) {
  const H = ZomVoxHunts;
  const $ = id => document.getElementById(id);
  const dialog = $('records');
  const daily = $('dailyHunt');
  const report = $('huntReport');
  let shareText = '';
  let saved = true;
  let noticeUntil = 0;

  const factor = length => H.multiplier(length).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + '×';
  const rankLabel = rank => 'Level ' + rank.level + ' · ' + rank.name;

  function nextLevel(xp, rank) {
    const next = H.rank(xp + rank.remaining);
    const label = next.name === rank.name ? 'level ' + next.level : next.name;
    return rank.remaining.toLocaleString() + ' XP to ' + label;
  }

  function menu() {
    const rank = H.rank(record.xp);
    $('recordsButton').dataset.rank = rank.name;
    $('menuRank').textContent = rankLabel(rank);
    $('menuXP').textContent = record.xp.toLocaleString() + ' total XP';
    $('menuRankFill').style.width = (rank.progress * 100) + '%';
    if (performance.now() >= noticeUntil) {
      $('menuNext').textContent = nextLevel(record.xp, rank);
    }
    const now = Date.now();
    const day = H.dayAt(now);
    const island = H.daily(day);
    const best = record.days[day];
    const streak = H.streak(record, day);
    const remaining = Math.ceil(((day + 1) * H.DAY - now) / 1000);
    const countdown = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
      .map(n => String(n).padStart(2,'0')).join(':');
    const status = best ? 'Best ' + H.gradeOf(best.score) + ' · ' + clock(best.time) : island.goal + ' infected';
    $('dailyDetails').textContent = label(island.biome) + ' · ' + status;
    $('dailyClock').textContent = (streak ? streak + ' day streak' : 'Resets in') + '\n' + countdown;
    daily.title = 'New island at midnight UTC. Unlimited attempts. Best score wins, then fastest time.';
  }

  function grid(id, entries) {
    const target = $(id);
    target.replaceChildren();
    for (const [name, value] of entries) {
      const item = document.createElement('div');
      const b = document.createElement('b');
      b.textContent = value;
      item.append(b, name);
      target.append(item);
    }
  }

  function records() {
    const r = record;
    const rank = H.rank(r.xp);
    $('rankName').textContent = rankLabel(rank);
    $('rankXP').textContent = r.xp.toLocaleString() + ' total XP';
    $('rankMeter').value = rank.progress;
    $('rankDetail').textContent = nextLevel(r.xp, rank) +
      ' · Best extraction chain ' + r.bestChain;
    const pct = (n, total) => total ? Math.round(100 * n / total) + '%' : '—';
    const grade = score => score ? H.gradeOf(score) : '—';
    const islands = Object.values(r.islands);
    const visited = islands.filter(i => i.wins || i.visited).length;
    grid('recordTotals', [
      ['Hunts', r.runs], ['Extracted', r.wins], ['Success', pct(r.wins, r.runs)],
      ['Infected', r.kills], ['Headshots', r.headshots], ['Accuracy', pct(r.hits, r.shots)],
      ['Play time', Math.floor(r.seconds / 3600) + 'h ' + Math.floor(r.seconds / 60) % 60 + 'm'],
      ['Crates', r.crates], ['Islands', visited + '/' + islands.length]
    ]);
    grid('recordBests', [
      ['Fastest', r.bestTime ? clock(r.bestTime) : '—'], ['Grade', grade(r.bestScore)],
      ['Accuracy', r.wins ? r.bestAccuracy + '%' : '—'], ['Kill streak', r.bestCombo],
      ['Win streak', r.bestWins], ['Perfect runs', r.perfect],
      ['Daily streak', H.streak(r)], ['Best daily streak', r.bestDaily], ['Dailies won', Object.keys(r.days).length]
    ]);
    $('relicProgress').textContent = 'Island relics · ' + islands.filter(i => i.relic).length + '/' + islands.length;
    $('islandRows').replaceChildren();
    for (const name of H.biomes) {
      const i = r.islands[name];
      const row = $('islandRows').insertRow();
      for (const value of [label(name), i.wins, i.time ? clock(i.time) : '—', grade(i.score), i.relic ? '◆' : '◇']) {
        row.insertCell().textContent = value;
      }
      row.lastChild.setAttribute('aria-label', i.relic ? 'Found' : 'Missing');
    }
    $('goldOption').hidden = !r.gold;
    $('goldToggle').checked = r.goldOn;
    $('recordNote').textContent = (saved ? 'Records are saved on this device.' : 'Storage unavailable. Records last for this session.') +
      ' Daily Island resets at 00:00 UTC. ' + (legacy ? 'Earlier versions recorded ' + legacy + ' lives separately.' : '');
    dialog.showModal();
    $('recordPages').scrollTop = 0;
  }

  function result(r, news, rewards) {
    const isDaily = r.day !== null;
    const name = label(r.biome) + ' Island';
    const streak = isDaily ? H.streak(record, r.day) : 0;
    const stats = [
      ['Infected', r.kills], ['Headshots', r.headshots], ['Accuracy', r.shots ? r.accuracy + '%' : '—'],
      ['Time', clock(r.seconds)], ['Damage', r.damage], ['Revives', r.revives]
    ];
    report.hidden = false;
    $('huntDecisionOverlay').classList.add('hasReport');
    $('huntDecisionOverlay').classList.toggle('canBank', !!rewards.length);
    $('huntDecisionOverlay').querySelector('.huntDecisionCard').scrollTop = 0;
    $('huntDecisionOverlay').querySelector('.briefingTopline').textContent = r.won ? 'Extraction complete' : 'Signal lost';
    $('gradeStamp').classList.toggle('failed', !r.won);
    $('gradeStamp').textContent = r.grade;
    $('gradeTitle').textContent = r.title + ' · ' + r.score + '/100';
    $('reportIsland').textContent = (isDaily ? 'Daily · ' : '') + name + (streak ? ' · ' + streak + ' day streak' : '');
    $('recordNews').textContent = saved ? news.join(' · ') : 'Session only · Storage unavailable';
    grid('resultStats', stats);
    const honors = [...r.badges];
    if (r.crates) honors.push(r.crates + (r.crates === 1 ? ' crate' : ' crates'));
    if (r.relic) honors.push(label(r.biome) + ' relic');
    $('commendations').textContent = honors.join(' · ');
    $('scoreInfo').hidden = $('copyResult').hidden = true;
    $('scoreButton').setAttribute('aria-expanded','false');
    const [win, accuracy, headshots, health, speed, revive] = r.points;
    $('scoreInfo').textContent = r.won
      ? 'Extraction ' + win + '/40 · Accuracy ' + accuracy + '/15 · Headshot rate ' + headshots +
        '/15 · Health ' + health + '/15 · Speed ' + speed + '/10 · No revives ' + revive +
        '/5. Full speed points within ' + clock(30 + 5 * r.goal) + '.'
      : 'Extract to earn points. Reviving keeps the hunt and its statistics going.';
    const rank = H.rank(record.xp);
    const { base, length, bonus, firstDaily, lost, promoted } = rewards;
    $('earnedXP').textContent = '+' + base + ' XP' + (promoted ? ' · Rank up' : '');
    $('earnedRank').textContent = rankLabel(rank);
    $('earnedMeter').value = rank.progress;
    $('chainMessage').textContent = length
      ? 'Chain ' + length + ' · ' + factor(length) + ' XP · +' + bonus + ' bonus. Bank or risk ' + record.pendingXP + ' XP.'
      : lost ? 'Chain ended · ' + lost + ' bonus XP lost'
      : firstDaily ? 'Includes 50 XP for your first daily win'
      : rank.remaining + ' XP until the next level';
    $('scoreInfo').textContent += ' XP = 2 per infected + 5 per crate + grade points.' +
      (isDaily ? ' First daily win adds 50 XP.' : ' Each extraction adds 25% up to 2×. Only the bonus is at risk.');
    const lines = [isDaily ? 'ZomVox Daily · ' + H.dateLabel(r.day) : 'ZomVox · Frontier Hunt',
      name + ' · Grade ' + r.grade + ' · ' + r.score + '/100',
      stats.map(([key,value]) => key + ' ' + value).join(' · '), honors.join(' · '),
      rankLabel(rank) + ' · +' + base + ' XP',
      length ? 'Extraction chain · ' + length + ' · ' + factor(length) : '',
      streak ? 'Daily streak · ' + streak : '', url()];
    shareText = lines.filter(Boolean).join('\n');
    $('shareResult').textContent = 'Share result';
    $('huntAccept').textContent = isDaily ? 'Retry daily' : length ? 'Next island · ' + factor(length + 1) : 'New hunt';
    $('huntDecline').textContent = length ? 'Bank & exit' : 'Return to base';
  }

  $('scoreButton').onclick = () => {
    $('scoreInfo').hidden = !$('scoreInfo').hidden;
    $('scoreButton').setAttribute('aria-expanded', String(!$('scoreInfo').hidden));
    if (!$('scoreInfo').hidden) $('scoreInfo').scrollIntoView({block:'nearest'});
  };
  $('shareResult').onclick = async () => {
    const text = shareText;
    if (navigator.share) {
      try { await navigator.share({text}); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      $('shareResult').textContent = 'Copied';
    } catch {
      const box = $('copyResult');
      box.value = text;
      box.hidden = false;
      box.select();
    }
  };
  $('recordsButton').onclick = () => { sound('confirm'); records(); };
  $('recordsClose').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  menu();
  setInterval(() => {
    if (!document.hidden && $('menu').style.display !== 'none' && !daily.hidden) menu();
  }, 1000);
  return {
    menu, result,
    bankNotice(message) {
      noticeUntil = performance.now() + 3000;
      $('menuNext').textContent = message;
    },
    setSaved(ok) { saved = ok; },
    clear() {
      report.hidden = true;
      $('huntDecisionOverlay').querySelector('.briefingTopline').textContent = 'Mission Command';
      $('huntDecisionOverlay').classList.remove('hasReport','canBank');
    }
  };
}
