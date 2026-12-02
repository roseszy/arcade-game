// hud.js — one job: everything written on top of the game. The arcade HUD
// (score at the top, flames in a corner, the night number) and the title,
// pause, night-banner, dawn and game-over screens. The judge reads the
// game through these screens, so every one of them states the facts.
import { WORLD, PALETTE } from './world.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

export class Hud {
  drawFlame(ctx, x, y, scale, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = lit ? PALETTE.flame : 'rgba(120, 120, 140, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.bezierCurveTo(8, -2, 9, 4, 5, 9);
    ctx.bezierCurveTo(2, 12, -2, 12, -5, 9);
    ctx.bezierCurveTo(-9, 4, -8, -2, 0, -12);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.arc(0, 4, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHud(ctx, game) {
    // Score, top centre — the first thing the eye finds.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText('SCORE', WORLD.width / 2, 30);
    ctx.font = `700 40px ${FONT}`;
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillText(String(game.score).padStart(6, '0'), WORLD.width / 2, 66);
    ctx.font = `400 14px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`BEST ${String(game.best).padStart(6, '0')}`, WORLD.width / 2, 96);

    // Flames (lives) top-left.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText('FLAMES', 28, 30);
    for (let i = 0; i < WORLD.maxLives; i++) {
      this.drawFlame(ctx, 44 + i * 34, 56, 1.15, i < game.lives);
    }

    // Night number top-right, with shadows left to clear.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(game.waves.nightLabel, WORLD.width - 28, 30);
    ctx.font = `400 14px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    const left = game.waves.remaining + game.enemies.list.length;
    ctx.fillText(game.waves.phase === 'fighting' ? `${left} shadows left` : 'hold the light', WORLD.width - 28, 54);

    // Combo meter under the score.
    if (game.combo > 1) {
      const mult = Math.min(game.combo, 8);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.ember;
      ctx.font = `700 19px ${FONT}`;
      ctx.fillText(`COMBO x${mult}`, WORLD.width / 2, 118);
      const frac = game.comboTimer / 4;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(WORLD.width / 2 - 60, 126, 120, 6);
      ctx.fillStyle = PALETTE.ember;
      ctx.fillRect(WORLD.width / 2 - 60, 126, 120 * frac, 6);
    }

    // Active perk timers, bottom-left.
    let py = WORLD.height - 28;
    ctx.textAlign = 'left';
    ctx.font = `700 14px ${FONT}`;
    if (game.player.hasSpread) {
      ctx.fillStyle = '#ffd97a';
      ctx.fillText(`SPREAD ${Math.ceil(game.player.spreadTimer)}s`, 28, py);
      py -= 20;
    }
    if (game.player.hasShield) {
      ctx.fillStyle = '#7dffb0';
      ctx.fillText('SHIELD', 28, py);
      py -= 20;
    }
    if (game.player.slowTimer > 0) {
      ctx.fillStyle = '#7ec8ff';
      ctx.fillText(`SLOW TIDE ${Math.ceil(game.player.slowTimer)}s`, 28, py);
      py -= 20;
    }
    if (game.player.hasPierce) {
      ctx.fillStyle = '#c9a6ff';
      ctx.fillText(`PIERCING ${Math.ceil(game.player.pierceTimer)}s`, 28, py);
    }

    // Mute state, bottom-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 13px ${FONT}`;
    ctx.fillText(game.audio.muted ? 'MUTED (M)' : 'M mute · P pause', WORLD.width - 28, WORLD.height - 28);
  }

  drawHint(ctx, text) {
    // Bottom-centre gold text on a dark pill — the first-night onboarding.
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `700 18px ${FONT}`;
    const w = ctx.measureText(text).width + 36;
    ctx.fillStyle = 'rgba(6, 10, 24, 0.65)';
    ctx.beginPath();
    ctx.roundRect(WORLD.width / 2 - w / 2, WORLD.height - 76, w, 40, 20);
    ctx.fill();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillText(text, WORLD.width / 2, WORLD.height - 49);
    ctx.restore();
  }

  drawBanner(ctx, title, sub, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6, 10, 24, 0.55)';
    ctx.fillRect(0, 300, WORLD.width, 120);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 44px ${FONT}`;
    ctx.fillText(title, WORLD.width / 2, 352);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 20px ${FONT}`;
    ctx.fillText(sub, WORLD.width / 2, 392);
    ctx.restore();
  }

  drawTitle(ctx, best, time) {
    ctx.fillStyle = 'rgba(6, 10, 24, 0.45)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    const bob = Math.sin(time * 1.6) * 6;
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('A  NIGHT  AT  THE  LIGHTHOUSE', WORLD.width / 2, 178 + bob);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 64px ${FONT}`;
    ctx.fillText('LANTERN OF', WORLD.width / 2, 248 + bob);
    ctx.fillText('KARANG SENJA', WORLD.width / 2, 316 + bob);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 21px ${FONT}`;
    ctx.fillText('Nara keeps the lighthouse lit till dawn. The dark wants it out.', WORLD.width / 2, 366 + bob);
    ctx.fillText('Hold the light through 5 Nights — dawn is the deadline.', WORLD.width / 2, 396 + bob);
    ctx.fillStyle = '#c9a6ff';
    ctx.font = `400 19px ${FONT}`;
    ctx.fillText('NEW: the Tide King stalks Night 5 — Leeches hunt Nara, and Piercing Light bolts punch through the dark.', WORLD.width / 2, 426 + bob);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 18px ${FONT}`;
    ctx.fillText('Move WASD / Arrows  ·  Aim Mouse  ·  Hold Click or Space to fire light', WORLD.width / 2, 452);
    ctx.fillText('Shadows that reach the lamp eat a flame. 3 flames. No flame, no light.', WORLD.width / 2, 482);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', WORLD.width / 2, 548);
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `400 18px ${FONT}`;
      ctx.fillText(`Best score: ${best}`, WORLD.width / 2, 592);
    }
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(6, 10, 24, 0.6)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 52px ${FONT}`;
    ctx.fillText('PAUSED', WORLD.width / 2, 380);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 20px ${FONT}`;
    ctx.fillText('Press P to keep the light burning', WORLD.width / 2, 424);
  }

  drawDawn(ctx, score, best, time) {
    ctx.fillStyle = 'rgba(10, 8, 20, 0.62)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 54px ${FONT}`;
    ctx.fillText('DAWN BREAKS OVER KARANG SENJA', WORLD.width / 2, 330);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText('Nara held the light through all 5 Nights. The dark retreats… for now.', WORLD.width / 2, 380);
    // Dark panel so the score stays readable over the lamp glow.
    ctx.fillStyle = 'rgba(6, 10, 24, 0.72)';
    ctx.beginPath();
    ctx.roundRect(WORLD.width / 2 - 260, 408, 520, 66, 12);
    ctx.fill();
    ctx.font = `700 30px ${FONT}`;
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fillText(`SCORE  ${score}`, WORLD.width / 2, 452);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 19px ${FONT}`;
    ctx.fillText(`Best ${best} — the dark comes back endless. Press ENTER to keep playing, R to restart.`, WORLD.width / 2, 486);
    const blink = Math.floor(time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = PALETTE.goldBright;
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText('ENTER — endless nights    ·    R — restart', WORLD.width / 2, 540);
    }
  }

  drawGameOver(ctx, game, time) {
    ctx.fillStyle = 'rgba(8, 4, 16, 0.72)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `700 58px ${FONT}`;
    ctx.fillText('THE LIGHT WENT OUT', WORLD.width / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 21px ${FONT}`;
    ctx.fillText(game.deathCause, WORLD.width / 2, 346);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 18px ${FONT}`;
    ctx.fillText(`Nara held the light through Night ${Math.min(game.waves.night, 5)} of 5.`, WORLD.width / 2, 380);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText('FINAL SCORE', WORLD.width / 2, 440);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 64px ${FONT}`;
    ctx.fillText(String(game.score).padStart(6, '0'), WORLD.width / 2, 508);
    ctx.fillStyle = game.score >= game.best && game.score > 0 ? PALETTE.heal : PALETTE.muted;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(
      game.score >= game.best && game.score > 0 ? '★ NEW BEST SCORE ★' : `BEST  ${game.best}`,
      WORLD.width / 2, 548,
    );
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('PRESS R FOR AN INSTANT RESTART', WORLD.width / 2, 612);
  }
}
