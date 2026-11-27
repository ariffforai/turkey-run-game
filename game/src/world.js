// Gobble's Great Escape — the world: spawning, scrolling, obstacles and
// collisions. One job: decide what the turkey runs into, and when.

import { CANVAS_WIDTH, GROUND_Y, PHYSICS, STAGES, stageForDistance } from './config.js';

// A tiny seeded RNG so screenshot runs and play-tests are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OBSTACLE_WIDTH = { knife: 26, oven: 68, fence: 56, hay: 84, corn: 26 };

export class World {
  constructor(seed = 1) {
    this.rng = mulberry32(seed);
    this.obstacles = [];
    this.distanceM = 0;
    this.scrollX = 0;
    this.spawnTimer = 0.6;
    this.nextGapS = 1.0;
  }

  reset(seed = 1) {
    this.rng = mulberry32(seed);
    this.obstacles = [];
    this.distanceM = 0;
    this.scrollX = 0;
    this.spawnTimer = 0.6;
  }

  stage() {
    return stageForDistance(this.distanceM);
  }

  spawnObstacle() {
    const stage = this.stage();
    const roll = this.rng();
    let type = 'knife';
    let acc = 0;
    for (const [kind, weight] of Object.entries(stage.hazardMix)) {
      acc += weight;
      if (roll <= acc) {
        type = kind;
        break;
      }
    }
    // Never spawn two ovens back to back — the jump would be unfair.
    const last = this.obstacles[this.obstacles.length - 1];
    if (type === 'oven' && last && last.type === 'oven') type = 'knife';
    const obstacle = {
      type,
      x: CANVAS_WIDTH + 60,
      y: GROUND_Y,
      width: OBSTACLE_WIDTH[type] ?? 40,
      passed: false,
      hit: false,
    };
    if (type === 'hay') obstacle.width = 84;
    this.obstacles.push(obstacle);
    const [minS, maxS] = stage.spawnEveryS;
    this.nextGapS = minS + this.rng() * (maxS - minS);
  }

  update(dt, speed) {
    this.distanceM += (speed * dt) / 14;
    this.scrollX += speed * dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnObstacle();
      this.spawnTimer = this.nextGapS;
    }
    for (const obstacle of this.obstacles) obstacle.x -= speed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x > -140);
  }

  // The turkey's hit box, shrunk a little so near-misses feel fair.
  turkeyBox(turkey) {
    const ducking = turkey.ducking;
    return {
      x: turkey.x - 22,
      y: turkey.y - (ducking ? 46 : 66),
      w: 48,
      h: ducking ? 46 : 66,
    };
  }

  obstacleBox(obstacle) {
    if (obstacle.type === 'knife') {
      return { x: obstacle.x - 9, y: GROUND_Y - 66, w: 20, h: 66 };
    }
    if (obstacle.type === 'oven') {
      return { x: obstacle.x - 30, y: GROUND_Y - 70, w: 60, h: 70 };
    }
    if (obstacle.type === 'fence') {
      return { x: obstacle.x - 26, y: GROUND_Y - 40, w: 52, h: 40 };
    }
    if (obstacle.type === 'hay') {
      return { x: obstacle.x - 40, y: GROUND_Y - 52, w: 80, h: 52 };
    }
    return { x: obstacle.x - 12, y: GROUND_Y - 46, w: 24, h: 36 }; // corn
  }

  static boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Returns the first obstacle the turkey touches, or null. Corn is a
  // pickup, hay is a hiding spot, the rest hurt.
  checkCollisions(turkey) {
    const box = this.turkeyBox(turkey);
    for (const obstacle of this.obstacles) {
      if (obstacle.hit) continue;
      if (!World.boxesOverlap(box, this.obstacleBox(obstacle))) continue;
      if (obstacle.type === 'corn') {
        obstacle.hit = true;
        return { kind: 'corn', obstacle };
      }
      if (obstacle.type === 'hay') {
        return { kind: 'hay', obstacle };
      }
      obstacle.hit = true;
      return { kind: 'hurt', obstacle };
    }
    return null;
  }

  // A hay bale the turkey is currently tucked behind, if any.
  hayUnder(turkey) {
    for (const obstacle of this.obstacles) {
      if (obstacle.type !== 'hay') continue;
      const box = this.obstacleBox(obstacle);
      if (turkey.x > box.x - 10 && turkey.x < box.x + box.w + 10) return obstacle;
    }
    return null;
  }
}

export { STAGES, PHYSICS };
