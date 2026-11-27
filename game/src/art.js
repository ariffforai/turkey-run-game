// Gobble's Great Escape — every picture in the game, drawn in code.
// No image files: the turkey, the farmer, the oven, the carving knife, the
// hay bales and all three stages are canvas paths in an autumn palette.

import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSkyAndGround(ctx, stage, scrollX, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(0.55, stage.sky[1]);
  gradient.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  // Low autumn sun with a slow wobble, and three drifting clouds.
  const sunX = 800 + Math.sin(time * 0.25) * 8;
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath();
  ctx.arc(sunX, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 242, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, 84, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 235, 0.92)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 340 + 120 - scrollX * 0.12) % (CANVAS_WIDTH + 220) + CANVAS_WIDTH + 220) % (CANVAS_WIDTH + 220) - 110;
    const cy = 66 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling hills behind the run.
  ctx.fillStyle = stage.id === 'kitchen' ? '#a86a3c' : '#7a4a22';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH; x += 24) {
    const hill = Math.sin((x + scrollX * 0.3) * 0.006) * 26 + Math.sin((x + scrollX * 0.3) * 0.017) * 10;
    ctx.lineTo(x, GROUND_Y - 66 - hill);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Ground with a scrolling furrow pattern.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  const offset = scrollX % 64;
  for (let x = -offset; x < CANVAS_WIDTH; x += 64) {
    ctx.fillRect(x, GROUND_Y + 14, 34, 6);
    ctx.fillRect(x + 20, GROUND_Y + 46, 30, 5);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 4);
}

export function drawStageProps(ctx, stage, scrollX) {
  if (stage.id === 'farmyard') {
    // Fence posts and a red barn in the distance.
    ctx.fillStyle = '#5d3a1a';
    const off = scrollX % 120;
    for (let x = -off; x < CANVAS_WIDTH; x += 120) {
      ctx.fillRect(x, GROUND_Y - 58, 8, 58);
      ctx.fillRect(x + 8, GROUND_Y - 46, 112, 6);
      ctx.fillRect(x + 8, GROUND_Y - 26, 112, 6);
    }
    const barnX = 700 - ((scrollX * 0.4) % 1400);
    ctx.fillStyle = '#a93226';
    ctx.fillRect(barnX, GROUND_Y - 150, 150, 84);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 148);
    ctx.lineTo(barnX + 75, GROUND_Y - 196);
    ctx.lineTo(barnX + 162, GROUND_Y - 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(barnX + 55, GROUND_Y - 84, 40, 84);
    ctx.strokeStyle = '#7b241c';
    ctx.lineWidth = 4;
    ctx.strokeRect(barnX + 55, GROUND_Y - 84, 40, 84);
  } else if (stage.id === 'barn') {
    // Hay stacks and hanging lanterns inside the barn.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 46);
    const off = scrollX % 260;
    for (let x = -off; x < CANVAS_WIDTH; x += 260) {
      ctx.fillStyle = '#4a2c14';
      ctx.fillRect(x, 0, 14, GROUND_Y);
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(x + 7, 74, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
      ctx.beginPath();
      ctx.arc(x + 7, 74, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Kitchen: chequered tiles and a window with the farm outside.
    ctx.fillStyle = '#f3e2c2';
    for (let ty = 0; ty < 4; ty += 1) {
      for (let tx = 0; tx < 16; tx += 1) {
        if ((tx + ty) % 2 === 0) {
          ctx.fillStyle = '#e8cfa5';
          ctx.fillRect(tx * 64, ty * 52, 64, 52);
        }
      }
    }
    ctx.fillStyle = '#8ec6e8';
    ctx.fillRect(96, 44, 220, 130);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(198, 44, 12, 130);
    ctx.fillRect(96, 102, 220, 12);
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.arc(150, 150, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(146, 168, 8, 10);
  }
}

// The hero: a plump brown turkey, mid-stride, tail fanned, beak open in a
// gobble. Facing right. (x, y) is the feet position on the ground.
export function drawTurkey(ctx, x, y, opts = {}) {
  const {
    runPhase = 0, airborne = false, ducking = false, hiding = false,
    scale = 1, invulnerable = false, time = 0,
  } = opts;
  if (hiding) return; // tucked behind the hay — only a feather tip shows.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (invulnerable && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  const bob = airborne ? 0 : Math.sin(runPhase) * 3;
  const squash = ducking ? 0.72 : 1;

  // Fanned tail feathers.
  ctx.save();
  ctx.translate(-26, -34 * squash + bob);
  ctx.rotate(-0.5);
  const featherColours = [PALETTE.featherRed, PALETTE.featherOrange, PALETTE.featherGold, PALETTE.featherRed, PALETTE.featherOrange];
  featherColours.forEach((colour, i) => {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -40, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Legs, scissoring while running.
  const legSwing = airborne ? 14 : Math.sin(runPhase) * 12;
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -22 * squash + bob);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -22 * squash + bob);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body: a plump teardrop.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(0, -34 * squash + bob, 30, 26 * squash, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.ellipse(-6, -42 * squash + bob, 16, 12 * squash, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping a little.
  const flap = airborne ? -0.5 : Math.sin(runPhase * 1.3) * 0.18;
  ctx.save();
  ctx.translate(-4, -36 * squash + bob);
  ctx.rotate(flap);
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-8, 0, 18, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(22, -58 * squash + bob, 9, 16 * squash, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5d7c4';
  ctx.beginPath();
  ctx.arc(28, -74 * squash + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak, open in a gobble.
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(38, -76 * squash + bob);
  ctx.lineTo(52, -72 * squash + bob);
  ctx.lineTo(38, -68 * squash + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle and panicked eye.
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.ellipse(33, -64 * squash + bob, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(31, -77 * squash + bob, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(32, -78 * squash + bob, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The farmer: red shirt, blue overalls, straw hat, pitchfork in hand,
// leaning forward in a determined chase. (x, y) is the feet position.
export function drawFarmer(ctx, x, y, opts = {}) {
  const { runPhase = 0, searching = false, scale = 1, time = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.abs(Math.sin(runPhase)) * -4;

  // Legs, pumping.
  const swing = Math.sin(runPhase) * 14;
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52 + bob);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52 + bob);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -18, -92 + bob, 40, 46, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18, -104 + bob, 40, 16);
  ctx.fillStyle = '#f5d7c4';
  ctx.beginPath();
  ctx.arc(6, -116 + bob, 13, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = '#e6b800';
  ctx.beginPath();
  ctx.ellipse(6, -126 + bob, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(6, -128 + bob, 12, Math.PI, 0);
  ctx.fill();

  // Moustache, eyebrows and a very determined eye.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-4, -112 + bob, 20, 4);
  ctx.fillRect(2, -124 + bob, 8, 3);
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(12, -118 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Pitchfork, held high while chasing.
  ctx.save();
  ctx.translate(16, -96 + bob);
  ctx.rotate(searching ? 0.5 : -0.35 + Math.sin(time * 3) * 0.05);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -64);
  ctx.stroke();
  ctx.strokeStyle = '#bdc3c7';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 8, -64);
    ctx.lineTo(i * 8, -80);
    ctx.stroke();
  }
  ctx.restore();

  // Speech: "!" while closing in, "?" while searching the hay.
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = searching ? '#2c3e50' : '#c0392b';
  ctx.fillText(searching ? '?' : '!', 34, -142 + bob);
  ctx.restore();
}

// A glowing oven with its door ajar — jump it or take the heat.
export function drawOven(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5d6d7e';
  roundRect(ctx, -34, -72, 68, 72, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenSteel;
  roundRect(ctx, -28, -66, 56, 60, 6);
  ctx.fill();
  const flicker = 0.75 + Math.sin(time * 9) * 0.25;
  ctx.fillStyle = `rgba(255, 107, 53, ${flicker})`;
  roundRect(ctx, -20, -56, 40, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(-20, -56, 40, 6);
  ctx.fillStyle = '#f5f5f5';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-14 + i * 14, -14, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -80);
  ctx.restore();
}

// A carving knife, stuck in the ground and wobbling, or swinging.
export function drawKnife(ctx, x, y, opts = {}) {
  const { swing = 0, time = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing + Math.sin(time * 2.4) * 0.06);
  // Blade.
  const blade = ctx.createLinearGradient(0, -66, 0, 0);
  blade.addColorStop(0, '#f5f6fa');
  blade.addColorStop(1, '#b2bec3');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(-7, -52);
  ctx.quadraticCurveTo(0, -70, 9, -52);
  ctx.lineTo(9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7f8c8d';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#5d3a1a';
  roundRect(ctx, -8, -4, 18, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -78);
  ctx.restore();
}

// A hay bale: a hiding spot. Duck behind it and the farmer searches.
export function drawHayBale(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.hayGold;
  ctx.beginPath();
  ctx.ellipse(0, -26, 42, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b7950b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -26, 30, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -26, 16, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(183, 149, 11, 0.7)';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 10, -50);
    ctx.lineTo(i * 12, -8);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a2c14';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE!', 0, -58);
  ctx.restore();
}

export function drawCorn(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4 + x) * 4);
  ctx.fillStyle = PALETTE.cornYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 18, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * 5, 0, 2, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#27ae60';
  ctx.beginPath();
  ctx.moveTo(-4, -16);
  ctx.quadraticCurveTo(-16, -26, -20, -18);
  ctx.quadraticCurveTo(-8, -14, -4, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeastTable(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  // A laden Thanksgiving table: the finish line the turkey runs toward.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-70, -14, 140, 14);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-60, 0, 10, 26);
  ctx.fillRect(50, 0, 10, 26);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(-64, -20, 128, 8);
  // Roast (not our hero — a suspiciously turkey-shaped pie), candles, pie.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(-30, -30, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.ellipse(24, -30, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  const flicker = 0.8 + Math.sin(time * 8) * 0.2;
  ctx.globalAlpha = flicker;
  ctx.beginPath();
  ctx.ellipse(0, -34, 4, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(-3, -26, 6, 6);
  ctx.fillStyle = '#27ae60';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 0, -64);
  ctx.restore();
}

export function drawFence(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-26, -40, 8, 40);
  ctx.fillRect(18, -40, 8, 40);
  ctx.fillRect(-30, -34, 60, 6);
  ctx.fillRect(-30, -16, 60, 6);
  ctx.restore();
}
