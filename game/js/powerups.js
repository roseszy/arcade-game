// powerups.js — one job: the gifts the dark drops. Three perks plus a rare
// extra flame, each a floating lantern-orb the player collects by touch.
import { WORLD, PALETTE, rand, pick } from './world.js';

export const POWERUP_TYPES = {
  spread: { color: '#ffd97a', label: 'SPREAD LANTERN', seconds: 12 },
  shield: { color: '#7dffb0', label: 'SHIELD RING', seconds: 20 },
  slow: { color: '#7ec8ff', label: 'SLOW TIDE', seconds: 8 },
  pierce: { color: '#c9a6ff', label: 'PIERCING LIGHT', seconds: 10 },
  flame: { color: '#ff6b35', label: '+1 FLAME', seconds: 0 },
};

export class Powerups {
  constructor() {
    this.list = [];
    this.dropChance = 0.1;
  }

  maybeDrop(x, y, lives) {
    if (Math.random() > this.dropChance) return;
    const kinds = ['spread', 'shield', 'slow', 'pierce'];
    if (lives < WORLD.maxLives && Math.random() < 0.18) kinds.push('flame');
    this.drop(pick(kinds), x, y);
  }

  drop(kind, x, y) {
    this.list.push({ kind, x, y, vy: 34, life: 9, phase: Math.random() * Math.PI * 2 });
  }

  update(dt, player, apply) {
    for (const p of this.list) {
      p.y += p.vy * dt;
      p.phase += dt * 3;
      p.life -= dt;
      if (p.y > WORLD.height - 30) p.y = WORLD.height - 30;
      const dx = p.x - player.x;
      const dy = p.y - player.y;
      if (player.alive && dx * dx + dy * dy < 34 * 34) {
        p.taken = true;
        apply(p.kind);
      }
    }
    this.list = this.list.filter((p) => !p.taken && p.life > 0);
  }

  draw(ctx, time) {
    for (const p of this.list) {
      const def = POWERUP_TYPES[p.kind];
      const blink = p.life < 2 && Math.floor(time * 6) % 2 === 0;
      if (blink) continue;
      const bob = Math.sin(p.phase) * 4;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      glow.addColorStop(0, def.color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b1026';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#0b1026';
      ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.kind === 'spread' ? 'S' : p.kind === 'shield' ? 'O' : p.kind === 'slow' ? 'T' : p.kind === 'pierce' ? 'P' : '+', 0, 1);
      ctx.restore();
    }
    ctx.textBaseline = 'alphabetic';
  }

  clear() {
    this.list.length = 0;
  }
}
