import type { LevelDefinition } from '../systems/level';

/**
 * Level 3 — Emerald Spring Chamber (Medium-Hard)
 * Features:
 * - Five yellow shards
 * - Spring pads (bounce caps) launching to elevated routes
 * - Rotating bronze wheels
 * - Vertical moving brass platforms
 * - Narrow mossy platforms and dangerous acid gaps
 * - Water vessel & colour-changing exit gate
 */
export const level3: LevelDefinition = {
  id: 'emerald-spring-chamber',
  name: 'Emerald Spring Chamber',
  subtitle: 'Chamber III · Medium · Gather 5 yellow shards',
  difficulty: 'Medium',
  bounds: { x: 0, y: 0, w: 2480, h: 900 },
  targetTime: 46,
  spawnPoints: [
    { x: 108, y: 720 },
    { x: 152, y: 720 },
  ],
  theme: {
    skyTop: '#031214',
    skyBottom: '#082c2a',
    glowPrimary: '#34d399',
    glowSecondary: '#facc15',
  },
  waterVessel: { x: 225, y: 642, w: 66, h: 78 },
  solids: [
    { id: 'l3-start', x: 0, y: 720, w: 420, h: 180, surface: 'moss' },
    { id: 'l3-acid-base', x: 420, y: 820, w: 1600, h: 80, surface: 'stone' },
    // Narrow emerald pillars across dangerous gaps
    { id: 'l3-pillar-1', x: 520, y: 650, w: 96, h: 180, surface: 'moss' },
    { id: 'l3-pillar-2', x: 960, y: 600, w: 110, h: 230, surface: 'brass' },
    { id: 'l3-pillar-3', x: 1460, y: 620, w: 108, h: 210, surface: 'moss' },
    { id: 'l3-end', x: 2020, y: 560, w: 460, h: 340, surface: 'brass' },
    { id: 'l3-wall-l', x: -32, y: 0, w: 48, h: 900, surface: 'stone' },
  ],
  oneWayPlatforms: [
    // Elevated narrow routes comfortably reachable via spring pads
    { id: 'l3-elev-1', x: 640, y: 460, w: 120, h: 16, surface: 'moss' },
    { id: 'l3-elev-2', x: 1150, y: 430, w: 125, h: 16, surface: 'brass' },
    { id: 'l3-elev-3', x: 1660, y: 445, w: 120, h: 16, surface: 'moss' },
    { id: 'l3-step', x: 310, y: 620, w: 100, h: 16, surface: 'moss' },
  ],
  movingPlatforms: [
    // Vertical moving lift 1
    {
      id: 'l3-vlift-1',
      x: 785,
      y: 660,
      w: 110,
      h: 20,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -195,
      speed: 0.48,
      pauseDuration: 0.45,
    },
    // Vertical moving lift 2
    {
      id: 'l3-vlift-2',
      x: 1835,
      y: 650,
      w: 110,
      h: 20,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -185,
      speed: 0.52,
      initialProgress: 0.45,
      pauseDuration: 0.45,
    },
  ],
  bouncePads: [
    { id: 'l3-spring-1', x: 532, y: 632, w: 72, h: 18, power: 920 },
    { id: 'l3-spring-2', x: 979, y: 582, w: 72, h: 18, power: 920 },
    { id: 'l3-spring-3', x: 1478, y: 602, w: 72, h: 18, power: 920 },
  ],
  hazards: [
    { id: 'l3-acid-1', x: 420, y: 790, w: 100, h: 30, hazardKind: 'acid', damage: 1 },
    { id: 'l3-acid-2', x: 616, y: 790, w: 344, h: 30, hazardKind: 'acid', damage: 1 },
    { id: 'l3-acid-3', x: 1070, y: 790, w: 390, h: 30, hazardKind: 'acid', damage: 1 },
    { id: 'l3-acid-4', x: 1568, y: 790, w: 452, h: 30, hazardKind: 'acid', damage: 1 },
  ],
  wheels: [
    { id: 'l3-wheel-1', x: 695, y: 560, r: 28, speed: 1.75, damage: 1 },
    { id: 'l3-wheel-2', x: 1280, y: 520, r: 30, speed: -1.85, damage: 1 },
    { id: 'l3-wheel-3', x: 1725, y: 540, r: 28, speed: 1.9, damage: 1 },
  ],
  checkpoints: [
    { id: 'l3-cp-mid', x: 1015, y: 600, label: 'Emerald Pillar' },
  ],
  collectibles: [
    { id: 'l3-s1', x: 360, y: 575 },
    { id: 'l3-s2', x: 700, y: 415 },
    { id: 'l3-s3', x: 1212, y: 385 },
    { id: 'l3-s4', x: 1720, y: 400 },
    { id: 'l3-s5', x: 2110, y: 505 },
  ],
  exit: { x: 2295, y: 470, w: 64, h: 90 },
  decorations: [
    { kind: 'rootCurtain', x: 140, y: 0, w: 240, h: 210 },
    { kind: 'rootCurtain', x: 740, y: 0, w: 280, h: 230 },
    { kind: 'rootCurtain', x: 1460, y: 0, w: 260, h: 220 },
    { kind: 'rootCurtain', x: 2050, y: 0, w: 260, h: 200 },
    { kind: 'hyphaeWeb', x: 120, y: 210, w: 260, h: 160 },
    { kind: 'hyphaeWeb', x: 660, y: 200, w: 300, h: 180 },
    { kind: 'hyphaeWeb', x: 1260, y: 180, w: 280, h: 180 },
    { kind: 'hyphaeWeb', x: 1880, y: 190, w: 280, h: 170 },
    { kind: 'gear', x: 510, y: 180, w: 130, speed: 0.2 },
    { kind: 'gear', x: 1150, y: 150, w: 155, speed: -0.17 },
    { kind: 'gear', x: 1920, y: 180, w: 135, speed: 0.22 },
    { kind: 'pipe', x: 990, y: 0, w: 26, h: 600 },
    { kind: 'pipe', x: 2040, y: 0, w: 26, h: 560 },
    { kind: 'clepsydraColumn', x: 1190, y: 90, w: 98, h: 540 },
    { kind: 'arch', x: 2140, y: 150, w: 270, h: 410 },
    { kind: 'mushroomCluster', x: 68, y: 720, scale: 1.1 },
    { kind: 'mushroomCluster', x: 360, y: 720, scale: 0.9 },
    { kind: 'mushroomCluster', x: 2080, y: 560, scale: 1.1 },
    { kind: 'hangingLantern', x: 480, y: 110, h: 160 },
    { kind: 'hangingLantern', x: 1090, y: 95, h: 150 },
    { kind: 'hangingLantern', x: 1760, y: 105, h: 165 },
  ],
  hints: [
    { x: 568, y: 590, text: 'SPRING PAD' },
    { x: 2327, y: 442, text: 'EXIT GATE' },
  ],
};
