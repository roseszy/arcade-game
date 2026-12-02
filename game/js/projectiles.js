// projectiles.js — one job: the bolts in the air. Player light-bolts and the
// brutes' shadow orbs share the list but never the colour or the target.
import { WORLD, PALETTE } from './world.js';

export class Projectiles {
  constructor() {
    this.list = [];
  }

  spawnPlayerBolt(x, y, angle) {
    this.list.push({
      kind: 'light',
      x, y,
      vx: Math.cos(angle) * WORLD.boltSpeed,
      vy: Math.sin(angle) * WORLD.boltSpeed,
      radius: 6,
      life: 1.4,
      damage: 1,
      hit: new Set(),
    });
  }

  spawnShadowOrb(x, y, angle) {
    this.list.push({
      kind: 'shadow',
      x, y,
      vx: Math.cos(angle) * 210,
      vy: Math.sin(angle) * 210,
      radius: 8,
      life: 4,
      damage: 1,
    });
  }

  update(dt) {
    for (const p of this.list) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.list = this.list.filter(
      (p) => p.life > 0 && p.x > -30 && p.x < WORLD.width + 30 && p.y > -30 && p.y < WORLD.height + 30,
    );
  }

  draw(ctx) {
    for (const p of this.list) {
      if (p.kind === 'light') {
        ctx.strokeStyle = 'rgba(255, 217, 122, 0.45)';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.goldBright;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = PALETTE.shadow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2a1a6e';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  clear() {
    this.list.length = 0;
  }
}
