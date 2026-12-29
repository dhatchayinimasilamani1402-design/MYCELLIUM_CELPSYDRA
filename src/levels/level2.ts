import type { LevelDefinition } from '../systems/level';

/**
 * Level 2 — Amber Clockwork Chamber (Medium)
 * Features:
 * - Five yellow shards
 * - Horizontal and vertical moving brass platforms
 * - Multiple rotating bronze wheels
 * - Colour barriers framing the clockwork routes
 * - Wall-jump chimney & multi-tier platforming
 */
export const level2: LevelDefinition = {
  id: 'amber-clockwork-chamber',
  name: 'Amber Clockwork Chamber',
  subtitle: 'Chamber II · Medium · Gather 5 yellow shards',
  difficulty: 'Medium',
  bounds: { x: 0, y: 0, w: 2040, h: 1180 },
  targetTime: 48,
  spawnPoints: [
    { x: 110, y: 1040 },
    { x: 155, y: 1040 },
  ],
  theme: {
    skyTop: '#070e18',
    skyBottom: '#142334',
    glowPrimary: '#f5b971',
    glowSecondary: '#38bdf8',
  },
  waterVessel: { x: 225, y: 962, w: 66, h: 78 },
  solids: [
    { id: 'l2-floor-start', x: 0, y: 1040, w: 720, h: 140, surface: 'stone' },
    { id: 'l2-ledge-east', x: 690, y: 920, w: 280, h: 260, surface: 'moss' },
    { id: 'l2-chimney-base', x: 970, y: 1070, w: 300, h: 110, surface: 'stone' },
    { id: 'l2-chimney-left', x: 960, y: 540, w: 48, h: 350, surface: 'stone' },
    { id: 'l2-chimney-right', x: 1180, y: 490, w: 48, h: 590, surface: 'brass' },
    { id: 'l2-mid-balcony', x: 640, y: 540, w: 320, h: 38, surface: 'moss' },
    { id: 'l2-west-upper', x: 80, y: 360, w: 320, h: 38, surface: 'ice' },
    { id: 'l2-east-trough', x: 1228, y: 460, w: 152, h: 30, surface: 'stone' },
    { id: 'l2-exit-deck', x: 1380, y: 320, w: 600, h: 48, surface: 'brass' },
    { id: 'l2-wall-l', x: -32, y: 0, w: 48, h: 1180, surface: 'stone' },
    { id: 'l2-wall-r', x: 2024, y: 0, w: 48, h: 1180, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l2-low-shelf', x: 340, y: 950, w: 140, h: 18, surface: 'moss' },
    { id: 'l2-beam-1', x: 520, y: 356, w: 130, h: 18, surface: 'brass' },
    { id: 'l2-beam-2', x: 1110, y: 350, w: 140, h: 18, surface: 'brass' },
    { id: 'l2-step-back', x: 1030, y: 690, w: 90, h: 16, surface: 'brass' },
  ],
  movingPlatforms: [
    // Vertical elevator lift (independent phase & speed)
    {
      id: 'l2-lift',
      x: 470,
      y: 540,
      w: 116,
      h: 22,
      surface: 'brass',
      oneWay: true,
      deltaX: 0,
      deltaY: -180,
      speed: 0.54,
      initialProgress: 0.3,
      pauseDuration: 0.45,
    },
    // Horizontal shuttle platform (independent rhythm)
    {
      id: 'l2-shuttle',
      x: 710,
      y: 356,
      w: 120,
      h: 20,
      surface: 'brass',
      oneWay: false,
      deltaX: 250,
      deltaY: 0,
      speed: 0.42,
      initialProgress: 0.65,
      pauseDuration: 0.65,
    },
  ],
  bouncePads: [
    { id: 'l2-pad-1', x: 575, y: 1022, w: 72, h: 18, power: 845 },
    { id: 'l2-pad-2', x: 1058, y: 1052, w: 72, h: 18, power: 840 },
  ],
  hazards: [
    { id: 'l2-thorns-low', x: 310, y: 1014, w: 80, h: 26, hazardKind: 'thorns', damage: 1 },
    { id: 'l2-thorns-east', x: 1230, y: 436, w: 146, h: 24, hazardKind: 'thorns', damage: 1 },
  ],
  wheels: [
    { id: 'l2-wheel-1', x: 465, y: 895, r: 28, speed: 1.8, damage: 1 },
    { id: 'l2-wheel-2', x: 855, y: 820, r: 26, speed: -1.7, damage: 1 },
    { id: 'l2-wheel-3', x: 1030, y: 310, r: 28, speed: 2.0, damage: 1 },
  ],
  barriers: [
    { id: 'l2-barrier-1', x: 80, y: 270, w: 18, h: 90, surface: 'brass', togglePeriod: 3.0, initialOffset: 0 },
    { id: 'l2-barrier-2', x: 1520, y: 242, w: 18, h: 78, surface: 'brass', togglePeriod: 2.6, initialOffset: 1.2 },
  ],
  checkpoints: [
    { id: 'l2-cp', x: 810, y: 540, label: 'Clockwork Bridge' },
  ],
  collectibles: [
    { id: 'l2-s1', x: 410, y: 906 },
    { id: 'l2-s2', x: 775, y: 860 },
    { id: 'l2-s3', x: 1094, y: 635 },
    { id: 'l2-s4', x: 240, y: 312 },
    { id: 'l2-s5', x: 870, y: 290 },
  ],
  exit: { x: 1740, y: 230, w: 64, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 190, y: 180, w: 105, h: 860 },
    { kind: 'clepsydraColumn', x: 1040, y: 120, w: 108, h: 950 },
    { kind: 'arch', x: 1540, y: 80, w: 300, h: 240 },
    { kind: 'pillar', x: 700, y: 120, w: 60, h: 770 },
    { kind: 'mushroomCluster', x: 64, y: 1040, scale: 1.0 },
    { kind: 'mushroomCluster', x: 730, y: 540, scale: 0.9 },
    { kind: 'mushroomCluster', x: 1430, y: 320, scale: 1.0 },
    { kind: 'hangingLantern', x: 420, y: 100, h: 170 },
    { kind: 'hangingLantern', x: 860, y: 90, h: 160 },
    { kind: 'hangingLantern', x: 1660, y: 70, h: 140 },
    { kind: 'rootCurtain', x: 120, y: 0, w: 240, h: 200 },
    { kind: 'rootCurtain', x: 760, y: 0, w: 260, h: 210 },
    { kind: 'rootCurtain', x: 1480, y: 0, w: 240, h: 180 },
    { kind: 'hyphaeWeb', x: 260, y: 480, w: 280, h: 180 },
    { kind: 'hyphaeWeb', x: 1280, y: 460, w: 280, h: 180 },
    { kind: 'gear', x: 520, y: 210, w: 150, speed: 0.17 },
    { kind: 'gear', x: 1360, y: 170, w: 140, speed: -0.2 },
    { kind: 'pipe', x: 1200, y: 0, w: 26, h: 490 },
  ],
  hints: [
    { x: 1094, y: 950, text: 'WALL JUMP' },
    { x: 240, y: 425, text: 'SLIPPERY GLASS' },
    { x: 1772, y: 204, text: 'EXIT GATE' },
  ],
};
