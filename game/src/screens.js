// The atlas map: ten world cards, six scene dots each, stars and locks,
// plus the four mode buttons that change how a hunt is timed and scored.

import { WORLDS, SCENES_PER_WORLD } from './worlds.js';
import { isUnlocked, starsFor, worldStars } from './progress.js';

export const MODES = {
  campaign: { label: 'Campaign', blurb: 'Sixty scenes in order, twelve differences each.' },
  blitz: { label: 'Blitz 90s', blurb: 'Ninety seconds, scene after scene, eight differences each.' },
  zen: { label: 'Zen', blurb: 'No clock, no hearts. Just looking.' },
  daily: { label: 'Daily Twin', blurb: 'One seeded scene a day, the same for everyone.' },
};

export function renderMap(progress, mode, onPickScene) {
  const grid = document.getElementById('world-grid');
  grid.replaceChildren();
  WORLDS.forEach((world, worldIndex) => {
    const card = document.createElement('article');
    card.className = 'world-card';

    const swatch = document.createElement('div');
    swatch.className = 'world-swatch';
    swatch.style.background = `linear-gradient(160deg, ${world.sky[0]}, ${world.ground})`;
    const title = document.createElement('span');
    title.textContent = world.name;
    swatch.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'world-meta';
    const tagline = document.createElement('p');
    const stars = worldStars(progress, worldIndex);
    tagline.textContent = `${world.tagline}. ${stars}/18 stars.`;
    meta.appendChild(tagline);

    const dots = document.createElement('div');
    dots.className = 'scene-dots';
    for (let sceneIndex = 0; sceneIndex < SCENES_PER_WORLD; sceneIndex += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      const unlocked = mode !== 'campaign' || isUnlocked(progress, worldIndex, sceneIndex);
      const earned = starsFor(progress, worldIndex, sceneIndex);
      dot.className = `scene-dot${earned > 0 ? ' dot-clear' : ''}${unlocked ? '' : ' dot-locked'}`;
      dot.textContent = unlocked ? String(sceneIndex + 1) : '🔒';
      dot.title = `${world.scenes[sceneIndex]}${earned ? `, ${earned} stars` : ''}`;
      dot.disabled = !unlocked;
      dot.addEventListener('click', () => onPickScene(worldIndex, sceneIndex));
      dots.appendChild(dot);
    }
    meta.appendChild(dots);
    card.append(swatch, meta);
    grid.appendChild(card);
  });

  document.querySelectorAll('#mode-picker button').forEach((button) => {
    button.classList.toggle('mode-on', button.dataset.mode === mode);
  });
  document.getElementById('map-sub').textContent =
    `Ten worlds, six scenes each, 720 differences. ${MODES[mode].blurb}`;
}
