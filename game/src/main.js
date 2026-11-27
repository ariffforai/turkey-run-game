// Gobble's Great Escape — bootstrap: canvas, input, the game loop, and the
// ?shot= hook that stages a frozen scene for screenshots. One job: start
// the game and keep it ticking at the display's refresh rate.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const input = new Input(canvas);
const game = new Game(canvas);

// Exposed for play-tests and the screenshot flow: window.__game lets a
// headless driver read the state and drive keys without touching the DOM.
window.__game = game;
window.__input = input;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(game, shot);
  game.render();
} else {
  game.render();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt, input);
  game.render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
