// Gobble's Great Escape — the game itself: states, the turkey's physics,
// the farmer's chase, the HUD and the end screens. One job: run the game.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, TURKEY_X,
  ESCAPE_DISTANCE_M, START_LIVES, PALETTE, PHYSICS, runSpeedAt,
} from './config.js';
import { World } from './world.js';
import {
  drawSkyAndGround, drawStageProps, drawTurkey, drawFarmer,
  drawOven, drawKnife, drawHayBale, drawCorn, drawFeastTable, drawFence,
} from './art.js';
import { SoundFX } from './audio.js';

export const GAME_TITLE = "Gobble's Great Escape";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundFX();
    this.world = new World(1);
    this.state = 'title'; // title | play | caught | escaped
    this.time = 0;
    this.score = 0;
    this.bestScore = 0;
    this.lives = START_LIVES;
    this.turkey = this.freshTurkey();
    this.farmer = { x: -40, gap: PHYSICS.farmerBaseGap, searching: false, searchTimer: 0 };
    this.runPhase = 0;
    this.invulnerableTimer = 0;
    this.flashTimer = 0;
    this.banner = null; // { text, sub, timer } — stage-change captions
    this.hideTimer = 0;
    this.lastStageId = 'farmyard';
    this.shotMode = false; // frozen staged scene, for screenshots
    this._bannerShown = new Set();
  }

  freshTurkey() {
    return {
      x: TURKEY_X, y: GROUND_Y, vy: 0,
      airborne: false, jumps: 0, ducking: false, hiding: false,
    };
  }

  startRun(seed = 1) {
    this.world.reset(seed);
    this.state = 'play';
    this.score = 0;
    this.lives = START_LIVES;
    this.turkey = this.freshTurkey();
    this.farmer = { x: -40, gap: PHYSICS.farmerBaseGap, searching: false, searchTimer: 0 };
    this.invulnerableTimer = 0;
    this.flashTimer = 0;
    this.hideTimer = 0;
    this.lastStageId = 'farmyard';
    this._bannerShown = new Set(['farmyard']);
    this.showBanner('THE FARMYARD', 'Dawn on the farm — run, Gobble, run!');
    this.sound.unlock();
    this.sound.startMusic();
    this.sound.gobble();
  }

  showBanner(text, sub) {
    this.banner = { text, sub, timer: 2.4 };
  }

  turkeySpeed() {
    return runSpeedAt(this.world.distanceM);
  }

  // The farmer closes in whenever the turkey is hurt or hides; he falls
  // back a little for every clean metre the turkey runs.
  updateFarmer(dt) {
    const farmer = this.farmer;
    if (farmer.searching) {
      farmer.searchTimer -= dt;
      if (farmer.searchTimer <= 0) {
        farmer.searching = false;
        farmer.gap += 30;
      }
      return;
    }
    farmer.gap -= PHYSICS.farmerSurge * dt * 0.12;
    farmer.gap = Math.max(PHYSICS.farmerCatchGap, farmer.gap);
    farmer.x = this.turkey.x - 40 - farmer.gap;
  }

  hurtTurkey() {
    this.lives -= 1;
    this.invulnerableTimer = PHYSICS.invulnerableSeconds;
    this.flashTimer = 0.35;
    this.farmer.gap = Math.max(PHYSICS.farmerCatchGap, this.farmer.gap - 46);
    this.turkey.x = Math.min(this.turkey.x + PHYSICS.knockbackPx, TURKEY_X + 120);
    this.sound.hit();
    if (this.lives <= 0) this.endRun('caught');
  }

  endRun(outcome) {
    this.state = outcome; // 'caught' or 'escaped'
    this.sound.stopMusic();
    if (outcome === 'caught') this.sound.caught();
    else this.sound.escapedFanfare();
    if (this.score > this.bestScore) this.bestScore = this.score;
  }

  update(dt, input) {
    this.time += dt;
    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (input.mutePressed) this.sound.toggleMute();

    if (this.state === 'title') {
      if (input.anyPressed || input.jumpPressed) this.startRun(1);
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (input.restartPressed || input.jumpPressed) this.startRun(1);
      return;
    }
    if (this.shotMode) return; // frozen staged scene

    // --- play state ---
    const speed = this.turkeySpeed();
    const turkey = this.turkey;
    turkey.ducking = input.duckHeld && !turkey.airborne;

    // Jump, with one double-jump in the air.
    if (input.jumpPressed) {
      if (!turkey.airborne) {
        turkey.vy = PHYSICS.jumpVelocity;
        turkey.airborne = true;
        turkey.jumps = 1;
        this.sound.jump();
      } else if (turkey.jumps < 2) {
        turkey.vy = PHYSICS.doubleJumpVelocity;
        turkey.jumps = 2;
        this.sound.jump();
      }
    }
    if (turkey.airborne) {
      turkey.vy += PHYSICS.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= GROUND_Y) {
        turkey.y = GROUND_Y;
        turkey.vy = 0;
        turkey.airborne = false;
        turkey.jumps = 0;
        this.sound.land();
      }
    }
    turkey.x += (TURKEY_X - turkey.x) * Math.min(1, dt * 2.2);

    this.world.update(dt, speed);
    this.runPhase += dt * PHYSICS.runBobHz;
    this.score += speed * dt * 0.12;

    // Hiding: ducking behind a hay bale makes the farmer stop and search.
    const hay = this.world.hayUnder(turkey);
    const wasHiding = turkey.hiding;
    turkey.hiding = Boolean(hay) && turkey.ducking;
    if (turkey.hiding && !wasHiding) {
      this.sound.hideRustle();
      this.farmer.searching = true;
      this.farmer.searchTimer = PHYSICS.farmerSearchPause;
      this.hideTimer = PHYSICS.farmerSearchPause;
      this.score += 25;
    }
    if (turkey.hiding) this.farmer.gap += 26 * dt;

    this.updateFarmer(dt);

    // Collisions, skipped while invulnerable or hidden.
    if (this.invulnerableTimer <= 0 && !turkey.hiding) {
      const hit = this.world.checkCollisions(turkey);
      if (hit) {
        if (hit.kind === 'corn') {
          this.score += 50;
          this.sound.cornPickup();
        } else if (hit.kind === 'hurt') {
          if (hit.obstacle.type === 'oven') this.sound.ovenSizzle();
          else this.sound.knifeWhoosh();
          this.hurtTurkey();
        }
      }
    } else {
      // Still collect corn while flashing — the pickup is its own check.
      const box = this.world.turkeyBox(turkey);
      for (const obstacle of this.world.obstacles) {
        if (obstacle.type === 'corn' && !obstacle.hit
          && World.boxesOverlap(box, this.world.obstacleBox(obstacle))) {
          obstacle.hit = true;
          this.score += 50;
          this.sound.cornPickup();
        }
      }
    }

    // The farmer catches the turkey when the gap closes completely.
    if (this.farmer.gap <= PHYSICS.farmerCatchGap + 1 && this.invulnerableTimer <= 0) {
      this.sound.spotted();
      this.hurtTurkey();
    }

    // Stage changes: banner + a gobble.
    const stage = this.world.stage();
    if (stage.id !== this.lastStageId) {
      this.lastStageId = stage.id;
      this.showBanner(stage.name, stage.caption);
      this.sound.gobble();
    }

    // Escape: reach the feast table at the end of the kitchen.
    if (this.world.distanceM >= ESCAPE_DISTANCE_M) {
      this.score += 500;
      this.endRun('escaped');
    }
  }

  render() {
    const ctx = this.ctx;
    const stage = this.world.stage();
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawSkyAndGround(ctx, stage, this.world.scrollX, this.time);
    drawStageProps(ctx, stage, this.world.scrollX);

    if (this.state === 'escaped') {
      drawFeastTable(ctx, TURKEY_X + 180, GROUND_Y, this.time);
    }

    // Obstacles, back to front.
    for (const obstacle of this.world.obstacles) {
      if (obstacle.type === 'oven') drawOven(ctx, obstacle.x, GROUND_Y, this.time);
      else if (obstacle.type === 'knife') drawKnife(ctx, obstacle.x, GROUND_Y, { time: this.time, swing: obstacle.hit ? 0.9 : 0 });
      else if (obstacle.type === 'hay') drawHayBale(ctx, obstacle.x, GROUND_Y);
      else if (obstacle.type === 'corn') drawCorn(ctx, obstacle.x, GROUND_Y - 30, this.time);
      else if (obstacle.type === 'fence') drawFence(ctx, obstacle.x, GROUND_Y);
    }

    const turkey = this.turkey;
    const hiding = turkey.hiding;
    if (this.state !== 'caught') {
      // On the title screen the turkey stands clear of the title card.
      const turkeyX = this.state === 'title' ? 860 : turkey.x;
      drawTurkey(ctx, turkeyX, turkey.y, {
        runPhase: this.runPhase,
        airborne: turkey.airborne,
        ducking: turkey.ducking,
        hiding,
        invulnerable: this.invulnerableTimer > 0,
        time: this.time,
      });
      if (hiding) {
        ctx.fillStyle = '#4a2c14';
        ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Shhh… hidden!', turkey.x, turkey.y - 96);
      }
    }

    if (this.state === 'play' || this.state === 'caught') {
      drawFarmer(ctx, this.farmer.x, GROUND_Y, {
        runPhase: this.runPhase * 1.15,
        searching: this.farmer.searching,
        time: this.time,
      });
    }

    if (this.state === 'play') this.drawHud(ctx);
    if (this.banner && this.state === 'play') this.drawBanner(ctx);
    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(192, 57, 43, ${this.flashTimer * 1.4})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    if (this.state === 'title') this.drawTitle(ctx);
    if (this.state === 'caught') this.drawEndScreen(ctx, false);
    if (this.state === 'escaped') this.drawEndScreen(ctx, true);
  }

  drawHud(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(74, 44, 20, 0.82)';
    roundRectPath(ctx, 12, 12, 560, 54, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(this.score)}`, 26, 34);
    ctx.fillText(`${Math.floor(this.world.distanceM)} m`, 26, 58);
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText(this.world.stage().name, 470, 34);
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText(`${ESCAPE_DISTANCE_M} m to freedom`, 470, 56);

    // Lives as hearts, top right.
    for (let i = 0; i < START_LIVES; i += 1) {
      const x = CANVAS_WIDTH - 120 + i * 40;
      const y = 38;
      ctx.fillStyle = i < this.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(x, y + 8);
      ctx.bezierCurveTo(x - 14, y - 6, x - 6, y - 16, x, y - 6);
      ctx.bezierCurveTo(x + 6, y - 16, x + 14, y - 6, x, y + 8);
      ctx.fill();
    }
    // Distance progress bar.
    const progress = Math.min(1, this.world.distanceM / ESCAPE_DISTANCE_M);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    roundRectPath(ctx, 12, 74, 300, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    roundRectPath(ctx, 12, 74, 300 * progress, 10, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ESCAPE', 320, 83);
    ctx.restore();
  }

  drawBanner(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.banner.timer);
    ctx.fillStyle = 'rgba(74, 44, 20, 0.85)';
    roundRectPath(ctx, CANVAS_WIDTH / 2 - 260, 120, 520, 84, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.banner.text, CANVAS_WIDTH / 2, 156);
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillText(this.banner.sub, CANVAS_WIDTH / 2, 186);
    ctx.restore();
  }

  drawTitle(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(40, 20, 8, 0.45)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    // Title card.
    ctx.fillStyle = 'rgba(74, 44, 20, 0.92)';
    roundRectPath(ctx, 130, 62, 700, 250, 18);
    ctx.fill();
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("GOBBLE'S GREAT", CANVAS_WIDTH / 2, 132);
    ctx.fillText('ESCAPE', CANVAS_WIDTH / 2, 192);
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', CANVAS_WIDTH / 2, 232);
    ctx.fillText('Outrun him from the farmyard to the feast table!', CANVAS_WIDTH / 2, 262);
    ctx.fillText('Dodge the oven. Duck the carving knife. Hide in the hay.', CANVAS_WIDTH / 2, 292);

    // Controls card.
    ctx.fillStyle = 'rgba(74, 44, 20, 0.85)';
    roundRectPath(ctx, 230, 340, 500, 110, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)', CANVAS_WIDTH / 2, 372);
    ctx.fillText('DOWN — duck & hide behind hay bales', CANVAS_WIDTH / 2, 402);
    ctx.fillText('R — restart    •    M — mute', CANVAS_WIDTH / 2, 432);
    const blink = this.shotMode || Math.floor(this.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
      ctx.fillText('— PRESS SPACE OR CLICK TO RUN —', CANVAS_WIDTH / 2, 500);
    }
    ctx.restore();
  }

  drawEndScreen(ctx, escaped) {
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 5, 0.55)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'rgba(74, 44, 20, 0.94)';
    roundRectPath(ctx, 180, 96, 600, 300, 18);
    ctx.fill();
    ctx.strokeStyle = escaped ? '#27ae60' : '#c0392b';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7bed9f' : '#ff7675';
    ctx.font = 'bold 58px "Trebuchet MS", sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 176);
    ctx.fillStyle = PALETTE.hudCream;
    ctx.font = '21px "Trebuchet MS", sans-serif';
    if (escaped) {
      ctx.fillText('Gobble made it to the feast table —', CANVAS_WIDTH / 2, 222);
      ctx.fillText('as a GUEST, not the dinner!', CANVAS_WIDTH / 2, 250);
    } else {
      ctx.fillText('The farmer got his Thanksgiving dinner…', CANVAS_WIDTH / 2, 222);
      ctx.fillText('…almost. Gobble lives to run another day.', CANVAS_WIDTH / 2, 250);
    }
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(
      `SCORE ${Math.floor(this.score)}   •   ${Math.floor(this.world.distanceM)} m   •   BEST ${Math.floor(Math.max(this.bestScore, this.score))}`,
      CANVAS_WIDTH / 2, 306,
    );
    const blink = this.shotMode || Math.floor(this.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = PALETTE.hudCream;
      ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
      ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', CANVAS_WIDTH / 2, 360);
    }
    ctx.restore();
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
