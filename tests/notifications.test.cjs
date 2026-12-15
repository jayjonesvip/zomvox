const test = require('node:test');
const assert = require('node:assert/strict');
const { create } = require('../notifications.js');

test('each reward plays its cue only when presented, including queued cards', () => {
  const events = [];
  const queue = create(card => events.push(card.kind), cue => events.push(cue));
  const cases = [
    ['perk', 5, 'perkEquip'], ['legendary', 6, 'legendaryReward'],
    ['artifact', 4, 'artifactFound'], ['crate', 3, 'crateReward'],
    ['streak', 3, 'streakReward'], ['mission', 3, 'missionReward'],
    ['ammo', 1.5, 'pickupAmmo'], ['c4', 1.5, 'pickupC4'],
    ['health', 1.5, 'pickupHealth'], ['notice', 1.5, 'popup']
  ];
  for (const [kind] of cases) queue.add(kind, {});
  assert.deepEqual(events, []);
  assert.equal(queue.tick(0), 1);
  for (const [kind, seconds, cue] of cases) {
    assert.deepEqual(events.splice(0), [kind, cue]);
    assert.equal(queue.tick(seconds / 2), .5);
    assert.equal(queue.tick(0), .5);
    assert.deepEqual(events, []);
    queue.tick(seconds / 2);
  }
  assert.equal(queue.tick(0), 0);
  assert.deepEqual(events, []);
});

test('perks jump ahead of waiting supplies without cutting off a visible card', () => {
  const sounds = [];
  const queue = create(() => {}, cue => sounds.push(cue));
  queue.add('crate', {});
  queue.tick(0);
  queue.add('ammo', {});
  queue.add('artifact', {});
  queue.add('perk', {});
  assert.ok(queue.tick(2.99) > 0);
  assert.deepEqual(sounds, ['crateReward']);
  queue.tick(.01);
  queue.tick(5);
  queue.tick(4);
  assert.deepEqual(sounds, ['crateReward', 'perkEquip', 'artifactFound', 'pickupAmmo']);
});

test('only pending pickups of the same kind combine, with one sound per total', () => {
  const cards = [], sounds = [];
  const queue = create(card => cards.push(card), cue => sounds.push(cue));
  queue.add('ammo', { amount: 5 });
  queue.tick(0);
  queue.add('ammo', { amount: 6 });
  queue.add('health', { amount: 2 });
  queue.add('ammo', { amount: 7 });
  queue.tick(1.5);
  queue.tick(1.5);
  assert.deepEqual(cards.map(card => card.amount), [5, 13, 2]);
  assert.deepEqual(sounds, ['pickupAmmo', 'pickupAmmo', 'pickupHealth']);
});

test('an island change clears both the current card and unplayed cues', () => {
  const sounds = [];
  const queue = create(() => {}, cue => sounds.push(cue));
  queue.add('perk', {});
  queue.add('artifact', {});
  queue.tick(0);
  queue.reset();
  assert.equal(queue.tick(0), 0);
  assert.equal(queue.tick(6), 0);
  assert.deepEqual(sounds, ['perkEquip']);
});
