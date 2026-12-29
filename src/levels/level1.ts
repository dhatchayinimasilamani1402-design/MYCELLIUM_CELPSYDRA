import type { LevelDefinition } from '../systems/level';

/**
 * Level 1 — Ancient Fungal Chamber (Easy)
 * Features:
 * - Four yellow shards
 * - Basic mossy & stone platforms
 * - Rotating bronze wheels
 * - One smooth moving brass platform
 * - Water vessel landmark
 * - Colour-changing exit gate (red/amber -> gold -> emerald-cyan)
 */
export const level1: LevelDefinition = {
  id: 'ancient-fungal-chamber',
  name: 'Ancient Fungal Chamber',
  subtitle: 'Chamber I · Easy · Gather 4 yellow shards',
  difficulty: 'Easy',
  bounds: { x: 0, y: 0, w: 2240, h: 800 },
  targetTime: 35,
  spawnPoints: [
    { x: 118, y: 640 },
    { x: 162, y: 640 },
  ],
  theme: {
    skyTop: '#040a18',
    skyBottom: '#0a2135',
    glowPrimary: '#38bdf8',
    glowSecondary: '#facc15',
  },
  waterVessel: { x: 240, y: 562, w: 66, h: 78 },
  solids: [
    // Opening chamber floor
    { id: 'floor-start', x: 0, y: 640, w: 620, h: 160, surface: 'moss' },
    { id: 'wall-left', x: -32, y: 0, w: 48, h: 800, surface: 'stone' },
    // Gentle stepping stone platform
    { id: 'platform-step', x: 720, y: 600, w: 240, h: 200, surface: 'stone' },
    // Central chamber terrace
    { id: 'terrace-mid', x: 1050, y: 600, w: 340, h: 200, surface: 'moss' },
    // Safe floor beneath moving platform
    { id: 'pit-floor', x: 620, y: 740, w: 1200, h: 60, surface: 'stone' },
    // Exit sanctuary platform
    { id: 'floor-end', x: 1820, y: 570, w: 420, h: 230, surface: 'brass' },
  ],
  oneWayPlatforms: [
    { id: 'shelf-1', x: 355, y: 552, w: 140, h: 18, surface: 'moss' },
    { id: 'shelf-2', x: 760, y: 510, w: 150, h: 18, surface: 'moss' },
    { id: 'shelf-3', x: 1140, y: 500, w: 160, h: 18, surface: 'brass' },
  ],
  movingPlatforms: [
    {
      id: 'bronze-ferry',
      x: 1430,
      y: 585,
      w: 130,
      h: 22,
      surface: 'brass',
      oneWay: false,
      deltaX: 220,
      deltaY: 0,
      speed: 0.4,
      pauseDuration: 0.55,
    },
  ],
  bouncePads: [
    { id: 'cap-easy', x: 1260, y: 582, w: 72, h: 18, power: 790 },
  ],
  hazards: [
    { id: 'acid-easy', x: 1390, y: 714, w: 430, h: 26, hazardKind: 'acid', damage: 1 },
  ],
  wheels: [
    { id: 'wheel-1', x: 670, y: 690, r: 30, speed: 1.4, damage: 1 },
    { id: 'wheel-2', x: 1005, y: 690, r: 30, speed: -1.5, damage: 1 },
  ],
  checkpoints: [
    { id: 'cp-mid', x: 1110, y: 600, label: 'Chamber Shrine' },
  ],
  collectibles: [
    { id: 'shard-1', x: 425, y: 508 },
    { id: 'shard-2', x: 835, y: 464 },
    { id: 'shard-3', x: 1220, y: 454 },
    { id: 'shard-4', x: 1610, y: 525 },
  ],
  exit: { x: 2040, y: 480, w: 64, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 190, y: 120, w: 96, h: 520 },
    { kind: 'arch', x: 450, y: 200, w: 260, h: 440 },
    { kind: 'pillar', x: 1080, y: 90, w: 64, h: 510 },
    { kind: 'clepsydraColumn', x: 1640, y: 80, w: 112, h: 634 },
    { kind: 'arch', x: 1940, y: 180, w: 240, h: 390 },
    { kind: 'rootCurtain', x: 120, y: 0, w: 240, h: 190 },
    { kind: 'rootCurtain', x: 860, y: 0, w: 240, h: 200 },
    { kind: 'rootCurtain', x: 1480, y: 0, w: 240, h: 180 },
    { kind: 'hyphaeWeb', x: 260, y: 210, w: 260, h: 160 },
    { kind: 'hyphaeWeb', x: 1120, y: 200, w: 280, h: 170 },
    { kind: 'gear', x: 640, y: 190, w: 140, speed: 0.16 },
    { kind: 'gear', x: 1460, y: 160, w: 130, speed: -0.2 },
    { kind: 'pipe', x: 960, y: 0, w: 24, h: 600 },
    { kind: 'mushroomCluster', x: 68, y: 640, scale: 1.0 },
    { kind: 'mushroomCluster', x: 540, y: 640, scale: 0.85 },
    { kind: 'mushroomCluster', x: 1190, y: 600, scale: 1.05 },
    { kind: 'mushroomCluster', x: 1890, y: 570, scale: 0.95 },
    { kind: 'hangingLantern', x: 360, y: 170, h: 140 },
    { kind: 'hangingLantern', x: 840, y: 140, h: 170 },
    { kind: 'hangingLantern', x: 1300, y: 120, h: 160 },
    { kind: 'hangingLantern', x: 2072, y: 150, h: 160 },
  ],
  hints: [
    { x: 273, y: 544, text: 'WATER VESSEL' },
    { x: 425, y: 472, text: 'YELLOW SHARD' },
    { x: 2072, y: 452, text: 'EXIT GATE' },
  ],
};
