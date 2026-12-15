// The forge: twelve mutation kinds, one per difference in a campaign scene.
// It picks props spread across the picture, clones the scene for the twin
// panel and bends exactly those props, so every difference is findable,
// fair, and named when found.

import { makeRng } from './seed.js';
import { propCentre, propRadius } from './prop-painter.js';

export const MUTATION_KINDS = [
  'vanished',
  'recoloured',
  'grown',
  'shrunk',
  'flipped',
  'shifted',
  'striped',
  're-signed',
  'shaded',
  'doubled',
  'tilted',
  're-windowed',
];

export const MUTATION_LABELS = {
  vanished: 'It vanished from the twin',
  recoloured: 'It changed colour',
  grown: 'It grew',
  shrunk: 'It shrank',
  flipped: 'It flipped over',
  shifted: 'It shifted sideways',
  striped: 'It gained a stripe',
  're-signed': 'Its sign changed',
  shaded: 'It turned darker',
  doubled: 'It gained dots',
  tilted: 'It tilted',
  're-windowed': 'Its windows changed',
};

function farEnough(candidate, chosen, minDistance) {
  const centre = propCentre(candidate);
  return chosen.every((other) => {
    const otherCentre = propCentre(other);
    const dx = centre.x - otherCentre.x;
    const dy = centre.y - otherCentre.y;
    return dx * dx + dy * dy >= minDistance * minDistance;
  });
}

function suitableFor(kind, prop) {
  if (kind === 're-signed') return prop.kind === 'sign' || prop.kind === 'lantern' || prop.kind === 'lamp';
  if (kind === 're-windowed') return ['house', 'cottage', 'tower', 'barn', 'pagoda'].includes(prop.kind);
  if (kind === 'flipped') return !['cloud', 'stone', 'grass', 'flower'].includes(prop.kind);
  if (kind === 'tilted') return !['cloud', 'bridge', 'fence'].includes(prop.kind);
  return true;
}

function applyMutation(mutated, kind, world, rng, subtlety) {
  const bold = 1 - subtlety * 0.45;
  switch (kind) {
    case 'vanished':
      mutated.hidden = true;
      break;
    case 'recoloured': {
      const palette = world.accents.concat(world.roofs, world.foliage);
      let next = palette[Math.floor(rng.next() * palette.length)];
      if (next === mutated.color) next = palette[(palette.indexOf(next) + 3) % palette.length];
      mutated.color = next;
      break;
    }
    case 'grown':
      mutated.s = Math.round(mutated.s * (1 + 0.42 * bold));
      break;
    case 'shrunk':
      mutated.s = Math.round(mutated.s * (1 - 0.4 * bold));
      break;
    case 'flipped':
      mutated.flip = !mutated.flip;
      break;
    case 'shifted':
      mutated.x += Math.round((mutated.x > 290 ? -1 : 1) * 26 * bold);
      break;
    case 'striped':
      mutated.mark = 'stripe';
      break;
    case 're-signed':
      mutated.glyph = (mutated.glyph + rng.int(2, 5)) % 8;
      mutated.mark = mutated.kind === 'sign' ? null : 'ring';
      break;
    case 'shaded':
      mutated.shade = -Math.round(58 * bold);
      break;
    case 'doubled':
      mutated.mark = 'dots';
      break;
    case 'tilted':
      mutated.angle = 0.24 * bold * (rng.chance(0.5) ? 1 : -1);
      break;
    case 're-windowed':
      mutated.windows = mutated.windows >= 4 ? 2 : mutated.windows + 2;
      break;
    default:
      break;
  }
}

export function forgeDifferences(scene, count, seedSalt) {
  const rng = makeRng(scene.seed ^ (seedSalt ?? 0x51ab3));
  const kinds = rng.shuffle(MUTATION_KINDS);
  const pool = rng.shuffle(scene.objects.filter((prop) => prop.s >= 20));
  const chosen = [];
  const plan = [];

  for (let i = 0; i < count; i += 1) {
    const kind = kinds[i % kinds.length];
    let candidate = pool.find(
      (prop) => !chosen.includes(prop) && suitableFor(kind, prop) && farEnough(prop, chosen, 86),
    );
    if (!candidate) {
      candidate = pool.find((prop) => !chosen.includes(prop) && suitableFor(kind, prop) && farEnough(prop, chosen, 52));
    }
    if (!candidate) {
      candidate = pool.find((prop) => !chosen.includes(prop));
    }
    if (!candidate) break;
    chosen.push(candidate);
    plan.push({ propId: candidate.id, kind });
  }

  const twinObjects = scene.objects.map((prop) => ({ ...prop }));
  const differences = plan.map((step, index) => {
    const original = scene.objects.find((prop) => prop.id === step.propId);
    const mutated = twinObjects.find((prop) => prop.id === step.propId);
    applyMutation(mutated, step.kind, scene.world, rng, scene.difficulty.subtlety);
    const centre = propCentre(original);
    const twinCentre = propCentre(mutated);
    return {
      index,
      propId: step.propId,
      kind: step.kind,
      label: MUTATION_LABELS[step.kind],
      x: (centre.x + twinCentre.x) / 2,
      y: (centre.y + twinCentre.y) / 2,
      radius: Math.max(propRadius(original), propRadius(mutated), 30),
      found: false,
      foundAt: 0,
    };
  });

  return { twinObjects, differences };
}

export function nearestDifference(differences, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of differences) {
    if (difference.found) continue;
    const dx = x - difference.x;
    const dy = y - difference.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance <= difference.radius && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}
