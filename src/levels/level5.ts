import type { LevelDefinition } from '../systems/level';

/**
 * Level 5 — Isotope Core (Final Chamber · Fair & Climactic)
 * Redesigned for smooth, rewarding progression:
 * - Seven yellow shards along a dramatic ascending mechanical sanctuary
 * - Two wide moving brass platforms (vertical lift + horizontal shuttle)
 * - Four well-spaced rotating bronze wheels
 * - Three timed Red/Amber/Cyan barriers with fair cycles
 * - Water vessel, grand colour-changing exit gate, and rich clockwork decor
 */
export const level5: LevelDefinition = {
  id: 'isotope-core',
  name: 'Isotope Core',
  subtitle: 'Chamber V · Finale · Gather 7 yellow shards',
  difficulty: 'Hard',
  bounds: { x: 0, y: 0, w: 2680, h: 920 },
  targetTime: 60,
  spawnPoints: [
    { x: 110, y: 740 },
    { x: 155, y: 740 },
  ],
  theme: {
    skyTop: '#020612',
    skyBottom: '#0a1f36',
    glowPrimary: '#38bdf8',
    glowSecondary: '#facc15',
  },
  waterVessel: { x: 225, y: 662, w: 66, h: 78 },
  solids: [
    // Opening sanctuary floor
    { id: 'l5-start', x: 0, y: 740, w: 500, h: 180, surface: 'moss' },
    // Lower acid basin floor
    { id: 'l5-pit-base', x: 500, y: 840, w: 1620, h: 80, surface: 'stone' },
    // Reactor island 1
    { id: 'l5-island-1', x: 640, y: 680, w: 280, h: 240, surface: 'brass' },
    // Central isotope core deck
    { id: 'l5-core-deck', x: 1080, y: 600, w: 380, h: 320, surface: 'moss' },
    // High east deck
    { id: 'l5-east-deck', x: 1620, y: 540, w: 300, h: 380, surface: 'brass' },
    // Grand exit sanctum
    { id: 'l5-sanctum', x: 2120, y: 490, w: 560, h: 430, surface: 'brass' },
    // Side walls
    { id: 'l5-wall-l', x: -32, y: 0, w: 48, h: 920, surface: 'stone' },
    { id: 'l5-wall-r', x: 2664, y: 0, w: 48, h: 920, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l5-s1', x: 330, y: 640, w: 140, h: 18, surface: 'moss' },
    { id: 'l5-s2', x: 710, y: 575, w: 140, h: 18, surface: 'brass' },
    { id: 'l5-s3', x: 1185, y: 495, w: 170, h: 18, surface: 'moss' },
    { id: 'l5-s4', x: 1700, y: 435, w: 140, h: 18, surface: 'brass' },
  ],
  movingPlatforms: [
    // Vertical brass elevator into the central core
    {
      id: 'l5-elevator-1',
      x: 945,
      y: 690,
      w: 116,
      h: 22,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -120,
      speed: 0.44,
      pauseDuration: 0.6,
    },
    // Horizontal shuttle ferry toward the exit sanctum
    {
      id: 'l5-shuttle',
      x: 1925,
      y: 525,
      w: 136,
      h: 22,
      surface: 'brass',
      oneWay: false,
      deltaX: 165,
      deltaY: -25,
      speed: 0.42,
      pauseDuration: 0.6,
    },
  ],
  bouncePads: [
    { id: 'l5-pad-1', x: 540, y: 822, w: 72, h: 18, power: 920 },
    { id: 'l5-pad-2', x: 1365, y: 582, w: 72, h: 18, power: 910 },
  ],
  hazards: [
    { id: 'l5-acid-1', x: 920, y: 810, w: 160, h: 30, hazardKind: 'acid', damage: 1 },
    { id: 'l5-acid-2', x: 1460, y: 810, w: 160, h: 30, hazardKind: 'acid', damage: 1 },
    { id: 'l5-acid-3', x: 1920, y: 810, w: 200, h: 30, hazardKind: 'acid', damage: 1 },
  ],
  wheels: [
    { id: 'l5-wheel-1', x: 575, y: 635, r: 26, speed: 1.5, damage: 1 },
    { id: 'l5-wheel-2', x: 1000, y: 760, r: 26, speed: -1.6, damage: 1 },
    { id: 'l5-wheel-3', x: 1540, y: 740, r: 28, speed: 1.6, damage: 1 },
    { id: 'l5-wheel-4', x: 2020, y: 745, r: 28, speed: -1.7, damage: 1 },
  ],
  barriers: [
    { id: 'l5-bar-red', x: 665, y: 595, w: 18, h: 85, surface: 'brass', togglePeriod: 3.0, initialOffset: 0 },
    { id: 'l5-bar-amber', x: 1130, y: 515, w: 18, h: 85, surface: 'brass', togglePeriod: 3.0, initialOffset: 1.1 },
    { id: 'l5-bar-cyan', x: 2230, y: 405, w: 18, h: 85, surface: 'brass', togglePeriod: 3.0, initialOffset: 2.0 },
  ],
  checkpoints: [],
  collectibles: [
    { id: 'l5-s1', x: 400, y: 595 },
    { id: 'l5-s2', x: 780, y: 530 },
    { id: 'l5-s3', x: 1003, y: 525 },
    { id: 'l5-s4', x: 1270, y: 450 },
    { id: 'l5-s5', x: 1540, y: 465 },
    { id: 'l5-s6', x: 1770, y: 390 },
    { id: 'l5-s7', x: 2060, y: 445 },
  ],
  exit: { x: 2430, y: 400, w: 66, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 260, y: 100, w: 110, h: 640 },
    { kind: 'clepsydraColumn', x: 1270, y: 80, w: 114, h: 520 },
    { kind: 'clepsydraColumn', x: 2340, y: 70, w: 126, h: 420 },
    { kind: 'gear', x: 560, y: 190, w: 180, speed: 0.16 },
    { kind: 'gear', x: 725, y: 140, w: 120, speed: -0.24 },
    { kind: 'gear', x: 1540, y: 160, w: 175, speed: 0.16 },
    { kind: 'gear', x: 2040, y: 150, w: 185, speed: -0.18 },
    { kind: 'pipe', x: 690, y: 0, w: 28, h: 680 },
    { kind: 'pipe', x: 1365, y: 0, w: 28, h: 600 },
    { kind: 'pipe', x: 2140, y: 0, w: 30, h: 490 },
    { kind: 'rootCurtain', x: 160, y: 0, w: 260, h: 220 },
    { kind: 'rootCurtain', x: 860, y: 0, w: 260, h: 200 },
    { kind: 'rootCurtain', x: 1640, y: 0, w: 280, h: 210 },
    { kind: 'rootCurtain', x: 2260, y: 0, w: 280, h: 185 },
    { kind: 'hyphaeWeb', x: 180, y: 240, w: 300, h: 190 },
    { kind: 'hyphaeWeb', x: 820, y: 210, w: 320, h: 190 },
    { kind: 'hyphaeWeb', x: 1460, y: 185, w: 320, h: 180 },
    { kind: 'hyphaeWeb', x: 2180, y: 160, w: 320, h: 170 },
    { kind: 'arch', x: 2310, y: 150, w: 290, h: 340 },
    { kind: 'mushroomCluster', x: 80, y: 740, scale: 1.15 },
    { kind: 'mushroomCluster', x: 430, y: 740, scale: 0.9 },
    { kind: 'mushroomCluster', x: 1180, y: 600, scale: 1.0 },
    { kind: 'mushroomCluster', x: 2190, y: 490, scale: 1.15 },
    { kind: 'mushroomCluster', x: 2560, y: 490, scale: 1.0 },
    { kind: 'hangingLantern', x: 460, y: 100, h: 170 },
    { kind: 'hangingLantern', x: 1210, y: 80, h: 150 },
    { kind: 'hangingLantern', x: 1920, y: 90, h: 160 },
    { kind: 'hangingLantern', x: 2463, y: 80, h: 145 },
  ],
  hints: [
    { x: 1270, y: 430, text: 'ISOTOPE CORE' },
    { x: 2463, y: 370, text: 'FINAL EXIT' },
  ],
};
