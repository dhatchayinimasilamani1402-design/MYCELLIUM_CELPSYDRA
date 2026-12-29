import type { LevelDefinition } from '../systems/level';

/**
 * Level 5 — Isotope Core (Hard / Finale)
 * Features:
 * - Seven yellow shards
 * - Four advanced rotating bronze wheels
 * - Two independent moving brass platforms
 * - Complex timed red, amber, and cyan gate arrangement
 * - Water vessel, grand colour-changing exit gate, and rich mechanical/fungal decor
 */
export const level5: LevelDefinition = {
  id: 'isotope-core',
  name: 'Isotope Core',
  subtitle: 'Chamber V · Hard · Gather 7 yellow shards',
  difficulty: 'Hard',
  bounds: { x: 0, y: 0, w: 2740, h: 1020 },
  targetTime: 64,
  spawnPoints: [
    { x: 110, y: 840 },
    { x: 155, y: 840 },
  ],
  theme: {
    skyTop: '#020612',
    skyBottom: '#0a1f36',
    glowPrimary: '#38bdf8',
    glowSecondary: '#facc15',
  },
  waterVessel: { x: 230, y: 762, w: 66, h: 78 },
  solids: [
    { id: 'l5-start', x: 0, y: 840, w: 540, h: 180, surface: 'moss' },
    { id: 'l5-pit-base', x: 540, y: 930, w: 1580, h: 90, surface: 'stone' },
    { id: 'l5-mid-1', x: 660, y: 780, w: 240, h: 240, surface: 'brass' },
    { id: 'l5-chimney-l', x: 1080, y: 460, w: 48, h: 320, surface: 'stone' },
    { id: 'l5-chimney-r', x: 1300, y: 430, w: 48, h: 500, surface: 'brass' },
    { id: 'l5-upper-bridge', x: 1348, y: 500, w: 360, h: 40, surface: 'moss' },
    { id: 'l5-sanctum', x: 2120, y: 460, w: 620, h: 560, surface: 'brass' },
    { id: 'l5-wall-l', x: -32, y: 0, w: 48, h: 1020, surface: 'stone' },
    { id: 'l5-wall-r', x: 2724, y: 0, w: 48, h: 1020, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l5-s1', x: 340, y: 745, w: 130, h: 18, surface: 'moss' },
    { id: 'l5-s2', x: 920, y: 700, w: 120, h: 18, surface: 'brass' },
    { id: 'l5-s3', x: 1140, y: 630, w: 140, h: 18, surface: 'moss' },
    { id: 'l5-s4', x: 1740, y: 440, w: 125, h: 18, surface: 'brass' },
    { id: 'l5-s5', x: 1940, y: 480, w: 125, h: 18, surface: 'moss' },
  ],
  movingPlatforms: [
    {
      id: 'l5-elevator-1',
      x: 1730,
      y: 540,
      w: 122,
      h: 22,
      surface: 'brass',
      oneWay: true,
      deltaX: 165,
      deltaY: -65,
      speed: 0.48,
      pauseDuration: 0.4,
    },
    {
      id: 'l5-elevator-2',
      x: 540,
      y: 640,
      w: 106,
      h: 20,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -155,
      speed: 0.5,
      initialProgress: 0.4,
      pauseDuration: 0.45,
    },
  ],
  bouncePads: [
    { id: 'l5-pad-1', x: 744, y: 762, w: 72, h: 18, power: 840 },
    { id: 'l5-pad-2', x: 1580, y: 482, w: 72, h: 18, power: 845 },
  ],
  hazards: [
    { id: 'l5-acid-1', x: 540, y: 898, w: 120, h: 32, hazardKind: 'acid', damage: 1 },
    { id: 'l5-acid-2', x: 900, y: 898, w: 400, h: 32, hazardKind: 'acid', damage: 1 },
    { id: 'l5-acid-3', x: 1348, y: 898, w: 772, h: 32, hazardKind: 'acid', damage: 1 },
  ],
  wheels: [
    { id: 'l5-wheel-1', x: 845, y: 690, r: 28, speed: 2.0, damage: 1 },
    { id: 'l5-wheel-2', x: 1210, y: 740, r: 30, speed: -2.2, damage: 1 },
    { id: 'l5-wheel-3', x: 1620, y: 380, r: 28, speed: 2.1, damage: 1 },
    { id: 'l5-wheel-4', x: 1995, y: 380, r: 30, speed: -2.3, damage: 1 },
  ],
  barriers: [
    { id: 'l5-bar-red', x: 700, y: 690, w: 18, h: 90, surface: 'brass', color: '#fb7185', togglePeriod: 2.4, initialOffset: 0 },
    { id: 'l5-bar-amber', x: 1410, y: 410, w: 18, h: 90, surface: 'brass', color: '#fbbf24', togglePeriod: 2.6, initialOffset: 0.9 },
    { id: 'l5-bar-cyan', x: 2260, y: 370, w: 18, h: 90, surface: 'brass', color: '#38bdf8', togglePeriod: 2.5, initialOffset: 1.4 },
  ],
  checkpoints: [
    { id: 'l5-cp', x: 1490, y: 500, label: 'Core Gate' },
  ],
  collectibles: [
    { id: 'l5-s1', x: 405, y: 700 },
    { id: 'l5-s2', x: 593, y: 465 },
    { id: 'l5-s3', x: 780, y: 615 },
    { id: 'l5-s4', x: 1210, y: 585 },
    { id: 'l5-s5', x: 1615, y: 310 },
    { id: 'l5-s6', x: 1802, y: 390 },
    { id: 'l5-s7', x: 2002, y: 430 },
  ],
  exit: { x: 2480, y: 370, w: 66, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 260, y: 120, w: 112, h: 720 },
    { kind: 'clepsydraColumn', x: 1210, y: 90, w: 116, h: 800 },
    { kind: 'clepsydraColumn', x: 2380, y: 70, w: 128, h: 390 },
    { kind: 'gear', x: 560, y: 200, w: 185, speed: 0.18 },
    { kind: 'gear', x: 725, y: 150, w: 120, speed: -0.26 },
    { kind: 'gear', x: 1540, y: 170, w: 180, speed: 0.17 },
    { kind: 'gear', x: 2060, y: 160, w: 190, speed: -0.2 },
    { kind: 'pipe', x: 690, y: 0, w: 28, h: 780 },
    { kind: 'pipe', x: 1365, y: 0, w: 28, h: 500 },
    { kind: 'pipe', x: 2140, y: 0, w: 30, h: 460 },
    { kind: 'rootCurtain', x: 160, y: 0, w: 260, h: 240 },
    { kind: 'rootCurtain', x: 860, y: 0, w: 260, h: 210 },
    { kind: 'rootCurtain', x: 1640, y: 0, w: 280, h: 220 },
    { kind: 'rootCurtain', x: 2280, y: 0, w: 280, h: 190 },
    { kind: 'hyphaeWeb', x: 180, y: 280, w: 300, h: 200 },
    { kind: 'hyphaeWeb', x: 820, y: 230, w: 320, h: 200 },
    { kind: 'hyphaeWeb', x: 1460, y: 200, w: 320, h: 190 },
    { kind: 'hyphaeWeb', x: 2180, y: 170, w: 320, h: 180 },
    { kind: 'arch', x: 2360, y: 140, w: 290, h: 320 },
    { kind: 'mushroomCluster', x: 80, y: 840, scale: 1.15 },
    { kind: 'mushroomCluster', x: 460, y: 840, scale: 0.9 },
    { kind: 'mushroomCluster', x: 1400, y: 500, scale: 1.0 },
    { kind: 'mushroomCluster', x: 2190, y: 460, scale: 1.15 },
    { kind: 'mushroomCluster', x: 2610, y: 460, scale: 1.0 },
    { kind: 'hangingLantern', x: 460, y: 120, h: 180 },
    { kind: 'hangingLantern', x: 1210, y: 90, h: 160 },
    { kind: 'hangingLantern', x: 1920, y: 100, h: 170 },
    { kind: 'hangingLantern', x: 2513, y: 85, h: 150 },
  ],
  hints: [
    { x: 1210, y: 540, text: 'ASCEND THE CORE' },
    { x: 2513, y: 340, text: 'ISOTOPE EXIT' },
  ],
};
