// Only the announcement waits. Loot, perks and XP apply at collection time.
const ZomVoxNotifications = (() => {
  const styles = {
    perk:      { seconds: 5,   cue: 'perkEquip', priority: 2 },
    legendary: { seconds: 6,   cue: 'legendaryReward', priority: 2 },
    artifact:  { seconds: 4,   cue: 'artifactFound', priority: 1 },
    mission:   { seconds: 3,   cue: 'missionReward', priority: 1 },
    crate:     { seconds: 3,   cue: 'crateReward', priority: 1 },
    streak:    { seconds: 3,   cue: 'streakReward', priority: 1 },
    ammo:      { seconds: 1.5, cue: 'pickupAmmo', priority: 0 },
    c4:        { seconds: 1.5, cue: 'pickupC4', priority: 0 },
    health:    { seconds: 1.5, cue: 'pickupHealth', priority: 0 },
    notice:    { seconds: 1.5, cue: 'popup', priority: 0 }
  };

  function create(display, sound) {
    const pending = [];
    let current = null, remaining = 0;

    function add(kind, fields) {
      const style = styles[kind];
      // Only combine waiting supplies. Never rewrite a card already being read.
      if (fields.amount != null) {
        const stack = pending.find(item => item.kind === kind);
        if (stack) {
          stack.amount += fields.amount;
          return;
        }
      }
      const item = { kind, ...style, ...fields };
      const index = pending.findIndex(other => other.priority < item.priority);
      pending.splice(index < 0 ? pending.length : index, 0, item);
    }

    // Called with visible gameplay time. Promotion is the only audio trigger.
    function tick(dt) {
      if (current) {
        remaining -= dt;
        if (remaining <= 1e-6) current = null;
      }
      if (!current && pending.length) {
        current = pending.shift();
        remaining = current.seconds;
        display(current);
        sound(current.cue);
      }
      return current ? remaining / current.seconds : 0;
    }

    function reset() {
      current = null;
      remaining = 0;
      pending.length = 0;
    }
    return { add, tick, reset };
  }

  return { create };
})();

if (typeof module !== 'undefined') module.exports = ZomVoxNotifications;
