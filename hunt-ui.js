function createHuntUI({ record, label, clock, url, legacy, sound, save }) {
  const H = ZomVoxHunts;
  const P = H.progress;
  const art = ZomVoxArt;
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

  function openSection(id) {
    for (const button of $('recordNav').children) {
      const target = button.getAttribute('aria-controls');
      button.setAttribute('aria-pressed', String(target === id));
      $(target).hidden = target !== id;
    }
    $('recordPages').scrollTop = 0;
  }

  for (const button of $('recordNav').children) {
    button.onclick = () => openSection(button.getAttribute('aria-controls'));
  }

  function renderMedals() {
    const medals = P.medals(record);
    $('medalTitle').textContent = 'Medals earned · ' + medals.filter(m => m.earned).length + ' / ' + medals.length;
    $('medalList').innerHTML = medals.map((m,i) => `
      <div class="medalRow ${m.earned ? 'earned' : ''}">
        <div class="medalRibbon"><span>${art.medal(i)}</span></div>
        <div class="medalInfo">
          <div><strong>${m.name}</strong><b>${m.earned ? 'Earned' : m.value + ' / ' + m.target}</b></div>
          <span>${m.task}</span>
          <progress aria-label="${m.name}" value="${m.value}" max="${m.target}"></progress>
        </div>
      </div>`).join('');
  }

  function renderJournal() {
    const islands = H.biomes;
    const found = islands.reduce((n,key) => n + record.islands[key].finds.length, 0);
    $('journalTitle').textContent = 'Artifact journal · ' + found + ' / ' + Object.values(P.artifacts).flat().length;
    $('journalList').replaceChildren();
    for (const key of islands) {
      const { finds } = record.islands[key];
      const group = document.createElement('section');
      group.className = 'journalIsland';
      group.innerHTML = `<div class="journalHeading"><strong>${label(key)}</strong><span>${finds.length} / 5</span></div>
        <div class="finds"></div><div class="findCaption" aria-live="polite"></div>`;
      const list = group.querySelector('.finds');
      const caption = group.querySelector('.findCaption');
      P.artifacts[key].forEach(([name, lore], index) => {
        const collected = finds.includes(index);
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.disabled = !collected;
        slot.setAttribute('aria-label', collected ? name : 'Undiscovered artifact ' + (index + 1));
        slot.setAttribute('aria-pressed', 'false');
        slot.innerHTML = art.artifact(key, index, collected);
        slot.onclick = () => {
          const open = slot.getAttribute('aria-pressed') !== 'true';
          for (const other of list.children) other.setAttribute('aria-pressed', String(open && slot === other));
          caption.replaceChildren();
          if (open) {
            const title = document.createElement('strong');
            title.textContent = name;
            caption.append(title, lore);
          }
        };
        list.append(slot);
      });
      if (finds.length) list.children[finds[0]].click();
      $('journalList').append(group);
    }
  }

  function equipCrest() {
    const key = record.crest;
    const crest = $('islandCrest');
    $('recordsButton').querySelector('.rankCrest').style.display = key ? 'none' : '';
    crest.hidden = !key;
    crest.innerHTML = key ? art.crest(key) : '';
    crest.setAttribute('aria-label', key ? label(key) + ' mastery crest' : '');
    for (const button of $('masteryList').querySelectorAll('button')) {
      const active = button.dataset.crest === key;
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? 'Equipped · Remove crest' : 'Equip ' + label(button.dataset.crest) + ' crest';
    }
  }
  equipCrest();

  function renderMastery() {
    const list = $('masteryList');
    list.replaceChildren();
    let total = 0;
    let featured = null;
    let highest = -1;
    for (const key of H.biomes) {
      const { mastered, goals, percent } = P.mastery(record.islands[key]);
      if (mastered) total++;
      const entry = document.createElement('details');
      entry.className = 'islandGoals' + (mastered ? ' mastered' : '');
      entry.innerHTML = `<summary>
        <span class="islandShield">${art.crest(key)}</span>
        <span class="masteryBar"><strong>${label(key)}</strong>
          <progress aria-label="${label(key)} mastery" value="${percent}" max="100"></progress></span>
        <b>${percent}%</b><span class="expand" aria-hidden="true"></span>
      </summary>
      <ul>${goals.map(g => `<li class="${g.done ? 'complete' : ''}">
        <span>${g.task}</span><b>${g.done ? '✓' : g.value + '/' + g.target}</b>
      </li>`).join('')}</ul>`;
      if (mastered) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.crest = key;
        button.onclick = () => {
          record.crest = record.crest === key ? null : key;
          equipCrest();
          save();
        };
        entry.append(button);
      }
      list.append(entry);
      const priority = record.crest === key ? 101 : percent;
      if (priority > highest) {
        highest = priority;
        featured = entry;
      }
    }
    featured.open = true;
    $('masteryTitle').textContent = 'Islands mastered · ' + total + ' / ' + H.biomes.length;
    equipCrest();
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
    $('careerHighlights').textContent = r.sideWins + ' side missions completed · ' +
      r.flawless + ' flawless extractions';
    $('relicProgress').textContent = 'Island records';
    $('islandRows').replaceChildren();
    for (const name of H.biomes) {
      const i = r.islands[name];
      const row = $('islandRows').insertRow();
      for (const value of [label(name), i.wins, i.time ? clock(i.time) : '—', grade(i.score), i.finds.length + '/5']) {
        row.insertCell().textContent = value;
      }
    }
    $('goldOption').hidden = !r.gold;
    $('goldToggle').checked = r.goldOn;
    $('recordNote').textContent = (saved ? 'Records are saved on this device.' : 'Storage unavailable. Records last for this session.') +
      ' Daily Island resets at 00:00 UTC. ' + (legacy ? 'Earlier versions recorded ' + legacy + ' lives separately.' : '');
    renderMedals();
    renderJournal();
    renderMastery();
    openSection('statsPage');
    dialog.showModal();
    window.ZomVoxAnalytics?.track('record_opened');
  }

  function renderHint(hint) {
    $('almostUnlock').hidden = !hint;
    if (!hint) return;
    const { kind, id, item, task, value, target } = hint;
    $('almostIcon').innerHTML = kind === 'skin' ? H.skins.icon(item)
      : kind === 'medal' ? art.medal(id) : art.crest(id);
    $('almostName').textContent = (kind === 'crest' ? label(id) : item.name) + ' ' + kind;
    $('almostTask').textContent = task;
    $('almostCount').textContent = value + '/' + target;
  }

  function result({ result: r, news, rewards, medals, mastered, finishes, hint }) {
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
    report.scrollTop = 0;
    $('huntDecisionOverlay').querySelector('.briefingTopline').textContent = r.won ? 'Extraction complete' : 'Signal lost';
    $('gradeStamp').classList.toggle('failed', !r.won);
    $('gradeStamp').textContent = r.grade;
    $('gradeTitle').textContent = r.title + ' · ' + r.score + '/100';
    $('reportIsland').textContent = (isDaily ? 'Daily · ' : '') + name + (streak ? ' · ' + streak + ' day streak' : '');
    $('recordNews').textContent = saved ? news.join(' · ') : 'Session only · Storage unavailable';
    grid('resultStats', stats);
    const honors = r.badges.map(b => b === 'Deadeye' ? 'Sharp aim' : b === 'Untouchable' ? 'No damage' : b);
    if (r.crates) honors.push(r.crates + (r.crates === 1 ? ' crate' : ' crates'));
    $('commendations').textContent = honors.join(' · ');
    $('unlocks').replaceChildren();
    function unlock(icon, text) {
      const item = document.createElement('span');
      item.innerHTML = icon;
      item.append(text);
      $('unlocks').append(item);
      honors.push(text);
    }
    if (r.relic) unlock(art.artifact(r.biome, r.artifact, true),
      (r.newFind ? 'New · ' : '') + P.artifacts[r.biome][r.artifact][0]);
    for (const medal of medals) unlock(art.medal(medal.icon), medal.name + ' medal');
    if (mastered) unlock(art.crest(r.biome), label(r.biome) + ' crest unlocked');
    for (const finish of finishes) unlock(H.skins.icon(finish), finish.name + ' skin unlocked');
    renderHint(hint);
    const goal = P.objective(r);
    $('sideResult').hidden = !goal;
    if (goal) {
      const detail = goal.done ? 'Complete · +' + rewards.sideXP + ' XP'
        : goal.task + (goal.target > 1 ? ' · ' + goal.progress + '/' + goal.target : ' · Missed');
      $('sideResult').textContent = goal.name + ' · ' + detail;
      $('sideResult').classList.toggle('complete', goal.done);
    }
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
    const totalXP = base + rewards.sideXP;
    $('earnedXP').textContent = '+' + totalXP + ' XP' + (promoted ? ' · Rank up' : '');
    $('earnedRank').textContent = rankLabel(rank);
    $('earnedMeter').value = rank.progress;
    $('chainMessage').textContent = length
      ? 'Chain ' + length + ' · ' + factor(length) + ' XP · +' + bonus + ' bonus. Bank or risk ' + record.pendingXP + ' XP.'
      : lost ? 'Chain ended · ' + lost + ' bonus XP lost'
      : firstDaily ? 'Includes 50 XP for your first daily win'
      : rank.remaining + ' XP until the next level';
    $('scoreInfo').textContent += ' XP = 2 per infected + 5 per crate + grade points.' +
      (isDaily ? ' First daily win adds 50 XP.' : ' Each extraction adds 25% up to 2×. Only the bonus is at risk.');
    $('scoreInfo').textContent += ' Completing the optional mission adds ' + P.missionXP +
      ' XP outside the multiplier. Skipping it never lowers your grade.';
    const lines = [isDaily ? 'ZomVox Daily · ' + H.dateLabel(r.day) : 'ZomVox · Frontier Hunt',
      name + ' · Grade ' + r.grade + ' · ' + r.score + '/100',
      stats.map(([key,value]) => key + ' ' + value).join(' · '), honors.join(' · '),
      rankLabel(rank) + ' · +' + totalXP + ' XP',
      goal?.done ? goal.name + ' · +' + rewards.sideXP + ' XP' : '',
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
    const shared = method => window.ZomVoxAnalytics?.track('share', { method, content_type: 'hunt_result' });
    if (navigator.share) {
      try { await navigator.share({text}); shared('native'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      shared('clipboard');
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
