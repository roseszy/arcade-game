// main.js — one job: run the game. The state machine (title / playing /
// paused / dawn / game over), the frame loop, collisions, scoring, combo and
// near-miss bonuses, and the ?scene= hook that stages the game for screenshots.
import { WORLD, PALETTE, dist2, pick } from './world.js';
import { InputState } from './input.js';
import { AudioEngine } from './audio.js';
import { Particles } from './particles.js';
import { Player } from './player.js';
import { Enemies } from './enemies.js';
import { Projectiles } from './projectiles.js';
import { Powerups, POWERUP_TYPES } from './powerups.js';
import { WaveDirector } from './waves.js';
import { Background } from './render.js';
import { Hud } from './hud.js';
import { loadBestScore, saveBestScore } from './storage.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene') || '';

class Game {
  constructor() {
    this.input = new InputState(canvas);
    this.audio = new AudioEngine();
    this.particles = new Particles();
    this.player = new Player();
    this.enemies = new Enemies();
    this.bolts = new Projectiles();
    this.powerups = new Powerups();
    this.waves = new WaveDirector();
    this.background = new Background();
    this.hud = new Hud();
    this.state = 'title';
    this.score = 0;
    this.best = loadBestScore();
    this.lives = WORLD.maxLives;
    this.combo = 0;
    this.comboTimer = 0;
    this.deathCause = '';
    this.time = 0;
    this.runTime = 0;
    this.hint = null;
    this.beamAngle = -0.6;
    this.bannerAlpha = 0;
    this.newBest = false;
    this.demoAim = false;
    this.demoGod = false;
    this._last = performance.now();
    this._applyScene();
    requestAnimationFrame((t) => this.frame(t));
  }

  _applyScene() {
    // Staging hook for screenshots: real game states, rendered by the game.
    if (scene === 'cover') {
      // The cover shot: the Night 5 boss fight at its peak. The Tide King
      // hangs over the lamp, the sky is full, Nara fires Piercing Light
      // bolts, and the HUD shows score, combo, boss bar and perk chip.
      this.startRun();
      this.demoGod = true; // staging only: the cover shot must stay in the fight
      this.score = 3150;
      this.combo = 5;
      this.comboTimer = WORLD.comboWindow;
      this.waves.night = 5;
      this.waves.phase = 'fighting';
      this.waves.toSpawn = 37;
      this.waves.spawned = 30;
      this.enemies.spawn('wisp', 380, 180, 5);
      this.enemies.spawn('wisp', 900, 170, 5);
      this.enemies.spawn('wisp', 1020, 330, 5);
      this.enemies.spawn('darter', 980, 260, 5);
      this.enemies.spawn('darter', 260, 300, 5);
      this.enemies.spawn('splitter', 820, 300, 5);
      this.enemies.spawn('brute', 440, 140, 5);
      this.enemies.spawn('leech', 760, 420, 5);
      this.enemies.spawn('leech', 300, 470, 5);
      this.enemies.spawn('wisp', 560, 130, 5);
      this.enemies.spawn('wisp', 1080, 180, 5);
      // The boss spawns LAST: the demo aim chews the wisps first, so the
      // Tide King keeps his violet body and a full HP bar in the shot.
      this.enemies.spawn('tideking', 640, 190, 5);
      this.player.x = 500;
      this.player.y = 600;
      this.player.pierceTimer = 8;
      this.demoAim = true;
      // Pre-seeded bursts so the frame is already mid-explosion.
      this.particles.burst(820, 300, PALETTE.splitter, 22, 300);
      this.particles.burst(380, 180, PALETTE.wisp, 16, 260);
      this.particles.ring(640, 210, PALETTE.tideking, 170);
      this.particles.popup(640, 150, 'THE TIDE KING RISES', PALETTE.tideking, 24);
    } else if (scene === 'action') {
      this.startRun();
      this.demoGod = true; // staging only: the cover shot must stay in the fight
      this.score = 1250;
      this.combo = 3;
      this.comboTimer = WORLD.comboWindow;
      this.waves.night = 2;
      this.waves.phase = 'fighting';
      this.waves.toSpawn = 22;
      this.waves.spawned = 22;
      this.enemies.spawn('wisp', 420, 210, 2);
      this.enemies.spawn('wisp', 880, 180, 2);
      this.enemies.spawn('darter', 980, 330, 2);
      this.enemies.spawn('splitter', 300, 300, 2);
      this.enemies.spawn('brute', 760, 150, 2);
      this.enemies.spawn('leech', 700, 430, 2);
      this.enemies.spawn('wisp', 560, 130, 2);
      this.enemies.spawn('wisp', 220, 160, 2);
      this.enemies.spawn('darter', 1080, 220, 2);
      this.enemies.spawn('splitter', 1020, 430, 2);
      this.enemies.spawn('wisp', 480, 260, 2);
      this.player.x = 520;
      this.player.y = 610;
      this.demoAim = true;
    } else if (scene === 'gameover') {
      this.startRun();
      this.score = 2480;
      this.lives = 0;
      this.waves.night = 3;
      this.waves.phase = 'fighting';
      this.deathCause = 'A brute slipped past Nara and smothered the last flame.';
      this.state = 'gameover';
      this.newBest = saveBestScore(this.score);
      this.best = Math.max(this.best, this.score);
      this.enemies.spawn('wisp', 420, 220, 3);
      this.enemies.spawn('wisp', 900, 260, 3);
      this.enemies.spawn('darter', 700, 180, 3);
    } else if (scene === 'dawn') {
      this.startRun();
      this.score = 5240;
      this.waves.night = 5;
      this.state = 'dawn';
      this.newBest = saveBestScore(this.score);
      this.best = Math.max(this.best, this.score);
    }
  }

  startRun() {
    this.score = 0;
    this.lives = WORLD.maxLives;
    this.combo = 0;
    this.comboTimer = 0;
    this.deathCause = '';
    this.newBest = false;
    this.runTime = 0;
    this.hint = null;
    this.player.reset();
    this.enemies.clear();
    this.bolts.clear();
    this.powerups.clear();
    this.particles.clear();
    this.waves.startRun();
    this.state = 'playing';
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this._last) / 1000);
    this._last = now;
    this.time += dt;
    this.beamAngle += dt * 0.22;
    if (this.state === 'playing') this.update(dt);
    else if (this.state === 'title' || this.state === 'gameover' || this.state === 'dawn') {
      this.updateAmbient(dt);
    }
    this.draw();
    this.input.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }

  updateAmbient(dt) {
    // Title / end screens keep the sea and a few drifting wisps alive.
    this.particles.update(dt);
    for (const e of this.enemies.list) {
      e.x += Math.sin(this.time + e.phase) * 12 * dt;
      e.y += 8 * dt;
      if (e.y > WORLD.height + 40) e.y = -40;
    }
  }

  update(dt) {
    const input = this.input;
    // Pause is owned by the keydown handler below, not by this loop: the
    // same keypress must not pause the game the frame it resumes it.
    if (input.wasPressed('m')) this.audio.setMuted(!this.audio.muted);
    if (input.wasPressed('r')) {
      this.audio.click();
      this.startRun();
      return;
    }
    if (input.mouseDown || input.down(' ')) this.audio.unlock();

    // Demo aiming for the action screenshot: hold fire at the nearest shadow.
    if (this.demoAim) {
      const target = this.enemies.list[0];
      if (target) {
        input.mouseX = target.x;
        input.mouseY = target.y;
        input.mouseDown = true;
      }
    }

    // Hit-stop freezes the world for a beat after a big kill.
    if (this.particles.frozen) {
      this.particles.update(dt);
      return;
    }

    const events = this.waves.update(dt, this.enemies);
    if (events.banner) {
      this.audio.waveHorn();
      this.bannerAlpha = 1;
    }
    if (events.boss) {
      this.audio.waveHorn();
      this.particles.popup(WORLD.lampX, 300, 'THE TIDE KING RISES', PALETTE.tideking, 26);
      this.particles.addShake(10);
    }
    if (events.breather) {
      this.powerups.drop('spread', 300 + Math.random() * 680, 240);
      this.particles.popup(WORLD.lampX, 300, 'NIGHT CLEARED — TAKE A BREATH', PALETTE.heal, 22);
    }
    if (events.dawn) {
      this.state = 'dawn';
      this.audio.dawn();
      this.newBest = saveBestScore(this.score);
      this.best = Math.max(this.best, this.score);
    }
    this.bannerAlpha = Math.max(0, this.bannerAlpha - dt * 0.45);

    // Run clock + first-night onboarding hints.
    this.runTime += dt;
    this.hint = null;
    if (this.waves.night === 1) {
      if (this.runTime < 4) this.hint = 'Move with WASD / Arrows — the lamp behind you is what you guard';
      else if (this.runTime < 8) this.hint = 'Hold CLICK or SPACE to fire light';
      else if (this.runTime < 12) this.hint = 'Shadows that reach the lamp eat a flame — 3 flames, then dark';
    }

    this.player.update(dt, input, (x, y, a) => {
      this.bolts.spawnPlayerBolt(x, y, a);
      this.audio.shoot();
    });
    this.enemies.update(dt, this.time, this.player, (e) => this.onLampReached(e), this.waves.night);
    for (const orb of this.enemies.takePendingOrbs()) {
      this.bolts.spawnShadowOrb(orb.x, orb.y, orb.angle);
    }
    this.bolts.update(dt);
    this.powerups.update(dt, this.player, (kind) => this.applyPowerup(kind));
    this.particles.update(dt);

    // Combo decay.
    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    this.collideBolts();
    this.collidePlayer();
    this.checkNearMiss();
  }

  applyPowerup(kind) {
    const def = POWERUP_TYPES[kind];
    this.audio.powerUp();
    if (kind === 'spread') this.player.spreadTimer = def.seconds;
    if (kind === 'shield') this.player.shieldTimer = def.seconds;
    if (kind === 'slow') this.player.slowTimer = def.seconds;
    if (kind === 'pierce') this.player.pierceTimer = def.seconds;
    if (kind === 'flame') this.lives = Math.min(WORLD.maxLives, this.lives + 1);
    this.particles.popup(this.player.x, this.player.y - 30, def.label, def.color, 20);
    this.particles.ring(this.player.x, this.player.y, def.color, 70);
  }

  collideBolts() {
    for (const bolt of this.bolts.list) {
      if (bolt.kind === 'shadow') continue;
      for (const e of this.enemies.list) {
        if (e.dead) continue;
        if (bolt.hit && bolt.hit.has(e.id)) continue;
        const rr = (bolt.radius + e.radius) ** 2;
        if (dist2(bolt.x, bolt.y, e.x, e.y) < rr) {
          if (bolt.hit) bolt.hit.add(e.id);
          // Piercing Light: the bolt punches through and keeps flying.
          if (!this.player.hasPierce) bolt.life = 0;
          const killed = this.enemies.damage(e, bolt.damage);
          if (killed) this.onEnemyKilled(e);
          if (!this.player.hasPierce) break;
        }
      }
    }
    this.bolts.list = this.bolts.list.filter((b) => b.life > 0);
  }

  onEnemyKilled(e) {
    e.dead = true;
    const mult = Math.max(1, Math.min(this.combo + 1, 8));
    const gained = e.score * mult;
    this.score += gained;
    this.combo += 1;
    this.comboTimer = WORLD.comboWindow;
    const close = dist2(e.x, e.y, this.player.x, this.player.y) < WORLD.daringRange ** 2;
    if (close) {
      this.score += 50 * mult;
      this.particles.popup(e.x, e.y - 24, `DARING +${50 * mult}`, PALETTE.ember, 19);
    }
    this.particles.burst(e.x, e.y, e.color, e.kind === 'tideking' ? 60 : e.kind === 'brute' ? 42 : 20, e.kind === 'tideking' ? 420 : e.kind === 'brute' ? 340 : 260);
    this.particles.ring(e.x, e.y, e.color, e.kind === 'tideking' ? 200 : e.kind === 'brute' ? 130 : 70);
    if (e.kind === 'tideking') {
      this.audio.brutePop();
      this.particles.addHitStop(0.15);
      this.particles.addShake(12);
      this.particles.popup(e.x, e.y - 44, 'TIDE KING DOWN +1500', PALETTE.tideking, 24);
    } else if (e.kind === 'brute') {
      this.audio.brutePop();
      this.particles.addHitStop(0.07);
      this.particles.addShake(7);
    } else {
      this.audio.enemyPop(this.combo);
    }
    this.particles.popup(e.x, e.y, `+${gained}`, PALETTE.goldBright, 18);
    this.enemies.split(e, this.waves.night);
    if (e.kind === 'leech') {
      // A leech kill always pays a perk — hunt the fast one, get the gift.
      this.powerups.drop(pick(['spread', 'shield', 'slow', 'pierce']), e.x, e.y);
    }
    this.powerups.maybeDrop(e.x, e.y, this.lives);
  }

  collidePlayer() {
    if (!this.player.alive || this.player.invulnerable > 0) return;
    // Shadow orbs.
    for (const bolt of this.bolts.list) {
      if (bolt.kind !== 'shadow') continue;
      if (dist2(bolt.x, bolt.y, this.player.x, this.player.y) < (bolt.radius + this.player.radius) ** 2) {
        bolt.life = 0;
        this.hurtPlayer('A shadow orb caught Nara in the open.');
        return;
      }
    }
    // Body contact with a shadow.
    for (const e of this.enemies.list) {
      if (e.dead) continue;
      if (dist2(e.x, e.y, this.player.x, this.player.y) < (e.radius * 0.8 + this.player.radius) ** 2) {
        if (this.player.hasShield) {
          this.player.shieldTimer = 0;
          e.dead = true;
          this.onEnemyKilled(e);
          this.particles.popup(this.player.x, this.player.y - 30, 'SHIELD HELD', PALETTE.heal, 19);
          this.audio.powerUp();
        } else {
          this.hurtPlayer(`A ${e.kind} slammed into Nara's skiff.`);
          e.dead = true;
          this.particles.burst(e.x, e.y, e.color, 24, 300);
        }
        return;
      }
    }
  }

  hurtPlayer(cause) {
    if (this.demoGod) return;
    this.lives -= 1;
    this.combo = 0;
    this.player.invulnerable = 2;
    this.particles.addShake(12);
    this.particles.burst(this.player.x, this.player.y, PALETTE.flame, 30, 320);
    if (this.lives <= 0) {
      this.endRun(cause);
    } else {
      this.audio.hurt();
      this.particles.popup(this.player.x, this.player.y - 36, 'HIT — A FLAME FLICKERS', PALETTE.danger, 19);
    }
  }

  onLampReached(e) {
    if (this.demoGod) {
      this.particles.burst(WORLD.lampX, WORLD.lampY, PALETTE.shadow, 12, 200);
      return;
    }
    this.lives -= 1;
    this.combo = 0;
    this.particles.burst(WORLD.lampX, WORLD.lampY, PALETTE.shadow, 36, 320);
    this.particles.ring(WORLD.lampX, WORLD.lampY, PALETTE.shadow, 150);
    this.particles.addShake(14);
    if (this.lives <= 0) {
      this.endRun('The dark reached the lamp and smothered the last flame.');
    } else {
      this.audio.flameLost();
      this.particles.popup(WORLD.lampX, WORLD.lampY - 90, 'THE DARK TOOK A FLAME', PALETTE.danger, 22);
    }
  }

  checkNearMiss() {
    if (!this.player.alive) return;
    for (const e of this.enemies.list) {
      if (e.dead || e.nearMissDone) continue;
      const d2 = dist2(e.x, e.y, this.player.x, this.player.y);
      if (!e.nearMissArmed && d2 < WORLD.nearMissInner ** 2) e.nearMissArmed = true;
      if (e.nearMissArmed && d2 > WORLD.nearMissOuter ** 2) {
        e.nearMissDone = true;
        const mult = Math.max(1, Math.min(this.combo + 1, 8));
        this.score += 25 * mult;
        this.audio.nearMiss();
        this.particles.popup(this.player.x, this.player.y - 30, `NEAR MISS +${25 * mult}`, PALETTE.darter, 18);
      }
    }
  }

  endRun(cause) {
    this.deathCause = cause;
    this.state = 'gameover';
    this.player.alive = false;
    this.audio.gameOver();
    this.particles.burst(WORLD.lampX, WORLD.lampY, PALETTE.flame, 60, 380);
    this.particles.addShake(16);
    this.newBest = saveBestScore(this.score);
    this.best = Math.max(this.best, this.score);
  }

  draw() {
    const shake = this.particles.shakeOffset;
    ctx.save();
    ctx.translate(shake.x, shake.y);
    this.background.draw(ctx, this.time, this.lives > 0, this.beamAngle);
    this.powerups.draw(ctx, this.time);
    this.enemies.draw(ctx, this.time);
    this.bolts.draw(ctx);
    if (this.state !== 'gameover') this.player.draw(ctx, this.time);
    this.particles.draw(ctx);
    ctx.restore();

    if (this.state === 'playing' || this.state === 'paused') {
      this.hud.drawHud(ctx, this);
      if (this.state === 'playing' && this.hint) this.hud.drawHint(ctx, this.hint);
    }
    if (this.state === 'title') this.hud.drawTitle(ctx, this.best, this.time);
    if (this.state === 'paused') this.hud.drawPaused(ctx);
    if (this.state === 'dawn') this.hud.drawDawn(ctx, this.score, this.best, this.time);
    if (this.state === 'gameover') this.hud.drawGameOver(ctx, this, this.time);
    if (this.state === 'playing' && this.waves.phase === 'banner' && this.bannerAlpha > 0) {
      this.hud.drawBanner(ctx, this.waves.bannerTitle, this.waves.bannerSub, this.bannerAlpha);
    }
  }
}

const game = new Game();
window.__lanternGame = game;

// Menu keys live outside the update loop so title / end screens answer too.
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'enter' || key === ' ') game.audio.unlock();
  if (game.state === 'title' && (key === 'enter' || key === ' ')) {
    game.audio.unlock();
    game.audio.click();
    game.startRun();
  } else if (game.state === 'gameover' && key === 'r') {
    game.audio.click();
    game.startRun();
  } else if (game.state === 'dawn' && key === 'enter') {
    game.waves.endless = true;
    game.waves.night = 5;
    game.waves.phase = 'banner';
    game.waves.phaseTimer = 2.6;
    game.waves._armNight(6);
    game.state = 'playing';
  } else if (game.state === 'dawn' && key === 'r') {
    game.audio.click();
    game.startRun();
  } else if (game.state === 'paused' && (key === 'p' || key === 'escape')) {
    game.state = 'playing';
  } else if (game.state === 'playing' && (key === 'p' || key === 'escape')) {
    game.state = 'paused';
  }
});
canvas.addEventListener('mousedown', () => {
  game.audio.unlock();
  if (game.state === 'title') {
    game.audio.click();
    game.startRun();
  }
});
