// PASAR KEMBAR — Twin Market: boot and the one loop. Six code-drawn twin scenes, 72
// registered differences, gold numbered markers, hints, streaks and a star map — plain
// static files, no library, no network, works offline in a desktop browser.
//
// ?shot=hunt|harbor|tea|almost&seed=1 stages a frozen screenshot scene and sets
// window.__shotReady. window.__autopilot() plays every scene for real — clicking each
// registered difference through the player's own click handler — and reports the result.
import { SAVE_KEY } from './config.js';
import { createTwinMarketGame } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createTwinMarketGame();
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function loadStars() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null');
    if (saved && Array.isArray(saved.stars) && saved.stars.length === 6) {
      game.state.starsEarned = saved.stars.map((value) => Math.max(0, Math.min(3, value | 0)));
    }
  } catch {
    // Storage can be off (private windows): stars then last this visit only.
  }
}

function saveStars() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ stars: game.state.starsEarned }));
  } catch {
    // See loadStars.
  }
}

/** Real-play proof for testers: win all six scenes by clicking every difference. */
window.__autopilot = function autopilot() {
  const result = game.autopilotAllScenes();
  renderer.draw(game.state, game);
  return result;
};

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  loadStars();
  createInput(canvas, game, renderer, announce);
  let last = performance.now();
  let lastPhase = game.state.phase;
  announce('Pasar Kembar — Twin Market. Click a difference in either panel. H for a hint.');
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    game.tick(dt);
    if (game.state.phase !== lastPhase) {
      lastPhase = game.state.phase;
      announce(game.state.message);
      saveStars();
    }
    renderer.draw(game.state, game);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
