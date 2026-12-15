// Scene building: a seeded layout of painted props in three depth rows,
// a scatter of small details to hide differences among, and a backdrop
// shaped by the world. One record list paints both panels.

import { makeRng, sceneSeed } from './seed.js';
import { difficultyFor } from './worlds.js';
import { paintProp } from './prop-painter.js';

export const PANEL_W = 575;
export const PANEL_H = 528;
export const HORIZON = 232;

function pickColour(rng, list) {
  return list[Math.floor(rng.next() * list.length)];
}

const FOLIAGE_KINDS = ['tree', 'pine', 'cactus', 'kelp', 'grass'];
const ROOF_KINDS = ['house', 'cottage', 'barn', 'tower', 'pagoda', 'stall'];
const FIXED_COLOURS = {
  lighthouse: '#c1502e',
  snowman: '#b3382c',
  pumpkin: '#e07b2e',
  mushroom: '#c94a4a',
  barrel: '#9a6a42',
  bench: '#8a5a34',
  fence: '#a8763e',
  anchor: '#5d6d7d',
  rock: '#8d99a4',
  stone: '#9aa5ad',
  chest: '#7a5230',
};

function coloursFor(rng, world, kind) {
  if (FIXED_COLOURS[kind]) {
    return { color: FIXED_COLOURS[kind], color2: pickColour(rng, world.accents) };
  }
  if (FOLIAGE_KINDS.includes(kind)) {
    return { color: pickColour(rng, world.foliage), color2: pickColour(rng, world.accents) };
  }
  if (ROOF_KINDS.includes(kind)) {
    return { color: pickColour(rng, world.roofs), color2: pickColour(rng, world.walls) };
  }
  return {
    color: pickColour(rng, world.accents),
    color2: pickColour(rng, world.walls.concat(world.accents)),
  };
}

const KIND_SCALE = {
  bird: 0.58, sign: 0.82, lamp: 0.85, lantern: 0.82, barrel: 0.8,
  mushroom: 0.82, pumpkin: 0.85, fish: 0.82, bench: 0.92, buoy: 0.8,
};

function makeProp(rng, world, kind, x, y, size) {
  const colours = coloursFor(rng, world, kind);
  size *= KIND_SCALE[kind] ?? 1;
  return {
    id: 0,
    kind,
    x: Math.round(x),
    y: Math.round(y),
    s: Math.round(size),
    color: colours.color,
    color2: colours.color2,
    variant: rng.int(0, 11),
    windows: rng.int(2, 4),
    glyph: rng.int(0, 7),
    flip: rng.chance(0.3),
    hidden: false,
    mark: null,
    shade: 0,
    angle: 0,
  };
}

function rowOfProps(rng, world, count, baseY, minSize, maxSize, kinds) {
  const props = [];
  const slot = PANEL_W / count;
  let bag = rng.shuffle(kinds);
  for (let i = 0; i < count; i += 1) {
    if (bag.length === 0) bag = rng.shuffle(kinds);
    const kind = bag.pop();
    const x = slot * i + slot / 2 + rng.range(-slot * 0.22, slot * 0.22);
    const y = baseY + rng.range(-8, 10);
    const size = rng.range(minSize, maxSize);
    props.push(makeProp(rng, world, kind, x, y, size));
  }
  return props;
}

export function buildScene(world, worldIndex, sceneIndex, seedOverride) {
  const seed = seedOverride ?? sceneSeed(worldIndex, sceneIndex);
  const rng = makeRng(seed);
  const difficulty = difficultyFor(worldIndex, sceneIndex);
  const objects = [];

  const skyKinds = world.backdrop === 'reef' ? ['fish', 'turtle'] : ['cloud', 'cloud', 'bird'];
  for (let i = 0; i < 10; i += 1) {
    const kind = skyKinds[Math.floor(rng.next() * skyKinds.length)];
    const sky = makeProp(rng, world, kind, rng.range(45, PANEL_W - 45), rng.range(46, 164), rng.range(26, 42));
    if (kind === 'cloud') {
      sky.color = world.backdrop === 'night' ? '#46587a' : '#ffffff';
      sky.color2 = sky.color;
    }
    sky.layer = 0;
    objects.push(sky);
  }

  const backRow = rowOfProps(rng, world, 7, HORIZON + 38, 42, 58, world.props);
  backRow.forEach((prop) => { prop.layer = 1; });
  const midRow = rowOfProps(rng, world, 6, HORIZON + 162, 54, 74, world.props);
  midRow.forEach((prop) => { prop.layer = 2; });
  const frontRow = rowOfProps(rng, world, 5, PANEL_H - 14, 60, 84, world.props);
  frontRow.forEach((prop) => { prop.layer = 3; });
  objects.push(...backRow, ...midRow, ...frontRow);

  const smallCount = Math.round(46 * difficulty.density);
  for (let i = 0; i < smallCount; i += 1) {
    const kind = world.smalls[Math.floor(rng.next() * world.smalls.length)];
    const small = makeProp(
      rng, world, kind,
      rng.range(24, PANEL_W - 24),
      rng.range(HORIZON + 48, PANEL_H - 8),
      rng.range(15, 27),
    );
    small.layer = small.y > HORIZON + 170 ? 3 : 2;
    objects.push(small);
  }

  objects.sort((a, b) => a.layer - b.layer || a.y - b.y);
  objects.forEach((prop, index) => { prop.id = index; });
  return { seed, world, worldIndex, sceneIndex, difficulty, objects };
}

function paintSky(ctx, world, rng) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HORIZON);
  gradient.addColorStop(0, world.sky[0]);
  gradient.addColorStop(1, world.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PANEL_W, HORIZON + 2);

  if (world.backdrop === 'night') {
    for (let i = 0; i < 70; i += 1) {
      ctx.fillStyle = `rgba(255,240,200,${0.35 + rng.next() * 0.6})`;
      ctx.beginPath();
      ctx.arc(rng.range(4, PANEL_W - 4), rng.range(6, 200), rng.range(1, 2.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath();
    ctx.arc(PANEL_W - 78, 66, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = world.sky[0];
    ctx.beginPath();
    ctx.arc(PANEL_W - 94, 56, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.backdrop === 'reef') {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 5; i += 1) {
      const x = 40 + i * 120 + rng.range(-18, 18);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 34, 0);
      ctx.lineTo(x + 86, HORIZON);
      ctx.lineTo(x + 30, HORIZON);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 46; i += 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rng.range(6, PANEL_W - 6), rng.range(14, HORIZON), rng.range(2, 6), 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(255,214,120,0.4)';
    ctx.beginPath();
    ctx.arc(76, 68, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(76, 68, 31, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFarShapes(ctx, world, rng) {
  ctx.fillStyle = world.far;
  if (world.backdrop === 'peaks' || world.backdrop === 'hills') {
    for (let i = 0; i < 6; i += 1) {
      const baseX = i * 108 - 30;
      const peakY = world.backdrop === 'peaks' ? rng.range(84, 158) : rng.range(150, 196);
      ctx.beginPath();
      ctx.moveTo(baseX, HORIZON);
      ctx.lineTo(baseX + 66, peakY);
      ctx.lineTo(baseX + 140, HORIZON);
      ctx.closePath();
      ctx.fill();
      if (world.backdrop === 'peaks') {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.moveTo(baseX + 50, peakY + 30);
        ctx.lineTo(baseX + 66, peakY);
        ctx.lineTo(baseX + 83, peakY + 31);
        ctx.lineTo(baseX + 72, peakY + 24);
        ctx.lineTo(baseX + 63, peakY + 33);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = world.far;
      }
    }
  } else if (world.backdrop === 'dunes') {
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(80 + i * 150, HORIZON + 16, 150, 74 - i * 9, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (world.backdrop === 'city' || world.backdrop === 'night') {
    let x = -8;
    while (x < PANEL_W) {
      const w = rng.range(42, 74);
      const h = rng.range(78, 178);
      ctx.fillRect(x, HORIZON - h, w, h);
      ctx.fillStyle = world.backdrop === 'night' ? 'rgba(255,207,74,0.85)' : 'rgba(255,240,200,0.75)';
      for (let wy = HORIZON - h + 14; wy < HORIZON - 16; wy += 24) {
        for (let wx = x + 8; wx < x + w - 10; wx += 18) {
          if (rng.chance(0.55)) ctx.fillRect(wx, wy, 8, 11);
        }
      }
      ctx.fillStyle = world.far;
      x += w + rng.range(2, 12);
    }
  } else if (world.backdrop === 'reef') {
    for (let i = 0; i < 9; i += 1) {
      const x = 24 + i * 66 + rng.range(-12, 12);
      ctx.beginPath();
      ctx.ellipse(x, HORIZON + 8, rng.range(30, 54), rng.range(46, 96), 0, Math.PI, 0);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 11; i += 1) {
      const x = 18 + i * 54 + rng.range(-10, 10);
      const h = rng.range(48, 96);
      ctx.beginPath();
      ctx.moveTo(x - 26, HORIZON);
      ctx.lineTo(x, HORIZON - h);
      ctx.lineTo(x + 26, HORIZON);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, HORIZON - h * 0.55, rng.range(20, 32), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintGround(ctx, world, rng) {
  ctx.fillStyle = world.mid;
  ctx.beginPath();
  ctx.ellipse(PANEL_W / 2, HORIZON + 44, PANEL_W * 0.72, 74, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = world.ground;
  ctx.fillRect(0, HORIZON + 34, PANEL_W, PANEL_H - HORIZON);
  ctx.beginPath();
  ctx.ellipse(PANEL_W / 2, HORIZON + 36, PANEL_W * 0.72, 66, 0, Math.PI, 0);
  ctx.fill();

  const watery = ['harbor', 'reef'].includes(world.backdrop) || world.name === 'Alpine Lake' || world.name === 'Sakura Garden';
  for (let i = 0; i < 90; i += 1) {
    const x = rng.range(6, PANEL_W - 6);
    const y = rng.range(HORIZON + 44, PANEL_H - 8);
    if (watery) {
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - rng.range(9, 24), y);
      ctx.lineTo(x + rng.range(9, 24), y);
      ctx.stroke();
    } else {
      ctx.fillStyle = world.groundLine;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, rng.range(5, 15), rng.range(2, 4.5), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  if (!watery) {
    ctx.fillStyle = 'rgba(255,246,224,0.55)';
    ctx.beginPath();
    ctx.moveTo(PANEL_W * 0.42, PANEL_H);
    ctx.quadraticCurveTo(PANEL_W * 0.5, HORIZON + 110, PANEL_W * 0.47, HORIZON + 38);
    ctx.lineTo(PANEL_W * 0.56, HORIZON + 38);
    ctx.quadraticCurveTo(PANEL_W * 0.58, HORIZON + 120, PANEL_W * 0.66, PANEL_H);
    ctx.closePath();
    ctx.fill();
  }
}

export function paintBackdrop(ctx, scene) {
  const rng = makeRng(scene.seed ^ 0x9e3779b9);
  paintSky(ctx, scene.world, rng);
  paintFarShapes(ctx, scene.world, rng);
  paintGround(ctx, scene.world, rng);
}

export function paintObjects(ctx, scene, objects) {
  for (const prop of objects) paintProp(ctx, prop, scene.world);
}

export function describeScene(scene) {
  return `${scene.objects.length} painted props in three depth rows plus a scatter of small details`;
}
