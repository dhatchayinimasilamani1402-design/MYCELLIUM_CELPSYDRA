import type { LevelDefinition } from '../systems/level';

/**
 * Level 2 — Amber Clockwork Chamber (Easy-Medium)
 * Redesigned for smooth, fair, and fun platforming:
 * - Five yellow shards along a clear ascending clockwork path
 * - Wide vertical elevator & horizontal shuttle platforms
 * - Well-spaced bronze wheels with clear sightlines
 * - Two timed Red/Amber/Cyan barriers with generous open cycles
 * - Water vessel & colour-changing exit gate
 */
export const level2: LevelDefinition = {
  id: 'amber-clockwork-chamber',
  name: 'Amber Clockwork Chamber',
  subtitle: 'Chamber II · Easy-Medium · Gather 5 yellow shards',
  difficulty: 'Medium',
  bounds: { x: 0, y: 0, w: 2360, h: 860 },
  targetTime: 46,
  spawnPoints: [
    { x: 110, y: 700 },
    { x: 155, y: 700 },
  ],
  theme: {
    skyTop: '#070e18',
    skyBottom: '#142334',
    glowPrimary: '#f5b971',
    glowSecondary: '#38bdf8',
  },
  waterVessel: { x: 225, y: 622, w: 66, h: 78 },
  solids: [
    // Opening floor
    { id: 'l2-floor-start', x: 0, y: 700, w: 580, h: 160, surface: 'stone' },
    // Gentle stepping terrace 1
    { id: 'l2-terrace-1', x: 650, y: 650, w: 300, h: 210, surface: 'moss' },
    // Safe floor beneath wheels / gaps
    { id: 'l2-pit-floor', x: 580, y: 790, w: 1320, h: 70, surface: 'stone' },
    // Central clockwork deck
    { id: 'l2-mid-deck', x: 1050, y: 580, w: 380, h: 280, surface: 'brass' },
    // Final sanctuary exit deck
    { id: 'l2-exit-deck', x: 1860, y: 540, w: 500, h: 320, surface: 'brass' },
    // Side walls
    { id: 'l2-wall-l', x: -32, y: 0, w: 48, h: 860, surface: 'stone' },
    { id: 'l2-wall-r', x: 2344, y: 0, w: 48, h: 860, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l2-shelf-1', x: 340, y: 605, w: 160, h: 18, surface: 'moss' },
    { id: 'l2-shelf-2', x: 720, y: 555, w: 160, h: 18, surface: 'brass' },
    { id: 'l2-shelf-3', x: 1160, y: 475, w: 170, h: 18, surface: 'brass' },
  ],
  movingPlatforms: [
    // Vertical elevator lift (wide & smooth)
    {
      id: 'l2-lift',
      x: 930,
      y: 660,
      w: 116,
      h: 22,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -135,
      speed: 0.42,
      pauseDuration: 0.65,
    },
    // Horizontal shuttle ferry across the basin
    {
      id: 'l2-shuttle',
      x: 1470,
      y: 565,
      w: 136,
      h: 22,
      surface: 'brass',
      oneWay: false,
      deltaX: 220,
      deltaY: 0,
      speed: 0.38,
      pauseDuration: 0.65,
    },
  ],
  bouncePads: [
    { id: 'l2-pad-1', x: 490, y: 682, w: 72, h: 18, power: 820 },
  ],
  hazards: [
    { id: 'l2-acid-main', x: 1430, y: 762, w: 430, h: 28, hazardKind: 'acid', damage: 1 },
  ],
  wheels: [
    { id: 'l2-wheel-1', x: 615, y: 740, r: 26, speed: 1.35, damage: 1 },
    { id: 'l2-wheel-2', x: 1000, y: 735, r: 26, speed: -1.35, damage: 1 },
  ],
  barriers: [
    { id: 'l2-barrier-1', x: 1120, y: 495, w: 18, h: 85, surface: 'brass', togglePeriod: 3.2, initialOffset: 0 },
    { id: 'l2-barrier-2', x: 1960, y: 455, w: 18, h: 85, surface: 'brass', togglePeriod: 3.2, initialOffset: 1.5 },
  ],
  checkpoints: [],
  collectibles: [
    { id: 'l2-s1', x: 420, y: 560 },
    { id: 'l2-s2', x: 800, y: 510 },
    { id: 'l2-s3', x: 1245, y: 430 },
    { id: 'l2-s4', x: 1645, y: 505 },
    { id: 'l2-s5', x: 2040, y: 485 },
  ],
  exit: { x: 2150, y: 450, w: 64, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 190, y: 120, w: 100, h: 580 },
    { kind: 'clepsydraColumn', x: 1220, y: 90, w: 108, h: 490 },
    { kind: 'arch', x: 2000, y: 150, w: 280, h: 390 },
    { kind: 'pillar', x: 760, y: 100, w: 62, h: 550 },
    { kind: 'mushroomCluster', x: 64, y: 700, scale: 1.0 },
    { kind: 'mushroomCluster', x: 710, y: 650, scale: 0.9 },
    { kind: 'mushroomCluster', x: 1360, y: 580, scale: 1.0 },
    { kind: 'mushroomCluster', x: 1910, y: 540, scale: 1.0 },
    { kind: 'hangingLantern', x: 420, y: 110, h: 150 },
    { kind: 'hangingLantern', x: 960, y: 100, h: 160 },
    { kind: 'hangingLantern', x: 1660, y: 95, h: 155 },
    { kind: 'hangingLantern', x: 2182, y: 120, h: 150 },
    { kind: 'rootCurtain', x: 120, y: 0, w: 240, h: 190 },
    { kind: 'rootCurtain', x: 860, y: 0, w: 260, h: 190 },
    { kind: 'rootCurtain', x: 1580, y: 0, w: 240, h: 180 },
    { kind: 'hyphaeWeb', x: 260, y: 240, w: 280, h: 170 },
    { kind: 'hyphaeWeb', x: 1380, y: 210, w: 280, h: 170 },
    { kind: 'gear', x: 560, y: 190, w: 150, speed: 0.16 },
    { kind: 'gear', x: 1480, y: 170, w: 140, speed: -0.18 },
    { kind: 'pipe', x: 1080, y: 0, w: 26, h: 580 },
  ],
  hints: [
    { x: 526, y: 642, text: 'SPRING PAD' },
    { x: 1129, y: 472, text: 'TIMED GATE' },
    { x: 2182, y: 422, text: 'EXIT GATE' },
  ],
};
