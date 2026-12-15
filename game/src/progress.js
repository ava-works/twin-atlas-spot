// Atlas progress: stars per scene, unlocks, best scores and the daily
// streak, kept on this machine so the hunt survives a closed tab.

import { SCENES_PER_WORLD, TOTAL_SCENES, WORLDS } from './worlds.js';

const STORAGE_KEY = 'twin-atlas-progress-v1';

function emptyProgress() {
  return { stars: {}, bestScore: {}, dailyDone: '', dailyStreak: 0, totalFound: 0 };
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return { ...emptyProgress(), ...parsed };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // A browser that refuses storage still plays; progress just resets.
  }
}

export function sceneKey(worldIndex, sceneIndex) {
  return `${worldIndex}-${sceneIndex}`;
}

export function starsFor(progress, worldIndex, sceneIndex) {
  return progress.stars[sceneKey(worldIndex, sceneIndex)] ?? 0;
}

export function isUnlocked(progress, worldIndex, sceneIndex) {
  if (worldIndex === 0 && sceneIndex === 0) return true;
  if (sceneIndex > 0) return starsFor(progress, worldIndex, sceneIndex - 1) > 0;
  return starsFor(progress, worldIndex - 1, SCENES_PER_WORLD - 1) > 0;
}

export function clearedScenes(progress) {
  return Object.values(progress.stars).filter((stars) => stars > 0).length;
}

export function earnedStars(progress) {
  return Object.values(progress.stars).reduce((sum, stars) => sum + stars, 0);
}

export function worldStars(progress, worldIndex) {
  let sum = 0;
  for (let sceneIndex = 0; sceneIndex < SCENES_PER_WORLD; sceneIndex += 1) {
    sum += starsFor(progress, worldIndex, sceneIndex);
  }
  return sum;
}

export function recordClear(progress, worldIndex, sceneIndex, stars, score, foundCount) {
  const key = sceneKey(worldIndex, sceneIndex);
  progress.stars[key] = Math.max(progress.stars[key] ?? 0, stars);
  progress.bestScore[key] = Math.max(progress.bestScore[key] ?? 0, score);
  progress.totalFound += foundCount;
  saveProgress(progress);
  return progress;
}

export function starsAwarded({ mistakes, hintsUsed, secondsLeft, secondsTotal }) {
  let stars = 3;
  if (mistakes >= 2 || hintsUsed >= 2) stars -= 1;
  if (mistakes >= 4 || hintsUsed >= 3 || secondsLeft < secondsTotal * 0.12) stars -= 1;
  return Math.max(1, stars);
}

export function atlasSummary(progress) {
  return {
    cleared: clearedScenes(progress),
    total: TOTAL_SCENES,
    stars: earnedStars(progress),
    worlds: WORLDS.map((world, index) => ({
      name: world.name,
      stars: worldStars(progress, index),
      maxStars: SCENES_PER_WORLD * 3,
    })),
  };
}
