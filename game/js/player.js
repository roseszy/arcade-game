// player.js — one job: Nara and her light-skiff. Movement, aiming, firing,
// shield and spread-shot timers, and the skiff's own drawing.
import { WORLD, PALETTE, clamp } from './world.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 500;
    this.y = 620;
    this.radius = 16;
    this.angle = -Math.PI / 2;
    this.fireTimer = 0;
    this.invulnerable = 0;
    this.spreadTimer = 0;
    this.shieldTimer = 0;
    this.slowTimer = 0;
    this.pierceTimer = 0;
    this.alive = true;
    this.trail = [];
  }

  update(dt, input, spawnBolt) {
    if (!this.alive) return;
    const mx = input.moveX;
    const my = input.moveY;
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      this.x = clamp(this.x + (mx / len) * WORLD.playerSpeed * dt, 30, WORLD.width - 30);
      this.y = clamp(this.y + (my / len) * WORLD.playerSpeed * dt, 90, WORLD.height - 40);
    }
    this.angle = Math.atan2(input.mouseY - this.y, input.mouseX - this.x);

    this.fireTimer -= dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.spreadTimer = Math.max(0, this.spreadTimer - dt);
    this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.pierceTimer = Math.max(0, this.pierceTimer - dt);

    if (input.firing && this.fireTimer <= 0) {
      this.fireTimer = WORLD.fireInterval;
      const spread = this.spreadTimer > 0 ? [-0.22, 0, 0.22] : [0];
      for (const off of spread) {
        spawnBolt(this.x + Math.cos(this.angle) * 22, this.y + Math.sin(this.angle) * 22, this.angle + off);
      }
    }

    this.trail.push({ x: this.x, y: this.y, life: 0.28 });
    if (this.trail.length > 22) this.trail.shift();
    for (const t of this.trail) t.life -= dt;
    this.trail = this.trail.filter((t) => t.life > 0);
  }

  get hasShield() {
    return this.shieldTimer > 0;
  }

  get hasPierce() {
    return this.pierceTimer > 0;
  }

  get hasSpread() {
    return this.spreadTimer > 0;
  }

  draw(ctx, time) {
    if (!this.alive) return;
    // Engine trail.
    for (const t of this.trail) {
      ctx.globalAlpha = (t.life / 0.28) * 0.45;
      ctx.fillStyle = PALETTE.ember;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const blink = this.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    // Glow halo: a wide soft wash plus a hot core, so Nara reads as the
    // brightest thing on the water after the lamp itself.
    const halo = ctx.createRadialGradient(this.x, this.y, 6, this.x, this.y, 96);
    halo.addColorStop(0, 'rgba(255, 217, 122, 0.4)');
    halo.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 96, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(this.x, this.y, 4, this.x, this.y, 62);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.7)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 62, 0, Math.PI * 2);
    ctx.fill();

    // Skiff: a little lantern-boat pointing at the aim angle.
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    // Bright outline so the hero reads against the dark tower and sea.
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(-16, -14);
    ctx.lineTo(-24, 0);
    ctx.lineTo(-16, 14);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#a86a2e';
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(-16, -14);
    ctx.lineTo(-24, 0);
    ctx.lineTo(-16, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(2, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(2, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    // Bow lamp.
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillRect(20, -3.5, 11, 7);
    ctx.restore();

    // Shield ring.
    if (this.hasShield) {
      ctx.strokeStyle = 'rgba(125, 255, 176, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 30 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
