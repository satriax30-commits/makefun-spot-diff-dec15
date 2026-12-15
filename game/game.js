// The Clockmaker's Attic — game logic: timer, hints, score, streak, markers,
// scene flow and the start / scene-clear / final screens. Rendering of the scenes
// themselves lives in scenes.js; sound lives in audio.js.

import { SCENES, DIFFERENCES_PER_SCENE, TOTAL_DIFFERENCES, PANEL_W, PANEL_H } from './scenes.js';
import { createSoundboard } from './audio.js';

export const SCREEN_START = 'start';
export const SCREEN_PLAY = 'play';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_FINAL = 'final';

const WRONG_CLICK_PENALTY = 3; // seconds lost on a wrong click
const HINT_PENALTY = 5; // seconds lost on a hint
const HINTS_PER_SCENE = 3;
const HINT_SHOW_MS = 2600;
const FIND_BASE = 100;
const STREAK_BONUS = 25;

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Draw a ring marker on a canvas context. */
function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

/** Draw a straight marker line on a canvas context. */
function markLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function createGame(canvases, els) {
  const sound = createSoundboard();
  const leftCtx = canvases.left.getContext('2d');
  const rightCtx = canvases.right.getContext('2d');

  const state = {
    screen: SCREEN_START,
    sceneIndex: 0,
    scenes: SCENES.map((scene) => ({
      found: new Set(),
      done: false,
      timeLeft: scene.timeLimit,
      hintsLeft: HINTS_PER_SCENE,
    })),
    score: 0,
    streak: 0,
    bestStreak: 0,
    clicks: 0,
    hits: 0,
    totalSeconds: 0,
    hint: null, // { index, until } — the difference a hint is circling
    lastTickSecond: -1,
    started: false,
  };

  function sceneState() {
    return state.scenes[state.sceneIndex];
  }

  function currentScene() {
    return SCENES[state.sceneIndex];
  }

  function totalFound() {
    return state.scenes.reduce((sum, s) => sum + s.found.size, 0);
  }

  function announce(message) {
    els.status.textContent = message;
  }

  function setMessage(message) {
    els.message.textContent = message;
  }

  /* ---------- overlays ---------- */

  function showOverlay(html) {
    els.overlayCard.innerHTML = html;
    els.overlay.classList.add('show');
  }

  function hideOverlay() {
    els.overlay.classList.remove('show');
    els.overlayCard.innerHTML = '';
  }

  function showStartScreen() {
    state.screen = SCREEN_START;
    showOverlay(`
      <h1>The Clockmaker&rsquo;s Attic</h1>
      <p class="sub">Old clocks tick in the attic. Something changed in each room &mdash; find it.</p>
      <p>Two pictures hang side by side. They look the same, but <b>7 things differ</b> in each of the 3 scenes &mdash; 21 in all. Click a difference on either picture to circle it.</p>
      <p class="keys">Click &mdash; mark a difference &nbsp;&middot;&nbsp; H &mdash; hint (costs ${HINT_PENALTY}s, ${HINTS_PER_SCENE} per scene)<br>
      M &mdash; sound on/off &nbsp;&middot;&nbsp; 1 / 2 / 3 &mdash; switch scene &nbsp;&middot;&nbsp; Wrong clicks cost ${WRONG_CLICK_PENALTY}s</p>
      <p>Finish a scene before its clock runs out. Faster finds and long streaks earn more points.</p>
      <button type="button" data-action="start">Start the hunt</button>
      <button type="button" class="ghost" data-action="scene" data-scene="1">Scene 2</button>
      <button type="button" class="ghost" data-action="scene" data-scene="2">Scene 3</button>
    `);
    announce('The Clockmaker\u2019s Attic. Press Start or click to begin.');
  }

  function showSceneClear() {
    state.screen = SCREEN_CLEAR;
    const scene = currentScene();
    const s = sceneState();
    const bonus = Math.round(s.timeLeft) * 10;
    state.score += bonus;
    sound.playFanfare();
    const next = state.sceneIndex + 1;
    const allDone = state.scenes.every((sc) => sc.done);
    showOverlay(`
      <h2>Scene cleared!</h2>
      <p>You found all ${DIFFERENCES_PER_SCENE} differences in <b>${scene.name}</b>.</p>
      <p class="big-score">+${bonus} time bonus</p>
      <div class="stat-grid">
        <span>Score<b>${state.score}</b></span>
        <span>Total found<b>${totalFound()}/${TOTAL_DIFFERENCES}</b></span>
        <span>Best streak<b>${state.bestStreak}</b></span>
      </div>
      ${allDone
        ? '<button type="button" data-action="final">See your results</button>'
        : `<button type="button" data-action="scene" data-scene="${next}">Next scene: ${SCENES[next].name}</button>`}
      <button type="button" class="ghost" data-action="start">Play again</button>
    `);
    announce(`Scene cleared. ${DIFFERENCES_PER_SCENE} of ${DIFFERENCES_PER_SCENE} found. Time bonus ${bonus}.`);
    refreshHud();
  }

  function showFinalScreen() {
    state.screen = SCREEN_FINAL;
    const accuracy = state.clicks === 0 ? 100 : Math.round((state.hits / state.clicks) * 100);
    const found = totalFound();
    const minutes = Math.floor(state.totalSeconds / 60);
    const seconds = Math.floor(state.totalSeconds % 60);
    sound.playWin();
    showOverlay(`
      <h1>The attic is whole again!</h1>
      <p class="sub">Every clock ticks true, every gear sits right.</p>
      <p class="big-score">${state.score} points</p>
      <div class="stat-grid">
        <span>Differences<b>${found}/${TOTAL_DIFFERENCES}</b></span>
        <span>Accuracy<b>${accuracy}%</b></span>
        <span>Time<b>${minutes}:${String(seconds).padStart(2, '0')}</b></span>
        <span>Best streak<b>${state.bestStreak}</b></span>
      </div>
      <p>${found === TOTAL_DIFFERENCES ? 'A perfect hunt &mdash; the clockmaker tips his hat to you.' : 'Some differences escaped you this time. The attic keeps its secrets.'}</p>
      <button type="button" data-action="start">Play again</button>
    `);
    announce(`Finished. ${found} of ${TOTAL_DIFFERENCES} differences found. Score ${state.score}. Accuracy ${accuracy} percent.`);
    refreshHud();
  }

  /* ---------- flow ---------- */

  function startGame() {
    state.scenes = SCENES.map((scene) => ({
      found: new Set(),
      done: false,
      timeLeft: scene.timeLimit,
      hintsLeft: HINTS_PER_SCENE,
    }));
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.clicks = 0;
    state.hits = 0;
    state.totalSeconds = 0;
    state.hint = null;
    state.started = true;
    hideOverlay();
    selectScene(0);
    setMessage('Find 7 differences in the Workbench. Click on either picture.');
    announce('Playing. Scene 1, Workbench. Find 7 differences.');
  }

  function selectScene(index) {
    state.sceneIndex = index;
    state.hint = null;
    if (state.started) state.screen = SCREEN_PLAY;
    hideOverlay();
    updateTabs();
    refreshHud();
    const scene = currentScene();
    setMessage(`Scene ${index + 1}: ${scene.name} — ${scene.subtitle}.`);
  }

  function updateTabs() {
    els.tabs.forEach((tab, i) => {
      tab.classList.toggle('active', i === state.sceneIndex);
      tab.classList.toggle('done', state.scenes[i].done);
    });
  }

  /* ---------- play ---------- */

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
      y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
    };
  }

  function handleClick(event) {
    if (state.screen !== SCREEN_PLAY) return;
    if (sceneState().done) return; // a cleared scene is for looking, not clicking
    sound.unlock();
    const point = canvasPoint(event.currentTarget, event);
    const scene = currentScene();
    const s = sceneState();
    state.clicks += 1;
    for (let i = 0; i < scene.differences.length; i += 1) {
      if (s.found.has(i)) continue;
      const d = scene.differences[i];
      const dx = point.x - d.x;
      const dy = point.y - d.y;
      if (dx * dx + dy * dy <= d.r * d.r) {
        s.found.add(i);
        state.hits += 1;
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        const gained = FIND_BASE + (state.streak - 1) * STREAK_BONUS;
        state.score += gained;
        sound.playDing();
        setMessage(`Found it — ${d.label}! +${gained} points. ${DIFFERENCES_PER_SCENE - s.found.size} left in this scene.`);
        announce(`Found: ${d.label}. ${DIFFERENCES_PER_SCENE - s.found.size} left.`);
        refreshHud();
        if (s.found.size === DIFFERENCES_PER_SCENE) {
          s.done = true;
          updateTabs();
          showSceneClear();
          if (state.scenes.every((sc) => sc.done)) showFinalScreen();
        }
        return;
      }
    }
    // No difference under the click: a soft buzz and a small time penalty.
    state.streak = 0;
    s.timeLeft = Math.max(0, s.timeLeft - WRONG_CLICK_PENALTY);
    sound.playBuzz();
    setMessage(`Not there — ${WRONG_CLICK_PENALTY}s penalty. Look closer; the change is fair, not hidden by noise.`);
    announce('Not a difference. Three seconds lost.');
    refreshHud();
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAY) return;
    const s = sceneState();
    if (s.hintsLeft <= 0) {
      setMessage('No hints left in this scene.');
      return;
    }
    const remaining = currentScene().differences.map((d, i) => i).filter((i) => !s.found.has(i));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    s.hintsLeft -= 1;
    s.timeLeft = Math.max(0, s.timeLeft - HINT_PENALTY);
    state.hint = { index: pick, until: performance.now() + HINT_SHOW_MS };
    sound.playHint();
    setMessage(`Hint: something differs near the pulsing ring. −${HINT_PENALTY}s. ${s.hintsLeft} hint${s.hintsLeft === 1 ? '' : 's'} left.`);
    announce('Hint used. A ring shows where a difference hides.');
    refreshHud();
  }

  function toggleMute() {
    sound.unlock();
    sound.setMuted(!sound.isMuted());
    els.muteBtn.textContent = sound.isMuted() ? 'Sound: Off (M)' : 'Sound: On (M)';
  }

  /* ---------- HUD ---------- */

  function refreshHud() {
    const scene = currentScene();
    const s = sceneState();
    els.sceneName.textContent = `Scene ${state.sceneIndex + 1} · ${scene.name}`;
    els.counter.textContent = `Found ${s.found.size}/${DIFFERENCES_PER_SCENE} · ${DIFFERENCES_PER_SCENE - s.found.size} left`;
    els.timer.textContent = formatTime(s.timeLeft);
    els.timer.classList.toggle('low', s.timeLeft <= 10 && state.screen === SCREEN_PLAY);
    els.score.textContent = `Score ${state.score}`;
    els.streak.textContent = `Streak ${state.streak}`;
    els.hintsLeft.textContent = String(s.hintsLeft);
    els.hintBtn.disabled = s.hintsLeft <= 0 || state.screen !== SCREEN_PLAY;
    els.totalFound.textContent = `Total found ${totalFound()}/${TOTAL_DIFFERENCES}`;
  }

  /* ---------- timer ---------- */

  function tick(dtSeconds) {
    if (state.screen !== SCREEN_PLAY) return;
    if (sceneState().done) return; // a cleared scene keeps its clock
    const s = sceneState();
    s.timeLeft -= dtSeconds;
    state.totalSeconds += dtSeconds;
    const whole = Math.ceil(s.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 5 && whole > 0) sound.playTick();
    }
    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      s.done = true;
      state.streak = 0;
      updateTabs();
      setMessage(`Time ran out in ${currentScene().name} — ${DIFFERENCES_PER_SCENE - s.found.size} differences escaped.`);
      announce('Time ran out in this scene.');
      if (state.scenes.every((sc) => sc.done)) {
        showFinalScreen();
      } else {
        const next = state.scenes.findIndex((sc) => !sc.done);
        showOverlay(`
          <h2>Time&rsquo;s up!</h2>
          <p>The clock in <b>${currentScene().name}</b> struck the hour with ${DIFFERENCES_PER_SCENE - s.found.size} difference${DIFFERENCES_PER_SCENE - s.found.size === 1 ? '' : 's'} still hiding.</p>
          <button type="button" data-action="scene" data-scene="${next}">Continue: ${SCENES[next].name}</button>
          <button type="button" class="ghost" data-action="start">Play again</button>
        `);
        state.screen = SCREEN_CLEAR;
      }
    }
    refreshHud();
  }

  /* ---------- drawing ---------- */

  function drawMarkers(ctx, foundSet, now) {
    const scene = currentScene();
    for (const i of foundSet) {
      const d = scene.differences[i];
      ring(ctx, d.x, d.y, d.r + 4, '#ffd94d', 4);
      ring(ctx, d.x, d.y, d.r + 4, 'rgba(0,0,0,0.35)', 6);
      ring(ctx, d.x, d.y, d.r + 4, '#ffd94d', 4);
      // A small tick to seal the find.
      markLine(ctx, d.x - 8, d.y, d.x - 2, d.y + 7, '#ffd94d', 4);
      markLine(ctx, d.x - 2, d.y + 7, d.x + 10, d.y - 8, '#ffd94d', 4);
    }
    if (state.hint && now < state.hint.until) {
      const d = scene.differences[state.hint.index];
      const pulse = 1 + 0.12 * Math.sin(now / 130);
      ring(ctx, d.x, d.y, (d.r + 10) * pulse, 'rgba(120, 200, 255, 0.95)', 4);
      ring(ctx, d.x, d.y, (d.r + 16) * pulse, 'rgba(120, 200, 255, 0.4)', 2);
    }
  }

  function draw(now) {
    const scene = currentScene();
    const s = sceneState();
    const changed = new Set();
    for (let i = 0; i < scene.differences.length; i += 1) changed.add(i);
    scene.draw(leftCtx, new Set());
    scene.draw(rightCtx, changed);
    drawMarkers(leftCtx, s.found, now);
    drawMarkers(rightCtx, s.found, now);
  }

  /* ---------- wiring ---------- */

  canvases.left.addEventListener('click', handleClick);
  canvases.right.addEventListener('click', handleClick);
  els.hintBtn.addEventListener('click', () => {
    sound.unlock();
    useHint();
  });
  els.muteBtn.addEventListener('click', toggleMute);
  els.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      sound.unlock();
      if (state.screen === SCREEN_START || state.screen === SCREEN_CLEAR || state.screen === SCREEN_FINAL) {
        if (!state.started) startGame();
        selectScene(Number(tab.dataset.scene));
      } else {
        selectScene(Number(tab.dataset.scene));
      }
      sound.playClick();
    });
  });
  els.overlayCard.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    sound.unlock();
    sound.playClick();
    const action = button.dataset.action;
    if (action === 'start') startGame();
    else if (action === 'scene') {
      if (!state.started) startGame();
      selectScene(Number(button.dataset.scene));
    } else if (action === 'final') showFinalScreen();
  });
  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') useHint();
    else if (key === 'm') toggleMute();
    else if (key === '1' || key === '2' || key === '3') {
      if (!state.started) startGame();
      else selectScene(Number(key) - 1);
      sound.playClick();
    } else if (key === 'enter' || key === ' ') {
      if (state.screen === SCREEN_START || state.screen === SCREEN_FINAL) startGame();
    }
  });

  return {
    state,
    showStartScreen,
    showSceneClear,
    showFinalScreen,
    refreshHud,
    tick,
    draw,
    startGame,
    selectScene,
    useHint,
    toggleMute,
    totalFound,
  };
}
