// The Clockmaker's Attic — bootstrap and the one loop.
// The game advances in real time (timer, hint pulse) and repaints both panels every
// frame. ?shot=start|play|level2|end stages a fixed frame instead of running the loop
// and sets window.__shotReady once it is painted, so screenshots are deterministic.

import { createGame, SCREEN_PLAY } from './game.js';
import { SCENES } from './scenes.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvases = {
  left: document.getElementById('leftCanvas'),
  right: document.getElementById('rightCanvas'),
};

const els = {
  sceneName: document.getElementById('sceneName'),
  counter: document.getElementById('counter'),
  timer: document.getElementById('timer'),
  score: document.getElementById('score'),
  streak: document.getElementById('streak'),
  hintsLeft: document.getElementById('hintsLeft'),
  hintBtn: document.getElementById('hintBtn'),
  muteBtn: document.getElementById('muteBtn'),
  message: document.getElementById('message'),
  totalFound: document.getElementById('totalFound'),
  overlay: document.getElementById('overlay'),
  overlayCard: document.getElementById('overlayCard'),
  status: document.getElementById('status'),
  tabs: [...document.querySelectorAll('.scene-tab')],
};

const game = createGame(canvases, els);
const state = game.state;

/** Paint the current frame twice, then signal a screenshot tool it is ready. */
function paintShot() {
  let painted = 0;
  function paint() {
    game.draw(performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Put the game in the exact state a named screenshot shows. */
function stageShot(name) {
  if (name === 'start') {
    game.showStartScreen();
    game.refreshHud();
    paintShot();
    return;
  }
  game.startGame();
  if (name === 'play') {
    // Mid-hunt in scene 1: 3 of 7 found, the clock still generous.
    state.scenes[0].found = new Set([0, 1, 2]);
    state.scenes[0].timeLeft = 87;
    state.scenes[0].hintsLeft = 2;
    state.score = 350;
    state.streak = 3;
    state.bestStreak = 3;
    state.clicks = 4;
    state.hits = 3;
    state.screen = SCREEN_PLAY;
    game.refreshHud();
    paintShot();
    return;
  }
  if (name === 'level2') {
    // Mid-hunt in scene 2: 4 of 7 found, dusk closing in.
    game.selectScene(1);
    state.scenes[1].found = new Set([0, 1, 2, 3]);
    state.scenes[1].timeLeft = 112;
    state.scenes[1].hintsLeft = 1;
    state.score = 1250;
    state.streak = 2;
    state.bestStreak = 5;
    state.clicks = 12;
    state.hits = 11;
    state.screen = SCREEN_PLAY;
    game.refreshHud();
    paintShot();
    return;
  }
  if (name === 'end') {
    // The final screen: all 21 found, the attic whole again.
    for (const sceneState of state.scenes) {
      sceneState.found = new Set([0, 1, 2, 3, 4, 5, 6]);
      sceneState.done = true;
      sceneState.timeLeft = 34;
    }
    state.score = 4200;
    state.bestStreak = 7;
    state.clicks = 25;
    state.hits = 21;
    state.totalSeconds = 402;
    game.showFinalScreen();
    game.refreshHud();
    paintShot();
    return;
  }
  game.showStartScreen();
  game.refreshHud();
  paintShot();
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    game.tick(dt);
    game.draw(now);
  }
  game.showStartScreen();
  game.refreshHud();
  requestAnimationFrame(frame);
}

if (shot) stageShot(shot);
else runGame();
