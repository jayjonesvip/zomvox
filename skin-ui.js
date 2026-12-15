function createSkinUI({ dialog, stage, canvas, blaster, record, save, sound, reloadDuration }) {
  const skins = ZomVoxHunts.skins;
  const $ = id => document.getElementById(id);
  const gallery = $('skinGallery');
  const equip = $('equipSkin');
  const spin = $('spinToggle');
  const reload = $('previewReload');
  const reloadLabel = reload.querySelector('span');
  const home = $('skinButton');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const lock = '<svg class="skinLock" viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 1 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/><path fill="currentColor" fill-rule="evenodd" d="M1 7h14v10H1zM7 10h2v4H7z"/></svg>';
  let selected, spinning, drag, lastTime, saved = true;
  let yaw, pitch;

  function refresh() {
    const skin = skins.selected(record, record.skin);
    $('skinIcon').innerHTML = skins.icon(skin);
    // Browsing a locked finish only changes the preview model.
    const hud = document.documentElement.style;
    const glow = skin.colors[4];
    hud.setProperty('--energy', glow);
    hud.setProperty('--energy-edge', skin.edge);
    hud.setProperty('--energy-halo', glow + '80');
    hud.setProperty('--energy-fade', skin.edge + '38');
    home.setAttribute('aria-label', 'Skins · ' + skin.name + ' equipped');
    blaster.setFinish(skin);
  }

  let reloadStart = null;
  function stopPreview() {
    if (reloadStart === null) return;
    reloadStart = null;
    reload.removeAttribute('aria-disabled');
    reload.style.removeProperty('--progress');
    reloadLabel.textContent = 'Preview reload';
  }
  reload.onclick = () => {
    if (reloadStart !== null) return;
    reloadStart = performance.now() / 1000;
    window.ZomVoxAnalytics?.track('skin_preview_reload', { skin_id: selected.id });
    reload.setAttribute('aria-disabled', 'true');
    reloadLabel.textContent = 'Reloading…';
    sound('reloadStart');
  };

  function inspect(skin, gift = null) {
    $('skinTitle').textContent = gift?.fresh ? 'Skin unlocked!' : 'Blaster skins';
    if (skin !== selected) stopPreview();
    selected = skin;
    blaster.setFinish(skin);
    const owned = skins.owned(record, skin);
    const equipped = skin.id === record.skin;
    const count = skin.count(record);
    for (const tile of gallery.querySelectorAll('button')) {
      const active = tile.dataset.id === record.skin;
      tile.setAttribute('aria-pressed', String(tile.dataset.id === skin.id));
      tile.classList.toggle('equipped', active);
      tile.setAttribute('aria-label', tile.dataset.name + (active ? ' · Equipped' : tile.classList.contains('locked') ? ' · Locked' : ''));
    }
    dialog.style.setProperty('--finish', skin.colors[4]);
    $('skinName').textContent = skin.name;
    $('skinGoal').textContent = !owned
      ? skin.task + ' · ' + count.toLocaleString() + ' / ' + skin.target.toLocaleString()
      : equipped ? (saved ? 'Equipped for all hunts' : 'Equipped for this session') : 'In your collection';
    if (gift) {
      $('skinGoal').textContent = !saved ? 'Gift · This session only'
        : gift.fresh ? 'Gift added to your collection' : equipped ? 'Gift already equipped' : 'Already in your collection';
    }
    const progress = $('skinProgress');
    progress.hidden = owned;
    if (!owned) {
      progress.max = skin.target;
      progress.value = count;
    }
    equip.disabled = equipped || !owned;
    equip.classList.toggle('locked', !owned);
    equip.innerHTML = !owned ? lock + 'Locked' : equipped ? '✓ Equipped' : 'Equip skin';
  }

  function rotate(on) {
    spinning = on;
    spin.setAttribute('aria-label', on ? 'Pause rotation' : 'Start rotation');
    spin.title = spin.getAttribute('aria-label');
    spin.innerHTML = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="' +
      (on ? 'M3 2h4v12H3zM10 2h4v12h-4z' : 'M3 1l11 7-11 7z') + '"/></svg>';
  }

  home.onclick = () => {
    sound('confirm');
    openCollection();
  };

  function openCollection(gift = null) {
    const visible = skins.visible(record);
    gallery.classList.toggle('withGift', !!record.neonPulse);
    gallery.replaceChildren();
    for (const skin of visible) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.id = skin.id;
      tile.dataset.name = skin.name;
      const locked = !skins.owned(record, skin);
      tile.className = locked ? 'locked' : '';
      tile.innerHTML = '<span class="skinThumb">' + skins.icon(skin) + '</span>' +
        (locked ? lock : '') + '<span>' + skin.name + '</span>';
      tile.onclick = () => { sound('confirm', .4); inspect(skin); };
      gallery.append(tile);
    }
    $('skinTotal').textContent = skins.collected(record).length + ' / ' + visible.length + ' collected';
    yaw = 1.02;
    pitch = .26;
    lastTime = 0;
    rotate(!reducedMotion.matches);
    inspect(gift?.skin || skins.selected(record, record.skin), gift);
    // Reuse the game's WebGL context. The modal owns it only while the menu is open.
    if (!dialog.open) {
      stage.prepend(canvas);
      dialog.showModal();
      window.ZomVoxAnalytics?.track('skins_opened', { entry: gift ? 'gift' : 'menu' });
    }
  }
  $('skinClose').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
  dialog.onclose = () => {
    stopPreview();
    drag = null;
    document.body.prepend(canvas);
    refresh();
  };
  equip.onclick = () => {
    if (!skins.owned(record, selected)) return;
    record.skin = selected.id;
    window.ZomVoxAnalytics?.track('skin_equipped', { skin_id: selected.id });
    saved = save();
    sound('perkEquip');
    refresh();
    inspect(selected);
  };
  spin.onclick = () => rotate(!spinning);
  stage.onpointerdown = e => {
    if (e.target.closest('button') || !e.isPrimary || e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, id: e.pointerId };
    rotate(false);
  };
  stage.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    yaw = drag.yaw + (e.clientX - drag.x) * .016;
    pitch = Math.max(-1.4, Math.min(1.4, drag.pitch + (e.clientY - drag.y) * .012));
  };
  stage.onlostpointercapture = () => { drag = null; };
  stage.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    rotate(false);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') yaw += e.key === 'ArrowLeft' ? -.23 : .23;
    else pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.key === 'ArrowUp' ? -.16 : .16)));
  };
  refresh();
  return {
    refresh,
    showGift(gift, persisted) {
      saved = persisted;
      openCollection(gift);
    },
    preview(time) {
      if (spinning && lastTime) yaw += Math.min(.06, time - lastTime) * .43;
      lastTime = time;
      let progress = null;
      if (reloadStart !== null) {
        progress = Math.max(0, (time - reloadStart) / reloadDuration);
        if (progress >= 1) {
          stopPreview();
          sound('reloadDone');
          progress = null;
        } else {
          reload.style.setProperty('--progress', progress);
        }
      }
      blaster.preview(yaw, pitch, progress);
    }
  };
}
