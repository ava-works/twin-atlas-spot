// The atlas itself: ten worlds, six named scenes each, sixty scenes in all.
// A world carries its palette, its backdrop shape and the props that live in
// it, so the same generator paints a harbour at dawn and a neon night market.

export const SCENES_PER_WORLD = 6;
export const DIFFERENCES_PER_SCENE = 12;
export const TOTAL_SCENES = 60;
export const TOTAL_DIFFERENCES = 720;
export const TOTAL_STARS = 180;

export const WORLDS = [
  {
    name: 'Harbor Dawn',
    tagline: 'Fishing boats, gulls and first light on the water',
    backdrop: 'harbor',
    sky: ['#f7c873', '#f9e3b8'],
    far: '#7d9db0',
    mid: '#4e7d8c',
    ground: '#2e6f73',
    groundLine: '#f2d492',
    roofs: ['#c1502e', '#a83e24', '#d96f3c'],
    walls: ['#f6ead2', '#eed9b8', '#f9f3e2'],
    accents: ['#e4572e', '#14635d', '#d9a441', '#38618c', '#b3382c'],
    foliage: ['#3e7d4e', '#2f6640', '#57a05e'],
    props: ['boat', 'lighthouse', 'house', 'lamp', 'sign', 'bench', 'bird', 'barrel'],
    smalls: ['flower', 'stone', 'buoy', 'shell', 'grass'],
    scenes: ['First Ferry', 'Gull Market', 'The Red Lighthouse', 'Low Tide Row', 'Sailcloth Alley', 'Harbourmaster Clock'],
  },
  {
    name: 'Pinewood Village',
    tagline: 'Timber cottages under tall green pines',
    backdrop: 'forest',
    sky: ['#a8d8c8', '#e6f2d8'],
    far: '#5d8a6a',
    mid: '#3f6d4e',
    ground: '#557d46',
    groundLine: '#cfe0a8',
    roofs: ['#7a4a2b', '#8f5a33', '#65401f'],
    walls: ['#f3e5c8', '#e8d3ac', '#faf0da'],
    accents: ['#c1502e', '#d9a441', '#38618c', '#7d4a8c', '#14635d'],
    foliage: ['#2f6640', '#3e7d4e', '#245236'],
    props: ['cottage', 'pine', 'lamp', 'sign', 'bench', 'mushroom', 'fence', 'bird'],
    smalls: ['flower', 'stone', 'mushroom', 'grass', 'acorn'],
    scenes: ['Woodcutter Lane', 'The Old Well', 'Mushroom Hollow', 'Chapel Green', 'Firewood Stacks', 'Pinecone Fair'],
  },
  {
    name: 'Desert Bazaar',
    tagline: 'Striped awnings and clay towers in hard sun',
    backdrop: 'dunes',
    sky: ['#f2b25c', '#fbe3ae'],
    far: '#d99a5b',
    mid: '#c47f45',
    ground: '#e0aa66',
    groundLine: '#f7ddab',
    roofs: ['#b3382c', '#14635d', '#d9a441'],
    walls: ['#f6e3c2', '#eedaB4', '#fbf0d8'],
    accents: ['#b3382c', '#14635d', '#38618c', '#d96f3c', '#7d4a8c'],
    foliage: ['#4e7d4e', '#3e6d42', '#6a9a58'],
    props: ['stall', 'tower', 'cactus', 'sign', 'lantern', 'barrel', 'arch', 'bird'],
    smalls: ['stone', 'pot', 'grass', 'shell', 'flower'],
    scenes: ['Spice Row', 'The Clay Tower', 'Carpet Corner', 'Well of Coins', 'Awning Shade', 'Sunset Auction'],
  },
  {
    name: 'Snowcap Town',
    tagline: 'Steep roofs, lit windows and fresh snow',
    backdrop: 'peaks',
    sky: ['#b9d4e8', '#eef4fa'],
    far: '#8fb0c9',
    mid: '#6d93b4',
    ground: '#eef4fa',
    groundLine: '#c9dcea',
    roofs: ['#8c3b2e', '#6d4a3a', '#38618c'],
    walls: ['#f7efe0', '#e9dcc4', '#fdfaf2'],
    accents: ['#b3382c', '#d9a441', '#14635d', '#e4572e', '#7d4a8c'],
    foliage: ['#2f5d50', '#3e7263', '#245046'],
    props: ['cottage', 'pine', 'snowman', 'lamp', 'sign', 'bench', 'fence', 'bird'],
    smalls: ['stone', 'grass', 'flower', 'acorn', 'shell'],
    scenes: ['First Snowfall', 'Lantern Street', 'The Sled Hill', 'Bakery Window', 'Frozen Fountain', 'Midwinter Market'],
  },
  {
    name: 'Autumn Orchard',
    tagline: 'Apple trees, harvest carts and low gold light',
    backdrop: 'hills',
    sky: ['#f4c47c', '#fbe8c4'],
    far: '#c98a4b',
    mid: '#a86f3a',
    ground: '#8a7a3c',
    groundLine: '#e3c078',
    roofs: ['#a83e24', '#7a4a2b', '#c1502e'],
    walls: ['#f6ead2', '#eed9b8', '#f9f3e2'],
    accents: ['#b3382c', '#d9a441', '#e4572e', '#7d4a8c', '#38618c'],
    foliage: ['#c96a2e', '#d98a33', '#a84e24'],
    props: ['tree', 'barn', 'fence', 'sign', 'barrel', 'bench', 'bird', 'pumpkin'],
    smalls: ['flower', 'stone', 'grass', 'acorn', 'pot'],
    scenes: ['Orchard Gate', 'Cider Press', 'Pumpkin Patch', 'Harvest Cart', 'Scarecrow Row', 'Last Apples'],
  },
  {
    name: 'Sakura Garden',
    tagline: 'Blossom trees, stone lanterns and a still pond',
    backdrop: 'garden',
    sky: ['#f6c9c9', '#fdeeda'],
    far: '#b98aa8',
    mid: '#8c6d8f',
    ground: '#7d9a6a',
    groundLine: '#d8e6bc',
    roofs: ['#5d4a6d', '#7a3b4a', '#38618c'],
    walls: ['#faf0e2', '#f3e2d2', '#fdf8ee'],
    accents: ['#c94a6d', '#14635d', '#d9a441', '#b3382c', '#38618c'],
    foliage: ['#e89ab4', '#f2b8c9', '#d97d9d'],
    props: ['tree', 'pagoda', 'lantern', 'bridge', 'sign', 'bench', 'bird', 'arch'],
    smalls: ['flower', 'stone', 'grass', 'shell', 'pot'],
    scenes: ['Pond Bridge', 'Blossom Gate', 'Tea House', 'Stone Lanterns', 'Koi Corner', 'Petal Drift'],
  },
  {
    name: 'Alpine Lake',
    tagline: 'Mirror water under saw-tooth peaks',
    backdrop: 'peaks',
    sky: ['#9fd0e8', '#e2f2f8'],
    far: '#7d9db8',
    mid: '#557d99',
    ground: '#3e7d8c',
    groundLine: '#bfe0ea',
    roofs: ['#7a4a2b', '#8c3b2e', '#5d4a3a'],
    walls: ['#f3e5c8', '#e8d3ac', '#faf0da'],
    accents: ['#b3382c', '#14635d', '#d9a441', '#e4572e', '#38618c'],
    foliage: ['#2f6640', '#3e7d4e', '#245236'],
    props: ['cottage', 'pine', 'boat', 'lamp', 'sign', 'bench', 'bird', 'fence'],
    smalls: ['flower', 'stone', 'grass', 'buoy', 'shell'],
    scenes: ['Mirror Shore', 'Boathouse Row', 'Summit View', 'Pine Point', 'Ferry Landing', 'Evening Glass'],
  },
  {
    name: 'Coral Cove',
    tagline: 'Reef fish, kelp forests and sunken treasure',
    backdrop: 'reef',
    sky: ['#2e7d99', '#7dc4c9'],
    far: '#1e5d73',
    mid: '#2a6d7d',
    ground: '#d9c48f',
    groundLine: '#f2e2b4',
    roofs: ['#c94a6d', '#e4572e', '#d9a441'],
    walls: ['#f2b8c9', '#f6d8a8', '#bfe0ea'],
    accents: ['#e4572e', '#d9a441', '#c94a6d', '#7d4a8c', '#1e9a8c'],
    foliage: ['#1e9a8c', '#2aab7d', '#14635d'],
    props: ['coral', 'fish', 'kelp', 'chest', 'anchor', 'shell', 'rock', 'turtle'],
    smalls: ['shell', 'stone', 'flower', 'grass', 'buoy'],
    scenes: ['Kelp Forest', 'Treasure Wreck', 'Anemone Beds', 'Turtle Drift', 'Coral Arch', 'Pearl Hollow'],
  },
  {
    name: 'Clockwork City',
    tagline: 'Brass gears, chimneys and a tower that ticks',
    backdrop: 'city',
    sky: ['#d9b48c', '#f2e2c4'],
    far: '#8c7d6d',
    mid: '#6d5d4e',
    ground: '#7d7263',
    groundLine: '#c9bda6',
    roofs: ['#5d4a3a', '#7a3b2e', '#38618c'],
    walls: ['#e8dcc4', '#d9c8a8', '#f2ead8'],
    accents: ['#d9a441', '#b3382c', '#14635d', '#38618c', '#e4572e'],
    foliage: ['#6a8a58', '#557d46', '#7d9a6a'],
    props: ['tower', 'house', 'gear', 'lamp', 'sign', 'bench', 'chimney', 'bird'],
    smalls: ['stone', 'pot', 'grass', 'flower', 'acorn'],
    scenes: ['Gearworks Gate', 'Chimney Row', 'The Ticking Tower', 'Brass Market', 'Steam Alley', 'Midnight Chime'],
  },
  {
    name: 'Neon Night Market',
    tagline: 'Lantern strings and glowing signs after dark',
    backdrop: 'night',
    sky: ['#22304a', '#3a4a6d'],
    far: '#2e3d5d',
    mid: '#3d4f73',
    ground: '#2a3852',
    groundLine: '#e8b84a',
    roofs: ['#b3382c', '#7d2e5d', '#14635d'],
    walls: ['#4a5d7d', '#5d6d8c', '#3d4f73'],
    accents: ['#ffcf4a', '#ff6d8c', '#4ae0c9', '#ff8c4a', '#b48cff'],
    foliage: ['#2a5d50', '#1e4a42', '#35705f'],
    props: ['stall', 'lantern', 'sign', 'house', 'lamp', 'bench', 'barrel', 'bird'],
    smalls: ['flower', 'stone', 'pot', 'grass', 'shell'],
    scenes: ['Lantern String', 'Noodle Corner', 'Glow Signs', 'Moon Gate', 'Midnight Stalls', 'Last Train Home'],
  },
];

export function worldAt(index) {
  return WORLDS[index % WORLDS.length];
}

export function sceneName(worldIndex, sceneIndex) {
  return worldAt(worldIndex).scenes[sceneIndex % SCENES_PER_WORLD];
}

export function sceneNumber(worldIndex, sceneIndex) {
  return worldIndex * SCENES_PER_WORLD + sceneIndex + 1;
}

// Difficulty climbs inside a world and again across worlds: later scenes are
// denser, their mutations subtler, the clock shorter and hints scarcer.
export function difficultyFor(worldIndex, sceneIndex) {
  const step = worldIndex * SCENES_PER_WORLD + sceneIndex;
  return {
    step,
    density: 1 + step * 0.012,
    subtlety: Math.min(1, step / 54),
    seconds: Math.round(300 - step * 2.2),
    hints: step < 18 ? 4 : step < 42 ? 3 : 2,
    label: step < 12 ? 'Gentle' : step < 30 ? 'Keen eye' : step < 48 ? 'Sharp' : 'Master',
  };
}
