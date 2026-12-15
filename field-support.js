// Streak milestones, Mission Command and the heading-up tactical display.
const FieldSupport = (() => {
  'use strict';

  const interval = 5;
  const duration = 30;
  const range = 16;
  const reviveDistance = 15;

  // Ground arrives in walking order from the beacon, so ties favor a shorter route.
  function extractionDrop(ground, clear) {
    let best = null;
    let error = Infinity;
    for (const spot of ground) {
      const delta = Math.abs(spot.d - reviveDistance);
      if (delta >= error || !clear(spot)) continue;
      best = spot;
      error = delta;
      if (error === 0) break;
    }
    return best;
  }

  function reward(kills) {
    if (kills <= 0 || kills % interval !== 0) return null;
    if (kills === 10 || kills === 25) return 'perk';
    if (kills === 15 || kills === 30) return 'uav';
    return 'supplies';
  }

  function tick(attempt, dt) {
    attempt.magnet = Math.max(0, attempt.magnet - dt);
    attempt.uav = Math.max(0, attempt.uav - dt);
  }

  function scan(player, enemies) {
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    const contacts = [];
    let behind = 0, sectors = 0, brute = false;
    for (const e of enemies) {
      if (e.dead || e.hp <= 0 || !(e.emerge >= 1)) continue;
      const dx = e.x - player.pos[0], dz = e.z - player.pos[2];
      const distance = Math.hypot(dx, dz);
      if (distance > range) continue;
      // At yaw zero the camera looks down +Z, with -X to screen right.
      const right = dz * sin - dx * cos;
      const forward = dx * sin + dz * cos;
      if (forward < -0.01) behind++;
      if (Math.abs(e.y - player.pos[1]) <= 3) {
        if (distance <= 8 && e.variant?.kind === 'brute') brute = true;
        if (distance <= 6) {
          sectors |= Math.abs(right) > Math.abs(forward)
            ? (right > 0 ? 1 : 2) : (forward > 0 ? 4 : 8);
        }
      }
      // Separate point-blank contacts from the arrow and leave room at the rim.
      const scale = Math.max(46 / range, 10 / (distance || 1));
      contacts.push({ x: 56 + right * scale, y: distance ? 56 - forward * scale : 46 });
    }
    const surrounded = [7, 11, 13, 14, 15].includes(sectors); // At least three sides
    return { contacts, behind, warning: surrounded ? 'surrounded' : brute ? 'brute' : null };
  }

  function createRadar(hud) {
    const group = hud.querySelector('#uavContacts');
    const seconds = hud.querySelector('#uavSeconds');
    const ring = hud.querySelector('#uavDuration');
    let lastScan = 0;
    return function render(time, player, enemies) {
      if (!(time > 0)) {
        if (!hud.hidden) {
          hud.hidden = true;
          group.replaceChildren();
        }
        return;
      }
      // Refresh on activation or extension, then at most 20 times per game second.
      if (!hud.hidden && time <= lastScan && lastScan - time < 1 / 20) return;
      lastScan = time;
      hud.hidden = false;
      hud.classList.toggle('warn', time <= 5);
      const label = Math.ceil(time) + 's';
      if (seconds.textContent !== label) seconds.textContent = label;
      ring.setAttribute('stroke-dasharray', time + ' ' + duration);
      const { contacts } = scan(player, enemies);
      for (let i = 0; i < contacts.length; i++) {
        let dot = group.children[i];
        if (!dot) {
          dot = document.createElementNS(group.namespaceURI, 'rect');
          dot.setAttribute('width', 6);
          dot.setAttribute('height', 6);
          group.appendChild(dot);
        }
        dot.setAttribute('x', contacts[i].x - 3);
        dot.setAttribute('y', contacts[i].y - 3);
      }
      while (group.childElementCount > contacts.length) group.lastChild.remove();
    };
  }

  return { interval, duration, reward, tick, scan, createRadar, reviveDistance, extractionDrop };
})();

if (typeof module !== 'undefined') module.exports = FieldSupport;
