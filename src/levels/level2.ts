import type { LevelDefinition } from '../systems/level';

/**
 * Level 2 — Brass Cistern
 * Showcases wall-jumping inside a vertical cistern shaft, dual moving lifts,
 * a mid-tower checkpoint, surface variety (wet moss, glass condensation), and hazards.
 */
export const level2: LevelDefinition = {
  id: 'brass-cistern',
  name: 'Brass Cistern',
  subtitle: 'Chamber II · Ascend the flooded clockwork',
  bounds: { x: 0, y: 0, w: 1960, h: 1180 },
  targetTime: 48,
  spawnPoints: [
    { x: 110, y: 1040 },
    { x: 155, y: 1040 },
  ],
  theme: {
    skyTop: '#070e18',
    skyBottom: '#102430',
    glowPrimary: '#67e8f9',
    glowSecondary: '#f5b971',
  },
  solids: [
    // Lower starting floor
    { id: 'l2-floor-start', x: 0, y: 1040, w: 720, h: 140, surface: 'stone' },
    // Lower ledge after bounce pad
    { id: 'l2-ledge-east', x: 690, y: 890, w: 280, h: 290, surface: 'moss' },
    // Chimney base floor
    { id: 'l2-chimney-base', x: 970, y: 1070, w: 300, h: 110, surface: 'stone' },
    // Wall-jump chimney: left & right walls (gap = 172px!)
    { id: 'l2-chimney-left', x: 960, y: 540, w: 48, h: 350, surface: 'stone' },
    { id: 'l2-chimney-right', x: 1180, y: 490, w: 48, h: 590, surface: 'brass' },
    // Mid-sanctuary balcony at top of chimney (open sky above!)
    { id: 'l2-mid-balcony', x: 640, y: 540, w: 320, h: 38, surface: 'moss' },
    // West upper platform after elevator
    { id: 'l2-west-upper', x: 80, y: 360, w: 320, h: 38, surface: 'ice' },
    // Raised thorn trough right before final sanctuary deck
    { id: 'l2-east-trough', x: 1228, y: 460, w: 152, h: 30, surface: 'stone' },
    // Final sanctuary
    { id: 'l2-exit-deck', x: 1380, y: 320, w: 460, h: 48, surface: 'brass' },
    // Side walls
    { id: 'l2-wall-l', x: -32, y: 0, w: 48, h: 1180, surface: 'stone' },
    { id: 'l2-wall-r', x: 1944, y: 0, w: 48, h: 1180, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l2-low-shelf', x: 340, y: 950, w: 140, h: 18, surface: 'moss' },
    // Mid-tower resting beams over crossing
    { id: 'l2-beam-1', x: 520, y: 356, w: 130, h: 18, surface: 'brass' },
    { id: 'l2-beam-2', x: 1110, y: 350, w: 140, h: 18, surface: 'brass' },
    // Step down back to lower mid balcony for exploration
    { id: 'l2-step-back', x: 1030, y: 690, w: 90, h: 16, surface: 'brass' },
  ],
  movingPlatforms: [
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
      speed: 0.48,
      pauseDuration: 0.55,
    },
    {
      id: 'l2-shuttle',
      x: 710,
      y: 356,
      w: 120,
      h: 20,
      surface: 'brass',
      oneWay: false,
      deltaX: 230,
      deltaY: -20,
      speed: 0.44,
      pauseDuration: 0.45,
    },
  ],
  bouncePads: [
    { id: 'l2-pad-1', x: 575, y: 1022, w: 72, h: 18, power: 845 },
    { id: 'l2-pad-2', x: 1058, y: 1052, w: 72, h: 18, power: 840 },
  ],
  hazards: [
    { id: 'l2-thorns-low', x: 260, y: 1014, w: 80, h: 26, hazardKind: 'thorns', damage: 1 },
    { id: 'l2-thorns-east', x: 1230, y: 436, w: 146, h: 24, hazardKind: 'thorns', damage: 1 },
  ],
  checkpoints: [
    { id: 'l2-cp', x: 810, y: 540, label: 'Cistern Bridge' },
  ],
  collectibles: [
    { id: 'l2-s1', x: 410, y: 906 },
    { id: 'l2-s2', x: 775, y: 830 },
    { id: 'l2-s3', x: 1094, y: 810 },
    { id: 'l2-s4', x: 1094, y: 635 },
    { id: 'l2-s5', x: 240, y: 312 },
    { id: 'l2-s6', x: 870, y: 290 },
    { id: 'l2-s7', x: 1470, y: 270 },
  ],
  exit: { x: 1680, y: 230, w: 62, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 190, y: 180, w: 105, h: 860 },
    { kind: 'clepsydraColumn', x: 1040, y: 120, w: 108, h: 950 },
    { kind: 'arch', x: 1470, y: 80, w: 290, h: 240 },
    { kind: 'pillar', x: 700, y: 120, w: 60, h: 770 },
    { kind: 'mushroomCluster', x: 64, y: 1040, scale: 1.0 },
    { kind: 'mushroomCluster', x: 730, y: 540, scale: 0.9 },
    { kind: 'mushroomCluster', x: 1430, y: 320, scale: 1.0 },
    { kind: 'hangingLantern', x: 420, y: 100, h: 170 },
    { kind: 'hangingLantern', x: 860, y: 90, h: 160 },
    { kind: 'hangingLantern', x: 1610, y: 70, h: 140 },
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
    { x: 1711, y: 204, text: 'SANCTUARY VESSEL' },
  ],
};
