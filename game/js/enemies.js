// enemies.js — one job: the shadows. Four kinds, each with its own movement,
// health and score value, all hunting the lighthouse lamp. A shadow that
// reaches the lamp eats a flame; a shadow that touches Nara costs a flame too.
import { WORLD, PALETTE, rand, randInt, pick, dist2, angleTo, nextEntityId } from './world.js';

export const ENEMY_TYPES = {
  wisp: { radius: 15, hp: 1, score: 50, speed: 95, color: PALETTE.wisp, name: 'Wisp' },
  darter: { radius: 14, hp: 1, score: 100, speed: 150, color: PALETTE.darter, name: 'Darter' },
  splitter: { radius: 24, hp: 3, score: 150, speed: 62, color: PALETTE.splitter, name: 'Splitter' },
  brute: { radius: 34, hp: 6, score: 300, speed: 42, color: PALETTE.brute, name: 'Brute' },
  leech: { radius: 11, hp: 1, score: 150, speed: 185, color: PALETTE.leech, name: 'Leech' },
  tideking: { radius: 52, hp: 24, score: 1500, speed: 30, color: PALETTE.tideking, name: 'Tide King' },
};

export class Enemies {
  constructor() {
    this.list = [];
    this._pendingOrbs = [];
  }

  spawn(kind, x, y, night) {
    const def = ENEMY_TYPES[kind];
    const speedScale = 1 + (night - 1) * 0.07;
    this.list.push({
      id: nextEntityId(),
      kind,
      x, y,
      radius: def.radius,
      hp: def.hp,
      maxHp: def.hp,
      score: def.score,
      speed: def.speed * speedScale * rand(0.9, 1.1),
      color: def.color,
      phase: rand(0, Math.PI * 2),
      wobble: rand(24, 60),
      burstTimer: rand(1.2, 2.4),
      burstActive: false,
      burstLeft: 0,
      shootTimer: rand(2.2, 3.6),
      summonTimer: rand(4, 6),
      heading: 0,
      nearMissArmed: false,
      nearMissDone: false,
      flash: 0,
    });
  }

  // Pick a spawn point on a screen edge, away from the lamp.
  spawnAtEdge(kind, night) {
    const side = randInt(0, 3);
    let x;
    let y;
    if (side === 0) { x = rand(40, WORLD.width - 40); y = -30; }
    else if (side === 1) { x = WORLD.width + 30; y = rand(40, WORLD.height - 40); }
    else if (side === 2) { x = rand(40, WORLD.width - 40); y = WORLD.height + 30; }
    else { x = -30; y = rand(40, WORLD.height - 40); }
    this.spawn(kind, x, y, night);
  }

  update(dt, time, player, onLampReached, night = 1) {
    for (const e of this.list) {
      e.flash = Math.max(0, e.flash - dt);
      const toLamp = angleTo(e.x, e.y, WORLD.lampX, WORLD.lampY);
      let vx = Math.cos(toLamp) * e.speed;
      let vy = Math.sin(toLamp) * e.speed;

      if (e.kind === 'leech') {
        // Hunts Nara herself, not the lamp: fast zigzag at the player.
        const toPlayer = player.alive
          ? angleTo(e.x, e.y, player.x, player.y)
          : toLamp;
        e.heading = toPlayer;
        const perp = toPlayer + Math.PI / 2;
        const wob = Math.sin(time * 7 + e.phase) * 110;
        vx = Math.cos(toPlayer) * e.speed + Math.cos(perp) * wob;
        vy = Math.sin(toPlayer) * e.speed + Math.sin(perp) * wob;
      } else if (e.kind === 'wisp') {
        // Drifts in a sine wobble while closing in.
        const perp = toLamp + Math.PI / 2;
        const wob = Math.sin(time * 2.4 + e.phase) * e.wobble;
        vx += Math.cos(perp) * wob;
        vy += Math.sin(perp) * wob;
      } else if (e.kind === 'darter') {
        // Charges in bursts, then coasts: telegraphed, dodgeable.
        e.burstTimer -= dt;
        if (e.burstTimer <= 0) {
          e.burstActive = true;
          e.burstLeft = 0.55;
          e.burstTimer = rand(1.6, 2.6);
        }
        if (e.burstActive) {
          e.burstLeft -= dt;
          vx *= 2.6;
          vy *= 2.6;
          if (e.burstLeft <= 0) e.burstActive = false;
        } else {
          vx *= 0.35;
          vy *= 0.35;
        }
      } else if (e.kind === 'brute') {
        // Slow, and spits a shadow orb at Nara now and then.
        e.shootTimer -= dt;
        if (e.shootTimer <= 0 && player.alive) {
          e.shootTimer = rand(2.6, 3.8);
          const aim = angleTo(e.x, e.y, player.x, player.y);
          this._pendingOrbs.push({ x: e.x, y: e.y, angle: aim });
        }
      } else if (e.kind === 'tideking') {
        // The Night 5 boss: slow advance, fan of orbs, and it calls wisps.
        e.shootTimer -= dt;
        if (e.shootTimer <= 0 && player.alive) {
          e.shootTimer = rand(3.2, 4.2);
          const aim = angleTo(e.x, e.y, player.x, player.y);
          for (const off of [-0.35, 0, 0.35]) {
            this._pendingOrbs.push({ x: e.x, y: e.y, angle: aim + off });
          }
        }
        e.summonTimer -= dt;
        if (e.summonTimer <= 0) {
          e.summonTimer = rand(5.5, 6.5);
          for (const off of [-34, 34]) {
            this.spawn('wisp', e.x + off, e.y + 24, night);
          }
        }
      }

      e.x += vx * dt;
      e.y += vy * dt;

      // Reached the lamp: the dark eats a flame. Leeches never do this —
      // they hunt Nara, so they only cost a flame on body contact.
      if (e.kind !== 'leech' && dist2(e.x, e.y, WORLD.lampX, WORLD.lampY) < (WORLD.lampRadius + e.radius * 0.5) ** 2) {
        e.dead = true;
        e.reachedLamp = true;
        onLampReached(e);
      }
    }
    this.list = this.list.filter((e) => !e.dead);
  }

  // Pending shadow orbs queued this frame (main.js fires them).
  takePendingOrbs() {
    const orbs = this._pendingOrbs || [];
    this._pendingOrbs = [];
    return orbs;
  }

  damage(enemy, amount) {
    enemy.hp -= amount;
    enemy.flash = 0.12;
    return enemy.hp <= 0;
  }

  // Split a splitter into two wisps where it died.
  split(enemy, night) {
    if (enemy.kind !== 'splitter') return;
    for (const off of [-0.6, 0.6]) {
      const a = Math.atan2(enemy.y - WORLD.lampY, enemy.x - WORLD.lampX) + off;
      this.spawn('wisp', enemy.x + Math.cos(a) * 26, enemy.y + Math.sin(a) * 26, night);
    }
  }

  draw(ctx, time) {
    for (const e of this.list) {
      const flash = e.flash > 0;
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.kind === 'tideking') {
        // The Tide King: an oversized crowned ring, violet and glowing.
        const pulse = 1 + Math.sin(time * 3 + e.phase) * 0.04;
        ctx.scale(pulse, pulse);
        const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, e.radius * 2.1);
        halo.addColorStop(0, flash ? 'rgba(255,255,255,0.45)' : 'rgba(201, 75, 255, 0.35)');
        halo.addColorStop(1, 'rgba(201, 75, 255, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : '#2a0a44';
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 0.66, 0, Math.PI * 2);
        ctx.fill();
        // Crown spikes around the top.
        ctx.fillStyle = flash ? '#ffffff' : PALETTE.gold;
        for (const sx of [-36, -18, 0, 18, 36]) {
          ctx.beginPath();
          ctx.moveTo(sx - 8, -e.radius + 6);
          ctx.lineTo(sx, -e.radius - 18);
          ctx.lineTo(sx + 8, -e.radius + 6);
          ctx.closePath();
          ctx.fill();
        }
        // Glowing eyes.
        ctx.fillStyle = '#ffe9ad';
        ctx.beginPath();
        ctx.arc(-16, -8, 6, 0, Math.PI * 2);
        ctx.arc(16, -8, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'leech') {
        // Leech: a small magenta dart with a pulsing tail, nose at the player.
        ctx.rotate(e.heading || 0);
        const pulse = 1 + Math.sin(time * 11 + e.phase) * 0.2;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(-14 * pulse, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-10, -8);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3d0a2e';
        ctx.beginPath();
        ctx.arc(3, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'brute') {
        // Armoured brute: heavy ring + horns, wrapped in a red glow so the
        // big one reads against the dark even when the shot is shrunk.
        const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, e.radius * 2.2);
        halo.addColorStop(0, flash ? 'rgba(255,255,255,0.45)' : 'rgba(255, 93, 122, 0.35)');
        halo.addColorStop(1, 'rgba(255, 93, 122, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : '#5c1030';
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd97a';
        ctx.beginPath();
        ctx.arc(-10, -6, 4, 0, Math.PI * 2);
        ctx.arc(10, -6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : '#3d0a20';
        ctx.beginPath();
        ctx.moveTo(-e.radius, -e.radius * 0.5);
        ctx.lineTo(-e.radius - 12, -e.radius - 6);
        ctx.lineTo(-e.radius * 0.4, -e.radius * 0.8);
        ctx.moveTo(e.radius, -e.radius * 0.5);
        ctx.lineTo(e.radius + 12, -e.radius - 6);
        ctx.lineTo(e.radius * 0.4, -e.radius * 0.8);
        ctx.fill();
      } else if (e.kind === 'splitter') {
        // Splitter: a ringed jelly that wobbles as it closes in, glowing teal.
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, e.radius * 2.2);
        halo.addColorStop(0, flash ? 'rgba(255,255,255,0.45)' : 'rgba(92, 225, 200, 0.35)');
        halo.addColorStop(1, 'rgba(92, 225, 200, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 2.2, 0, Math.PI * 2);
        ctx.fill();
        const wob = 1 + Math.sin(time * 6 + e.phase) * 0.08;
        ctx.scale(wob, 1 / wob);
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#0b3d33';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#062a24';
        ctx.beginPath();
        ctx.arc(-7, -4, 3.5, 0, Math.PI * 2);
        ctx.arc(7, -4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'darter') {
        // Darter: a sharp arrowhead, stretched along its charge, with a
        // yellow glow so its telegraphed burst reads at a glance.
        const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, e.radius * 2.6);
        halo.addColorStop(0, flash ? 'rgba(255,255,255,0.5)' : 'rgba(232, 255, 92, 0.4)');
        halo.addColorStop(1, 'rgba(232, 255, 92, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(Math.atan2(WORLD.lampY - e.y, WORLD.lampX - e.x));
        const stretch = e.burstActive ? 1.5 : 1;
        ctx.scale(stretch, 1);
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(-12, -10);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-12, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3a2d00';
        ctx.beginPath();
        ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Wisp: a small ghost-flame with a tail.
        const flick = 1 + Math.sin(time * 9 + e.phase) * 0.12;
        const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, e.radius * 2.4);
        halo.addColorStop(0, flash ? 'rgba(255,255,255,0.5)' : 'rgba(183, 156, 255, 0.4)');
        halo.addColorStop(1, 'rgba(183, 156, 255, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#ffffff' : e.color;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#1c1040';
        ctx.beginPath();
        ctx.arc(-5, -3, 3, 0, Math.PI * 2);
        ctx.arc(5, -3, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Health pips for the tough ones (wider bar for the boss).
      if (e.maxHp > 1) {
        const bw = e.kind === 'tideking' ? 96 : 40;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(e.x - bw / 2, e.y - e.radius - 12, bw, 5);
        ctx.fillStyle = e.color;
        ctx.fillRect(e.x - bw / 2, e.y - e.radius - 12, bw * (e.hp / e.maxHp), 5);
      }
    }
  }

  clear() {
    this.list.length = 0;
    this._pendingOrbs = [];
  }
}
