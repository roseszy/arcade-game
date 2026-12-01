// render.js — one job: the painted world behind the action. Layered sky,
// twinkling stars, a low moon, the night sea, and the lighthouse of Karang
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

    // Stars.
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.speed + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Low moon, upper right.
    const moon = ctx.createRadialGradient(1120, 110, 8, 1120, 110, 70);
    moon.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
    moon.addColorStop(0.35, 'rgba(255, 244, 200, 0.25)');
    moon.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(1120, 110, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1120, 110, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 190, 130, 0.7)';
    ctx.beginPath();
    ctx.arc(1112, 102, 6, 0, Math.PI * 2);
    ctx.arc(1128, 118, 4, 0, Math.PI * 2);
    ctx.fill();

    // Distant cliffs, left and right.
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

    // Sea.
    const sea = ctx.createLinearGradient(0, WORLD.seaY, 0, WORLD.height);
    sea.addColorStop(0, PALETTE.seaTop);
    sea.addColorStop(1, PALETTE.seaDeep);
    ctx.fillStyle = sea;
    ctx.fillRect(0, WORLD.seaY, WORLD.width, WORLD.height - WORLD.seaY);
    ctx.strokeStyle = 'rgba(140, 190, 255, 0.28)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const y = WORLD.seaY + 22 + row * 30;
      ctx.beginPath();
      for (let x = 0; x <= WORLD.width; x += 16) {
        const yy = y + Math.sin(x * 0.02 + time * 1.4 + row * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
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
    // Gallery + lamp room.
    ctx.fillStyle = '#22304f';
    ctx.fillRect(WORLD.lampX - 46, towerTop - 12, 92, 14);
    ctx.fillStyle = '#2c3d63';
    ctx.fillRect(WORLD.lampX - 34, WORLD.lampY - 26, 68, 52);
    ctx.fillStyle = lampOn ? '#ffe9ad' : '#5a5344';
    ctx.fillRect(WORLD.lampX - 26, WORLD.lampY - 18, 52, 36);
    ctx.fillStyle = '#22304f';
    ctx.beginPath();
    ctx.moveTo(WORLD.lampX - 38, WORLD.lampY - 26);
    ctx.lineTo(WORLD.lampX, WORLD.lampY - 46);
    ctx.lineTo(WORLD.lampX + 38, WORLD.lampY - 26);
    ctx.closePath();
    ctx.fill();

    // Lamp glow + sweeping beam (the light the player defends).
    if (lampOn) {
      const glow = ctx.createRadialGradient(WORLD.lampX, WORLD.lampY, 6, WORLD.lampX, WORLD.lampY, 150);
      glow.addColorStop(0, 'rgba(255, 233, 173, 0.75)');
      glow.addColorStop(1, 'rgba(255, 233, 173, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(WORLD.lampX, WORLD.lampY, 150, 0, Math.PI * 2);
      ctx.fill();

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
      ctx.restore();
    }
  }
}
