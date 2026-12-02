// waves.js — one job: the night director. Five Nights, each a bigger, meaner
// mix of shadows, with a banner, a breather and a guaranteed power-up drop
// between nights. After Night 5 the dawn breaks — and the dark comes back
// harder, endless, for players chasing the best score.
import { rand, randInt, pick, WORLD } from './world.js';

export const NIGHT_NAMES = [
  '',
  'NIGHT 1 — The First Wisps',
  'NIGHT 2 — The Tide Rises',
  'NIGHT 3 — Darters in the Dark',
  'NIGHT 4 — The Splitting Deep',
  'NIGHT 5 — The Tide King Rises',
];

export const NIGHT_SUBS = [
  '',
  'Hold the light, Nara. Dawn is far away.',
  'They come faster now. Watch the edges.',
  'Darters charge in bursts — dodge, then strike.',
  'Splitters break apart. Finish the pieces.',
  'Something huge rides the tide. Bring it down before dawn.',
];

function nightMix(night) {
  // Returns [kind, weight] pairs; later nights add meaner kinds.
  const mix = [['wisp', 10]];
  if (night >= 2) mix.push(['darter', 3 + night]);
  if (night >= 2) mix.push(['leech', 2 + night]);
  if (night >= 3) mix.push(['splitter', 2 + night]);
  if (night >= 4) mix.push(['brute', 1 + Math.floor(night / 2)]);
  return mix;
}

function pickKind(night) {
  const mix = nightMix(night);
  let total = 0;
  for (const [, w] of mix) total += w;
  let roll = Math.random() * total;
  for (const [kind, w] of mix) {
    roll -= w;
    if (roll <= 0) return kind;
  }
  return 'wisp';
}

export class WaveDirector {
  constructor() {
    this.reset();
  }

  reset() {
    this.night = 0;
    this.phase = 'idle'; // idle | banner | fighting | breather | dawn
    this.phaseTimer = 0;
    this.spawnTimer = 0;
    this.toSpawn = 0;
    this.spawned = 0;
    this.endless = false;
    this.bossSpawned = false;
  }

  startRun() {
    this.reset();
    this.night = 1;
    this.phase = 'banner';
    this.phaseTimer = 2.6;
    this._armNight(1);
  }

  _armNight(night) {
    const base = 12 + night * 5;
    this.toSpawn = this.endless ? base + (night - 5) * 6 : base;
    this.spawned = 0;
    this.spawnTimer = 0.4;
  }

  // Called every frame; spawns shadows and advances phases. Returns events
  // the game consumes: { banner, night, dawn, breather } as they happen.
  update(dt, enemies) {
    const events = {};
    this.phaseTimer -= dt;
    if (this.phase === 'banner') {
      if (this.phaseTimer <= 0) {
        this.phase = 'fighting';
        events.fighting = true;
      }
      return events;
    }
    if (this.phase === 'breather') {
      if (this.phaseTimer <= 0) {
        this.night++;
        this.phase = 'banner';
        this.phaseTimer = 2.6;
        this._armNight(this.night);
        events.banner = true;
        events.night = this.night;
      }
      return events;
    }
    if (this.phase === 'dawn') return events;
    if (this.phase !== 'fighting') return events;

    // Fighting: trickle the night's shadows in, faster as the night deepens.
    if (this.spawned < this.toSpawn) {
      this.spawnTimer -= dt;
      const interval = Math.max(0.45, 1.15 - this.night * 0.1);
      if (this.spawnTimer <= 0) {
        this.spawnTimer = interval * rand(0.7, 1.3);
        // Small clusters on later nights: the pattern the player reads.
        const cluster = this.night >= 3 && Math.random() < 0.3 ? randInt(2, 3) : 1;
        for (let i = 0; i < cluster && this.spawned < this.toSpawn; i++) {
          enemies.spawnAtEdge(pickKind(this.night), this.night);
          this.spawned++;
        }
      }
    } else if (enemies.list.length === 0) {
      // Night cleared: breather, then the next banner.
      if (this.night >= WORLD.totalNights && !this.endless) {
        this.phase = 'dawn';
        events.dawn = true;
      } else {
        this.phase = 'breather';
        this.phaseTimer = 3.2;
        events.breather = true;
        events.night = this.night;
      }
    }
    // The Night 5 boss rises halfway through the night's spawn.
    if (this.night === 5 && !this.bossSpawned && this.spawned >= Math.floor(this.toSpawn * 0.5)) {
      this.bossSpawned = true;
      enemies.spawn('tideking', 640, -60, 5);
      events.boss = true;
    }
    return events;
  }

  get nightLabel() {
    const n = Math.min(this.night, WORLD.totalNights);
    return this.endless ? `NIGHT ${this.night} — AFTER DAWN` : `NIGHT ${n} / ${WORLD.totalNights}`;
  }

  get bannerTitle() {
    if (this.night <= WORLD.totalNights) return NIGHT_NAMES[this.night] || '';
    return `NIGHT ${this.night} — The Dark Returns`;
  }

  get bannerSub() {
    if (this.night <= WORLD.totalNights) return NIGHT_SUBS[this.night] || '';
    return 'Endless now. How long can the light last?';
  }

  get remaining() {
    return this.toSpawn - this.spawned;
  }
}
