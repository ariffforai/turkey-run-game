// Gobble's Great Escape — deterministic staged scenes for screenshots.
// One job: put the real game into a fixed, composed moment (title, peak
// play, kitchen, caught) so a screenshot is a render of the game's own
// code, frozen mid-frame. Only used when the page opens with ?shot=.

import { GROUND_Y, TURKEY_X, PHYSICS } from './config.js';

function placeObstacle(world, type, x) {
  world.obstacles.push({
    type, x, y: GROUND_Y, width: type === 'oven' ? 68 : 26, passed: false, hit: false,
  });
}

export function stageShot(game, name) {
  const world = game.world;
  game.shotMode = true;
  world.reset(7);
  game.turkey = game.freshTurkey();
  game.state = 'play';
  game.score = 0;
  game.lives = 3;
  game.banner = null;
  game.farmer.searching = false;

  if (name === 'title') {
    game.state = 'title';
    game.time = 0.4;
    return;
  }

  if (name === 'play') {
    // Peak farmyard gameplay: farmer closing in, oven + knife ahead, corn
    // to grab, HUD showing a real run in progress.
    world.distanceM = 320;
    world.scrollX = 320 * 14;
    game.score = 1840;
    game.lives = 3;
    game.turkey.y = GROUND_Y - 120; // mid-jump over the oven
    game.turkey.airborne = true;
    game.turkey.vy = -220;
    game.runPhase = 1.2;
    game.farmer.gap = 64;
    game.farmer.x = TURKEY_X - 40 - 64;
    placeObstacle(world, 'oven', 420);
    placeObstacle(world, 'knife', 620);
    placeObstacle(world, 'corn', 540);
    placeObstacle(world, 'hay', 830);
    return;
  }

  if (name === 'kitchen') {
    // The kitchen stage: denser hazards, the farmer right on the turkey's
    // tail, the feast table waiting at the end of the run.
    world.distanceM = 1620;
    world.scrollX = 1620 * 14;
    game.score = 7310;
    game.lives = 2;
    game.turkey.y = GROUND_Y;
    game.runPhase = 2.6;
    game.farmer.gap = 44;
    game.farmer.x = TURKEY_X - 40 - 44;
    game.farmer.searching = false;
    placeObstacle(world, 'oven', 380);
    placeObstacle(world, 'knife', 500);
    placeObstacle(world, 'knife', 700);
    placeObstacle(world, 'oven', 880);
    placeObstacle(world, 'corn', 600);
    return;
  }

  if (name === 'caught') {
    // The caught end screen: the farmer standing over the spot where the
    // turkey was, score and distance on the card, restart prompt blinking.
    world.distanceM = 847;
    game.score = 4230;
    game.lives = 0;
    game.state = 'caught';
    game.time = 0.4;
    game.farmer.gap = PHYSICS.farmerCatchGap;
    game.farmer.x = TURKEY_X - 40 - PHYSICS.farmerCatchGap;
    placeObstacle(world, 'knife', 700);
    placeObstacle(world, 'hay', 880);
    return;
  }

  if (name === 'escaped') {
    world.distanceM = 2000;
    game.score = 9840;
    game.lives = 2;
    game.state = 'escaped';
    game.time = 0.4;
    game.turkey.x = TURKEY_X + 60;
    return;
  }

  // Unknown shot name: fall back to the title screen.
  game.state = 'title';
}
