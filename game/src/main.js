// Boot and stage: paints both panels with found rings, hint rings, wrong
// marks and particles, wires mouse and keyboard marking, and runs the
// four modes plus the staged screenshot states.

import { PANEL_W, PANEL_H, paintBackdrop, paintObjects } from './scene-generator.js';
import { startHunt, markAt, useHint, tickHunt, moveRing, remainingCount } from './hunt-engine.js';
import { renderHud, renderFootProgress, renderResults, setBanner, setSceneLine, showScreen } from './hud.js';
import { renderMap, MODES } from './screens.js';
import {
  loadProgress, recordClear, starsAwarded, atlasSummary, clearedScenes,
} from './progress.js';
import { sceneName, sceneNumber, TOTAL_SCENES, worldAt } from './worlds.js';
import { dailySeed, formatClock } from './seed.js';
import { playFound, playWrong, playHint, playClear, playTick, toggleMuted, isMuted } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const PANEL_GAP = 14;
const LEFT_X = 0;
const RIGHT_X = PANEL_W + PANEL_GAP;

let progress = loadProgress();
let mode = 'campaign';
let state = null;
let paused = false;
let lastFrame = performance.now();
let lastWholeSecond = -1;
let blitzScenes = 0;
let blitzScore = 0;

function sceneLineFor(hunt) {
  const world = worldAt(hunt.worldIndex);
  const number = sceneNumber(hunt.worldIndex, hunt.sceneIndex);
  return `${world.name} · ${sceneName(hunt.worldIndex, hunt.sceneIndex)} · ${number}/60`;
}

function beginHunt(worldIndex, sceneIndex, options = {}) {
  state = startHunt({ worldIndex, sceneIndex, mode, ...options });
  paused = false;
  setSceneLine(sceneLineFor(state));
  setBanner(`Find all ${state.differences.length} differences. Click either picture.`);
  showScreen('play');
  renderHud(state);
  renderFootProgress(clearedScenes(progress), TOTAL_SCENES);
  canvas.focus({ preventScroll: true });
}

function paintPanel(originX, objects, now) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(originX, 0, PANEL_W, PANEL_H, 16);
  ctx.clip();
  ctx.translate(originX, 0);
  paintBackdrop(ctx, state.scene);
  paintObjects(ctx, state.scene, objects);
  paintMarks(now);
  ctx.restore();
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(originX + 1.5, 1.5, PANEL_W - 3, PANEL_H - 3, 16);
  ctx.stroke();
}

function paintMarks(now) {
  for (const difference of state.differences) {
    if (!difference.found) continue;
    const age = now - difference.foundAt;
    const pulse = age < 0.6 ? 1 + (0.6 - age) * 0.9 : 1;
    const radius = Math.min(48, Math.max(24, difference.radius * 0.82)) * pulse;
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,240,0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(difference.x, difference.y, radius + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath();
    ctx.arc(difference.x + radius * 0.72, difference.y - radius * 0.72, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', difference.x + radius * 0.72, difference.y - radius * 0.71);
  }

  if (state.hintTarget) {
    const target = state.hintTarget;
    const wobble = 1 + Math.sin(now * 9) * 0.14;
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(target.x, target.y, Math.max(38, target.radius + 14) * wobble, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const mark of state.wrongMarks) {
    const age = now - mark.at;
    ctx.strokeStyle = `rgba(179,56,44,${Math.max(0, 1 - age)})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13);
    ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13);
    ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
  }

  const particleColours = ['#e4572e', '#d9a441', '#14635d'];
  for (const particle of state.particles) {
    const age = now - particle.born;
    const x = particle.x + particle.vx * age;
    const y = particle.y + particle.vy * age + 130 * age * age;
    ctx.fillStyle = particleColours[particle.hue];
    ctx.globalAlpha = Math.max(0, 1 - age / 0.85);
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function paintStage(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!state) return;
  let shakeX = 0;
  if (now < state.shakeUntil) shakeX = Math.sin(now * 90) * 5;
  ctx.save();
  ctx.translate(shakeX, 0);
  paintPanel(LEFT_X, state.scene.objects, now);
  paintPanel(RIGHT_X, state.twinObjects, now);
  ctx.restore();

  ctx.strokeStyle = '#14635d';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(
    (state.ring.panel === 0 ? LEFT_X : RIGHT_X) + state.ring.x,
    state.ring.y,
    26,
    0,
    Math.PI * 2,
  );
  ctx.stroke();
  ctx.setLineDash([]);

  if (paused) {
    ctx.fillStyle = 'rgba(34,48,58,0.62)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = '600 20px "Segoe UI", sans-serif';
    ctx.fillText('Press P to keep hunting', canvas.width / 2, canvas.height / 2 + 34);
  }
}

function finishHunt() {
  if (mode === 'blitz' && state.status === 'cleared') {
    blitzScenes += 1;
    blitzScore += state.score;
    const nextWorld = (state.worldIndex + 1) % 10;
    const carried = state.secondsLeft;
    beginHunt(nextWorld, (state.sceneIndex + 2) % 6, { secondsOverride: carried + 18 });
    setBanner(`Scene clear. Plus 18 seconds. ${blitzScenes} scenes in this blitz.`, 'good');
    return;
  }

  const cleared = state.status === 'cleared';
  const stars = cleared
    ? starsAwarded({
      mistakes: state.mistakes,
      hintsUsed: state.hintsUsed,
      secondsLeft: state.secondsLeft,
      secondsTotal: state.secondsTotal,
    })
    : 0;
  if (cleared && mode === 'campaign') {
    progress = recordClear(progress, state.worldIndex, state.sceneIndex, stars, state.score, state.differences.length);
  }
  if (cleared) playClear();
  renderResults(
    {
      kicker: cleared ? `${worldAt(state.worldIndex).name} · ${sceneName(state.worldIndex, state.sceneIndex)}` : 'The hunt ends',
      title: cleared
        ? `All ${state.differences.length} differences found`
        : `${remainingCount(state)} differences stayed hidden`,
      stars,
      stats: [
        ['Score', String(mode === 'blitz' ? blitzScore + state.score : state.score)],
        ['Time used', formatClock(state.elapsed)],
        ['Mistakes', String(state.mistakes)],
        ['Hints used', String(state.hintsUsed)],
      ],
    },
    atlasSummary(progress),
  );
  showScreen('results');
  renderFootProgress(clearedScenes(progress), TOTAL_SCENES);
}

function handleMark(x, y, panel) {
  if (!state || paused) return;
  state.ring = { x, y, panel };
  const now = performance.now() / 1000;
  const result = markAt(state, x, y, now);
  if (result.outcome === 'found') {
    playFound(state.combo);
    const left = remainingCount(state);
    setBanner(
      left > 0
        ? `Found. ${result.difference.label}. ${left} to go. +${result.gained}`
        : `Found. ${result.difference.label}. That was the last one.`,
      'good',
    );
  } else if (result.outcome === 'wrong') {
    playWrong();
    setBanner(
      state.mode === 'zen' ? 'Not there. Keep looking.' : `Not there. Minus 8 seconds, ${state.hearts} hearts left.`,
      'bad',
    );
  }
  renderHud(state);
  if (state.status !== 'playing') {
    window.setTimeout(finishHunt, 900);
  }
}

function canvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  const scaleX = canvas.width / bounds.width;
  const scaleY = canvas.height / bounds.height;
  const x = (event.clientX - bounds.left) * scaleX;
  const y = (event.clientY - bounds.top) * scaleY;
  if (x < PANEL_W) return { x, y, panel: 0 };
  if (x > RIGHT_X) return { x: x - RIGHT_X, y, panel: 1 };
  return null;
}

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  if (point) handleMark(point.x, point.y, point.panel);
});

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  if (point && state) state.ring = point;
});

function requestHint() {
  if (!state || paused) return;
  const target = useHint(state, performance.now() / 1000);
  if (target) {
    playHint();
    setBanner('Hint ringed in gold on both pictures. Minus 60 points.');
  } else {
    setBanner('No hints left in this scene.', 'bad');
  }
  renderHud(state);
}

function togglePause() {
  if (!state) return;
  paused = !paused;
  document.getElementById('pause-button').textContent = paused ? 'Resume P' : 'Pause P';
}

document.getElementById('hint-button').addEventListener('click', requestHint);
document.getElementById('pause-button').addEventListener('click', togglePause);
document.getElementById('map-button').addEventListener('click', () => {
  renderMap(progress, mode, (worldIndex, sceneIndex) => beginHunt(worldIndex, sceneIndex));
  showScreen('map');
});
document.getElementById('sound-button').addEventListener('click', (event) => {
  toggleMuted();
  event.currentTarget.textContent = isMuted() ? 'Sound off' : 'Sound on';
});
document.querySelectorAll('#mode-picker button').forEach((button) => {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    if (mode === 'daily') {
      const seed = dailySeed(new Date());
      beginHunt(seed % 10, seed % 6, { seedOverride: seed });
      setBanner('Daily Twin: one seeded scene, twelve differences, same for everyone today.');
      return;
    }
    if (mode === 'blitz') {
      blitzScenes = 0;
      blitzScore = 0;
    }
    renderMap(progress, mode, (worldIndex, sceneIndex) => beginHunt(worldIndex, sceneIndex));
  });
});
document.getElementById('next-scene-button').addEventListener('click', () => {
  let { worldIndex, sceneIndex } = state;
  sceneIndex += 1;
  if (sceneIndex >= 6) {
    sceneIndex = 0;
    worldIndex = (worldIndex + 1) % 10;
  }
  beginHunt(worldIndex, sceneIndex);
});
document.getElementById('replay-button').addEventListener('click', () => {
  beginHunt(state.worldIndex, state.sceneIndex);
});
document.getElementById('results-map-button').addEventListener('click', () => {
  renderMap(progress, mode, (worldIndex, sceneIndex) => beginHunt(worldIndex, sceneIndex));
  showScreen('map');
});

window.addEventListener('keydown', (event) => {
  if (!state) return;
  const key = event.key.toLowerCase();
  if (key === 'h') requestHint();
  else if (key === 'p') togglePause();
  else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    handleMark(state.ring.x, state.ring.y, state.ring.panel);
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 34 : 16;
    if (key === 'arrowleft') moveRing(state, -step, 0);
    if (key === 'arrowright') moveRing(state, step, 0);
    if (key === 'arrowup') moveRing(state, 0, -step);
    if (key === 'arrowdown') moveRing(state, 0, step);
  } else if (key === 'tab') {
    event.preventDefault();
    state.ring.panel = state.ring.panel === 0 ? 1 : 0;
  }
});

function frame(nowMs) {
  const delta = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state && !paused && state.status === 'playing') {
    tickHunt(state, delta, nowMs / 1000);
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (state.mode !== 'zen' && whole <= 10 && whole > 0) playTick();
      renderHud(state);
    }
    if (state.status !== 'playing') finishHunt();
  }
  paintStage(nowMs / 1000);
  requestAnimationFrame(frame);
}

// Staged states for the entry screenshots: real hunts, partly solved.
function stageShot(name) {
  if (name === 'cover') {
    beginHunt(0, 2);
    const now = performance.now() / 1000;
    state.differences.slice(0, 5).forEach((difference, index) => {
      difference.found = true;
      difference.foundAt = now - 2 - index;
    });
    state.score = 1840;
    state.combo = 4;
    state.secondsLeft = 161;
    state.hearts = 4;
    state.ring = { x: state.differences[7].x, y: state.differences[7].y, panel: 1 };
    setBanner('Found. It changed colour. 7 to go. +460', 'good');
    renderHud(state);
  } else if (name === 'map') {
    for (let worldIndex = 0; worldIndex < 4; worldIndex += 1) {
      for (let sceneIndex = 0; sceneIndex < 6; sceneIndex += 1) {
        progress.stars[`${worldIndex}-${sceneIndex}`] = sceneIndex < 4 ? 3 : 2;
      }
    }
    progress.stars['4-0'] = 3;
    progress.stars['4-1'] = 2;
    beginHunt(4, 2);
    renderMap(progress, mode, (worldIndex, sceneIndex) => beginHunt(worldIndex, sceneIndex));
    showScreen('map');
    setSceneLine('The Atlas — 10 worlds, 60 scenes, 720 differences');
    renderFootProgress(clearedScenes(progress), TOTAL_SCENES);
  } else if (name === 'night') {
    beginHunt(9, 3);
    const now = performance.now() / 1000;
    state.differences.slice(0, 3).forEach((difference, index) => {
      difference.found = true;
      difference.foundAt = now - 2 - index;
    });
    state.score = 920;
    state.combo = 3;
    state.secondsLeft = 96;
    state.hearts = 5;
    state.hintTarget = state.differences[6];
    state.hintUntil = now + 999;
    state.ring = { x: state.differences[8].x, y: state.differences[8].y, panel: 0 };
    setBanner('Master scene. Hint ringed in gold. 9 differences still hidden.');
    renderHud(state);
  } else if (name === 'results') {
    for (let worldIndex = 0; worldIndex < 6; worldIndex += 1) {
      for (let sceneIndex = 0; sceneIndex < 6; sceneIndex += 1) {
        progress.stars[`${worldIndex}-${sceneIndex}`] = sceneIndex % 3 === 2 ? 2 : 3;
      }
    }
    progress.stars['6-0'] = 3;
    beginHunt(6, 0);
    state.differences.forEach((difference) => { difference.found = true; });
    state.score = 3260;
    state.elapsed = 187;
    state.mistakes = 1;
    state.hintsUsed = 1;
    state.secondsLeft = 74;
    renderResults(
      {
        kicker: 'Alpine Lake · Mirror Shore',
        title: 'All 12 differences found',
        stars: 3,
        stats: [
          ['Score', '3260'],
          ['Time used', '3:07'],
          ['Mistakes', '1'],
          ['Hints used', '1'],
        ],
      },
      atlasSummary(progress),
    );
    showScreen('results');
    setSceneLine('Alpine Lake · Mirror Shore · 37/60 · Sharp');
    renderFootProgress(clearedScenes(progress), TOTAL_SCENES);
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  beginHunt(0, 0);
}
requestAnimationFrame(frame);

export { MODES };
