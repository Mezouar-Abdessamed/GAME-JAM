/** Deterministic, data-driven boss decision helper for the cursed-school encounter. */
export class BossAI {
  constructor(config, abilities) {
    this.config = config;
    this.abilities = abilities;
    this.phase = 1;
    this.cooldowns = Object.create(null);
    this.elapsed = 0;
    this.telegraph = null;
    this.telegraphTime = 0;
    this.patternIndex = 0;
  }
  update(dt, boss, target) {
    this.elapsed += dt;
    for (const id of Object.keys(this.cooldowns)) this.cooldowns[id] = Math.max(0, this.cooldowns[id] - dt);
    const ratio = boss.hp / Math.max(1, boss.maxHp || this.config.health || 1);
    this.phase = ratio <= .25 ? 3 : ratio <= .60 ? 2 : 1;
    if (this.telegraph) {
      this.telegraphTime -= dt;
      if (this.telegraphTime <= 0) { const id = this.telegraph; this.telegraph = null; return { type: 'cast', id, phase: this.phase }; }
      return { type: 'telegraph', id: this.telegraph, remaining: this.telegraphTime, phase: this.phase };
    }
    const distance = Math.abs(target.x - boss.x);
    const choices = this.config.phases[String(this.phase)].pattern;
    for (let n = 0; n < choices.length; n++) {
      const id = choices[(this.patternIndex + n) % choices.length];
      const ability = this.abilities.find(a => a.id === id);
      if (!ability || (this.cooldowns[id] || 0) > 0 || boss.energy < ability.energyCost) continue;
      if (distance <= ability.range) {
        this.patternIndex = (this.patternIndex + n + 1) % choices.length;
        this.cooldowns[id] = ability.cooldownSeconds;
        this.telegraph = id;
        this.telegraphTime = this.config.phases[String(this.phase)].telegraphSeconds;
        return { type: 'telegraph', id, remaining: this.telegraphTime, phase: this.phase };
      }
    }
    return { type: distance > this.config.engageRange ? 'approach' : 'pressure', phase: this.phase, direction: Math.sign(target.x - boss.x) };
  }
  reset() { this.phase = 1; this.cooldowns = Object.create(null); this.elapsed = 0; this.telegraph = null; this.telegraphTime = 0; this.patternIndex = 0; }
}
