// The frame around the pictures: remaining counter, found pips, clock bar,
// score, combo, hearts and the banner that names each difference found.

import { formatClock } from './seed.js';

function element(id) {
  return document.getElementById(id);
}

export function showScreen(name) {
  element('play-screen').hidden = name !== 'play';
  element('map-screen').hidden = name !== 'map';
  element('results-screen').hidden = name !== 'results';
}

export function setSceneLine(text) {
  element('scene-line').textContent = text;
}

export function setBanner(text, mood) {
  const banner = element('banner');
  banner.textContent = text;
  banner.className = mood ? `banner-${mood}` : '';
}

export function renderHud(state) {
  const remaining = state.differences.filter((difference) => !difference.found).length;
  element('remaining-count').textContent = String(remaining);
  const pips = element('found-pips');
  if (pips.childElementCount !== state.differences.length) {
    pips.replaceChildren();
    state.differences.forEach(() => {
      const pip = document.createElement('span');
      pip.className = 'pip';
      pips.appendChild(pip);
    });
  }
  [...pips.children].forEach((pip, index) => {
    pip.classList.toggle('pip-on', state.differences[index].found);
  });

  element('timer-text').textContent = state.mode === 'zen' ? 'Zen' : formatClock(state.secondsLeft);
  const fill = element('timer-fill');
  const share = state.secondsTotal > 0 ? Math.max(0, state.secondsLeft / state.secondsTotal) : 1;
  fill.style.width = `${Math.round(share * 100)}%`;
  fill.classList.toggle('timer-low', state.mode !== 'zen' && state.secondsLeft <= 30);

  element('score-text').textContent = String(state.score);
  element('combo-text').textContent = state.combo > 1 ? `combo x${state.combo}` : 'combo x1';
  const hearts = state.mode === 'zen' ? '∞' : '♥'.repeat(Math.max(0, state.hearts)) + '♡'.repeat(Math.max(0, 5 - state.hearts));
  element('hearts-text').textContent = hearts;
  element('mode-text').textContent = state.modeLabel;
  element('hint-button').textContent = `Hint (${state.hintsLeft}) H`;
}

export function renderFootProgress(cleared, total) {
  element('foot-progress').textContent = `${cleared} of ${total} scenes clear`;
}

export function renderResults(result, summary) {
  element('results-kicker').textContent = result.kicker;
  element('results-title').textContent = result.title;
  element('results-stars').textContent = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
  const stats = element('results-stats');
  stats.replaceChildren();
  result.stats.forEach(([label, value]) => {
    const cell = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    cell.append(term, detail);
    stats.appendChild(cell);
  });
  element('results-progress-fill').style.width = `${Math.round((summary.cleared / summary.total) * 100)}%`;
  element('results-progress-text').textContent = `${summary.cleared} of ${summary.total} scenes, ${summary.stars} stars`;
  const worlds = element('results-worlds');
  worlds.replaceChildren();
  summary.worlds.forEach((world) => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = world.name;
    const stars = document.createElement('span');
    stars.className = 'world-stars';
    stars.textContent = `${world.stars}/${world.maxStars} ★`;
    row.append(name, stars);
    worlds.appendChild(row);
  });
}
