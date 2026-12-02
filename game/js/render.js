// render.js — one job: the painted world behind the action. A layered night
// sky with drifting cloud banks and a warm gold haze over the sea line, a
// low moon with its shimmer on the water, the night sea with the lamp beam's
// light pool sliding across it, drifting fog, and the lighthouse of Karang
// Senja itself with its sweeping lamp beam. No images: all gradients.
import { WORLD, PALETTE, rand } from './world.js';

export class Background {
  constructor() {
    this.stars = [];
    for (let i = 0; i < 130; i++) {
      this.stars.push({
        x: rand(0, WORLD.width),
        y: rand(0, 560),
        r: rand(0.6, 2.2),
        tw: rand(0, Math.PI * 2),
        speed: rand(0.6, 2.2),
      });
    }
    // A few bright hero stars that read even when the shot is shrunk.
    this.heroStars = [];
    for (let i = 0; i < 14; i++) {
      this.heroStars.push({
        x: rand(40, WORLD.width - 40),
        y: rand(30, 480),
        r: rand(2.2, 3.4),
        tw: rand(0, Math.PI * 2),
      });
    }
    // Slow cloud banks, darker than the sky, lit from below by the lamp.
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: rand(0, WORLD.width),
        y: rand(60, 420),
        w: rand(220, 420),
        h: rand(26, 54),
        speed: rand(4, 11),
        lit: i % 2 === 0,
      });
    }
    // Mist ribbons that slide along the sea line.
    this.fog = [];
    for (let i = 0; i < 9; i++) {
      this.fog.push({
        x: rand(0, WORLD.width),
        y: WORLD.seaY - 14 + rand(0, 66),
        w: rand(160, 340),
        speed: rand(8, 18),
        bright: i % 3 === 0,
      });
    }
    this.wavePhase = 0;
  }

  draw(ctx, time, lampOn, beamAngle) {
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.seaY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.seaY);

    // Warm gold haze over the sea line, strongest behind the lamp.
    const haze = ctx.createRadialGradient(
      WORLD.lampX, WORLD.seaY, 20, WORLD.lampX, WORLD.seaY, 620,
    );
    haze.addColorStop(0, 'rgba(232, 160, 76, 0.34)');
    haze.addColorStop(0.55, 'rgba(232, 160, 76, 0.12)');
    haze.addColorStop(1, 'rgba(232, 160, 76, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, WORLD.seaY - 260, WORLD.width, 260);

    // Stars.
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.speed + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of this.heroStars) {
      const a = 0.6 + 0.4 * Math.sin(time * 1.8 + s.tw);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * 0.5;
      ctx.beginPath();
      ctx.moveTo(s.x - s.r * 3, s.y);
      ctx.lineTo(s.x + s.r * 3, s.y);
      ctx.moveTo(s.x, s.y - s.r * 3);
      ctx.lineTo(s.x, s.y + s.r * 3);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#fff6d8';
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Drifting cloud banks.
    for (const c of this.clouds) {
      const cx = (((c.x + time * c.speed) % (WORLD.width + 480)) + WORLD.width + 480) % (WORLD.width + 480) - 240;
      ctx.fillStyle = c.lit ? PALETTE.cloudLit : PALETTE.cloud;
      ctx.globalAlpha = c.lit ? 0.55 : 0.7;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - c.w * 0.28, c.y + c.h * 0.22, c.w * 0.3, c.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + c.w * 0.3, c.y + c.h * 0.18, c.w * 0.26, c.h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Low moon, upper right — set over open water so its reflection column
    // falls on the sea, not on the right cliff.
    const moon = ctx.createRadialGradient(950, 100, 8, 950, 100, 70);
    moon.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
    moon.addColorStop(0.35, 'rgba(255, 244, 200, 0.25)');
    moon.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(950, 100, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(950, 100, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 190, 130, 0.7)';
    ctx.beginPath();
    ctx.arc(942, 92, 6, 0, Math.PI * 2);
    ctx.arc(958, 108, 4, 0, Math.PI * 2);
    ctx.fill();

    // Distant cliffs, left and right, with a gold rim where the lamp catches them.
    ctx.fillStyle = '#0d1734';
    ctx.beginPath();
    ctx.moveTo(0, WORLD.seaY);
    ctx.lineTo(0, 470);
    ctx.lineTo(120, 520);
    ctx.lineTo(210, 610);
    ctx.lineTo(260, WORLD.seaY);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(WORLD.width, WORLD.seaY);
    ctx.lineTo(WORLD.width, 500);
    ctx.lineTo(1160, 540);
    ctx.lineTo(1060, 620);
    ctx.lineTo(1020, WORLD.seaY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 122, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(120, 520);
    ctx.lineTo(210, 610);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(WORLD.width, 500);
    ctx.lineTo(1160, 540);
    ctx.lineTo(1060, 620);
    ctx.stroke();

    // Sea.
    const sea = ctx.createLinearGradient(0, WORLD.seaY, 0, WORLD.height);
    sea.addColorStop(0, PALETTE.seaTop);
    sea.addColorStop(1, PALETTE.seaDeep);
    ctx.fillStyle = sea;
    ctx.fillRect(0, WORLD.seaY, WORLD.width, WORLD.height - WORLD.seaY);
    // Bright horizon line where the sea meets the sky.
    ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
    ctx.fillRect(0, WORLD.seaY - 1, WORLD.width, 2);

    // Moonlight reflection: a shimmering column under the moon.
    for (let row = 0; row < 5; row++) {
      const y = WORLD.seaY + 16 + row * 22;
      const w = 60 + row * 34;
      const flick = 0.5 + 0.5 * Math.sin(time * 2.2 + row * 1.9);
      ctx.globalAlpha = 0.10 + 0.22 * flick;
      ctx.fillStyle = PALETTE.moonShimmer;
      const x0 = 950 - w / 2 + Math.sin(time * 1.3 + row) * 10;
      ctx.fillRect(x0, y, w, 3);
    }
    ctx.globalAlpha = 1;

    // Wave lines, near rows brighter than far rows.
    for (let row = 0; row < 6; row++) {
      const y = WORLD.seaY + 22 + row * 20;
      ctx.strokeStyle = `rgba(140, 190, 255, ${0.30 - row * 0.035})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= WORLD.width; x += 16) {
        const yy = y + Math.sin(x * 0.02 + time * 1.4 + row * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    // Gold sparkle where the lamp light kisses the water at the tower base.
    for (let i = 0; i < 7; i++) {
      const y = WORLD.seaY + 26 + i * 12;
      const w = 130 - i * 12;
      const flick = 0.5 + 0.5 * Math.sin(time * 2.6 + i * 1.4);
      ctx.globalAlpha = 0.12 + 0.3 * flick;
      ctx.fillStyle = PALETTE.lampShimmer;
      ctx.fillRect(WORLD.lampX - w / 2, y, w, 2.5);
    }
    ctx.globalAlpha = 1;

    // The beam's light pool sliding across the sea as the lamp sweeps.
    if (lampOn) {
      const s = Math.sin(beamAngle);
      if (s > 0.06) {
        const t = (WORLD.seaY + 34 - WORLD.lampY) / s;
        const px = WORLD.lampX + Math.cos(beamAngle) * t;
        if (px > 40 && px < WORLD.width - 40) {
          const pool = ctx.createRadialGradient(px, WORLD.seaY + 34, 4, px, WORLD.seaY + 34, 130);
          pool.addColorStop(0, 'rgba(255, 217, 122, 0.5)');
          pool.addColorStop(1, 'rgba(255, 217, 122, 0)');
          ctx.fillStyle = pool;
          ctx.save();
          ctx.translate(px, WORLD.seaY + 34);
          ctx.scale(1, 0.22);
          ctx.beginPath();
          ctx.arc(0, 0, 130, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Lighthouse: striped tower on a rock at the centre of the sea line.
    const baseY = WORLD.height - 6;
    const towerTop = WORLD.lampY + 26;
    ctx.fillStyle = '#101c3d';
    ctx.beginPath();
    ctx.moveTo(WORLD.lampX - 95, baseY);
    ctx.lineTo(WORLD.lampX - 62, WORLD.seaY + 34);
    ctx.lineTo(WORLD.lampX + 62, WORLD.seaY + 34);
    ctx.lineTo(WORLD.lampX + 95, baseY);
    ctx.closePath();
    ctx.fill();
    // Tower stripes.
    const stripes = ['#e8ddc0', '#b3402e', '#e8ddc0', '#b3402e', '#e8ddc0'];
    const towerH = WORLD.seaY + 34 - towerTop;
    const stripeH = towerH / stripes.length;
    for (let i = 0; i < stripes.length; i++) {
      const y0 = towerTop + i * stripeH;
      const w0 = 30 + (1 - i / stripes.length) * 10;
      const w1 = 30 + (1 - (i + 1) / stripes.length) * 10;
      ctx.fillStyle = stripes[i];
      ctx.beginPath();
      ctx.moveTo(WORLD.lampX - w0, y0);
      ctx.lineTo(WORLD.lampX + w0, y0);
      ctx.lineTo(WORLD.lampX + w1, y0 + stripeH);
      ctx.lineTo(WORLD.lampX - w1, y0 + stripeH);
      ctx.closePath();
      ctx.fill();
    }
    // Warm spill from the lamp room down the top of the tower.
    if (lampOn) {
      const spill = ctx.createLinearGradient(0, towerTop, 0, towerTop + 90);
      spill.addColorStop(0, 'rgba(255, 217, 122, 0.4)');
      spill.addColorStop(1, 'rgba(255, 217, 122, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.moveTo(WORLD.lampX - 40, towerTop);
      ctx.lineTo(WORLD.lampX + 40, towerTop);
      ctx.lineTo(WORLD.lampX + 48, towerTop + 90);
      ctx.lineTo(WORLD.lampX - 48, towerTop + 90);
      ctx.closePath();
      ctx.fill();
    }
    // Gallery + lamp room.
    ctx.fillStyle = '#22304f';
    ctx.fillRect(WORLD.lampX - 46, towerTop - 12, 92, 14);
    ctx.fillStyle = '#2c3d63';
    ctx.fillRect(WORLD.lampX - 34, WORLD.lampY - 26, 68, 52);
    ctx.fillStyle = lampOn ? '#ffe9ad' : '#5a5344';
    ctx.fillRect(WORLD.lampX - 26, WORLD.lampY - 18, 52, 36);
    if (lampOn) {
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(WORLD.lampX - 26, WORLD.lampY - 18, 52, 10);
    }
    ctx.fillStyle = '#22304f';
    ctx.beginPath();
    ctx.moveTo(WORLD.lampX - 38, WORLD.lampY - 26);
    ctx.lineTo(WORLD.lampX, WORLD.lampY - 46);
    ctx.lineTo(WORLD.lampX + 38, WORLD.lampY - 26);
    ctx.closePath();
    ctx.fill();

    // Lamp glow + sweeping beam (the light the player defends).
    if (lampOn) {
      // Wide soft halo, then a hot core, then a white heart.
      const halo = ctx.createRadialGradient(WORLD.lampX, WORLD.lampY, 10, WORLD.lampX, WORLD.lampY, 230);
      halo.addColorStop(0, 'rgba(255, 233, 173, 0.34)');
      halo.addColorStop(1, 'rgba(255, 233, 173, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(WORLD.lampX, WORLD.lampY, 230, 0, Math.PI * 2);
      ctx.fill();
      const glow = ctx.createRadialGradient(WORLD.lampX, WORLD.lampY, 6, WORLD.lampX, WORLD.lampY, 120);
      glow.addColorStop(0, 'rgba(255, 233, 173, 0.8)');
      glow.addColorStop(1, 'rgba(255, 233, 173, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(WORLD.lampX, WORLD.lampY, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 246, 216, 0.95)';
      ctx.beginPath();
      ctx.arc(WORLD.lampX, WORLD.lampY, 12, 0, Math.PI * 2);
      ctx.fill();

      // The beam: a wide soft cone with a bright narrow core.
      ctx.save();
      ctx.translate(WORLD.lampX, WORLD.lampY);
      ctx.rotate(beamAngle);
      const beam = ctx.createLinearGradient(0, 0, 560, 0);
      beam.addColorStop(0, 'rgba(255, 233, 173, 0.5)');
      beam.addColorStop(1, 'rgba(255, 233, 173, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(560, -84);
      ctx.lineTo(560, 84);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      const core = ctx.createLinearGradient(0, 0, 560, 0);
      core.addColorStop(0, 'rgba(255, 246, 216, 0.6)');
      core.addColorStop(1, 'rgba(255, 246, 216, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(560, -26);
      ctx.lineTo(560, 26);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Drifting fog ribbons over the sea line.
    for (const f of this.fog) {
      const fx = (((f.x + time * f.speed) % (WORLD.width + 400)) + WORLD.width + 400) % (WORLD.width + 400) - 200;
      ctx.fillStyle = f.bright ? PALETTE.fogBright : PALETTE.fog;
      ctx.beginPath();
      ctx.ellipse(fx, f.y, f.w / 2, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Painterly vignette: the corners fall away so the lamp holds the frame.
    const vig = ctx.createRadialGradient(
      WORLD.width / 2, WORLD.height / 2, WORLD.height * 0.42,
      WORLD.width / 2, WORLD.height / 2, WORLD.height * 0.95,
    );
    vig.addColorStop(0, 'rgba(4, 6, 16, 0)');
    vig.addColorStop(1, 'rgba(4, 6, 16, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }
}
