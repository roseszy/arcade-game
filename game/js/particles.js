// particles.js — one job: juice. Ember bursts, shockwave rings, floating
// score popups and the screen-shake value the renderer consumes.
import { rand, PALETTE } from './world.js';

export class Particles {
  constructor() {
    this.sparks = [];
    this.rings = [];
    this.popups = [];
    this.shake = 0;
    this.hitStop = 0;
  }

  burst(x, y, color, count, speed = 260) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = rand(speed * 0.25, speed);
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: rand(0.3, 0.8),
        maxLife: 0.8,
        size: rand(2, 5),
        color,
      });
    }
    if (this.sparks.length > 420) this.sparks.splice(0, this.sparks.length - 420);
  }

  ring(x, y, color, maxRadius = 90) {
    this.rings.push({ x, y, radius: 8, maxRadius, life: 0.45, maxLife: 0.45, color });
  }

  popup(x, y, text, color = PALETTE.goldBright, size = 20) {
    this.popups.push({ x, y, text, color, size, life: 1.1, maxLife: 1.1 });
    if (this.popups.length > 24) this.popups.shift();
  }

  addShake(amount) {
    this.shake = Math.min(18, this.shake + amount);
  }

  addHitStop(seconds) {
    this.hitStop = Math.max(this.hitStop, seconds);
  }

  update(dt) {
    if (this.hitStop > 0) this.hitStop -= dt;
    this.shake = Math.max(0, this.shake - dt * 34);
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.vy -= 26 * dt;
      s.life -= dt;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const r of this.rings) {
      r.radius += (r.maxRadius / r.maxLife) * dt;
      r.life -= dt;
    }
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const p of this.popups) {
      p.y -= 42 * dt;
      p.life -= dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  get frozen() {
    return this.hitStop > 0;
  }

  get shakeOffset() {
    if (this.shake <= 0.2) return { x: 0, y: 0 };
    return {
      x: rand(-this.shake, this.shake) * 0.5,
      y: rand(-this.shake, this.shake) * 0.5,
    };
  }

  draw(ctx) {
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const r of this.rings) {
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.8;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const p of this.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.6)));
      ctx.font = `700 ${p.size}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    this.sparks.length = 0;
    this.rings.length = 0;
    this.popups.length = 0;
    this.shake = 0;
    this.hitStop = 0;
  }
}
