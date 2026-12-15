// Hunt rules: marking a difference, combo scoring, wrong-mark hearts,
// hints that ring one unfound difference, and the clock that ends a hunt.

import { buildScene } from './scene-generator.js';
import { forgeDifferences, nearestDifference } from './difference-forge.js';
import { DIFFERENCES_PER_SCENE, worldAt } from './worlds.js';
import { MODES } from './screens.js';

export function startHunt({ worldIndex, sceneIndex, mode, seedOverride, secondsOverride }) {
  const world = worldAt(worldIndex);
  const scene = buildScene(world, worldIndex, sceneIndex, seedOverride);
  const count = mode === 'blitz' ? 8 : DIFFERENCES_PER_SCENE;
  const { twinObjects, differences } = forgeDifferences(scene, count, seedOverride ? 0x77aa : undefined);
  const secondsTotal = secondsOverride ?? (mode === 'blitz' ? 90 : scene.difficulty.seconds);
  return {
    worldIndex,
    sceneIndex,
    mode,
    modeLabel: MODES[mode].label,
    scene,
    twinObjects,
    differences,
    score: 0,
    combo: 1,
    comboTimer: 0,
    mistakes: 0,
    hearts: 5,
    hintsLeft: mode === 'zen' ? 99 : scene.difficulty.hints,
    hintsUsed: 0,
    secondsTotal,
    secondsLeft: secondsTotal,
    elapsed: 0,
    status: 'playing',
    hintTarget: null,
    hintUntil: 0,
    wrongMarks: [],
    particles: [],
    lastFound: null,
    ring: { x: 288, y: 300, panel: 0 },
    shakeUntil: 0,
  };
}

export function remainingCount(state) {
  return state.differences.filter((difference) => !difference.found).length;
}

export function markAt(state, x, y, now) {
  if (state.status !== 'playing') return { outcome: 'ignored' };
  const difference = nearestDifference(state.differences, x, y);
  if (difference) {
    difference.found = true;
    difference.foundAt = now;
    const gained = 100 * state.combo + Math.max(0, Math.round(state.secondsLeft / 6));
    state.score += gained;
    state.combo = Math.min(8, state.combo + 1);
    state.comboTimer = 6;
    state.lastFound = difference;
    if (state.hintTarget === difference) state.hintTarget = null;
    spawnParticles(state, difference.x, difference.y);
    if (remainingCount(state) === 0) state.status = 'cleared';
    return { outcome: 'found', difference, gained };
  }

  state.mistakes += 1;
  state.combo = 1;
  state.comboTimer = 0;
  state.wrongMarks.push({ x, y, at: now });
  state.shakeUntil = now + 0.32;
  if (state.mode !== 'zen') {
    state.hearts -= 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 8);
    if (state.hearts <= 0) state.status = 'failed';
  }
  return { outcome: 'wrong' };
}

export function useHint(state, now) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return null;
  const unfound = state.differences.filter((difference) => !difference.found);
  if (unfound.length === 0) return null;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintTarget = target;
  state.hintUntil = now + 2.6;
  state.score = Math.max(0, state.score - 60);
  return target;
}

export function tickHunt(state, deltaSeconds, now) {
  if (state.status !== 'playing') return;
  state.elapsed += deltaSeconds;
  if (state.comboTimer > 0) {
    state.comboTimer -= deltaSeconds;
    if (state.comboTimer <= 0) state.combo = 1;
  }
  if (state.mode !== 'zen') {
    state.secondsLeft -= deltaSeconds;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.status = 'time-up';
    }
  }
  state.wrongMarks = state.wrongMarks.filter((mark) => now - mark.at < 0.9);
  state.particles = state.particles.filter((particle) => now - particle.born < 0.85);
  if (state.hintTarget && now > state.hintUntil) state.hintTarget = null;
}

function spawnParticles(state, x, y) {
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * (46 + (i % 4) * 22),
      vy: Math.sin(angle) * (46 + (i % 3) * 26) - 26,
      born: performance.now() / 1000,
      hue: i % 3,
    });
  }
}

export function moveRing(state, dx, dy) {
  state.ring.x = Math.min(560, Math.max(15, state.ring.x + dx));
  state.ring.y = Math.min(537, Math.max(15, state.ring.y + dy));
}
