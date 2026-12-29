import type { LevelDefinition } from '../systems/level';

/**
 * Level 4 — Decay Corridor (Hard)
 * Features:
 * - Six yellow shards
 * - Unstable fast-cycling moving brass platforms
 * - Multiple rotating bronze mechanical wheels
 * - Spore hazards (thorns & acid pools)
 * - Red, amber, and cyan timed functional barriers
 * - Water vessel & colour-changing exit gate
 */
export const level4: LevelDefinition = {
  id: 'decay-corridor',
  name: 'Decay Corridor',
  subtitle: 'Chamber IV · Hard · Gather 6 yellow shards',
  difficulty: 'Hard',
  bounds: { x: 0, y: 0, w: 2720, h: 920 },
  targetTime: 56,
  spawnPoints: [
    { x: 105, y: 700 },
    { x: 150, y: 700 },
  ],
  theme: {
    skyTop: '#0b0612',
    skyBottom: '#1c182e',
    glowPrimary: '#fb7185',
    glowSecondary: '#f5b971',
  },
  waterVessel: { x: 225, y: 622, w: 66, h: 78 },
  solids: [
    { id: 'l4-start', x: 0, y: 700, w: 420, h: 220, surface: 'brass' },
    { id: 'l4-ice-1', x: 560, y: 650, w: 260, h: 270, surface: 'ice' },
    { id: 'l4-mid', x: 1100, y: 610, w: 340, h: 310, surface: 'brass' },
    { id: 'l4-ice-2', x: 1700, y: 560, w: 280, h: 360, surface: 'ice' },
    { id: 'l4-end', x: 2180, y: 520, w: 540, h: 400, surface: 'brass' },
    { id: 'l4-pit-floor', x: 420, y: 830, w: 1760, h: 90, surface: 'stone' },
    { id: 'l4-wall-l', x: -32, y: 0, w: 48, h: 920, surface: 'stone' },
  ],
  oneWayPlatforms: [
    { id: 'l4-beam-1', x: 410, y: 590, w: 115, h: 16, surface: 'brass' },
    { id: 'l4-beam-2', x: 910, y: 530, w: 120, h: 16, surface: 'moss' },
    { id: 'l4-beam-3', x: 1490, y: 455, w: 130, h: 16, surface: 'brass' },
    { id: 'l4-beam-4', x: 2010, y: 465, w: 115, h: 16, surface: 'moss' },
  ],
  movingPlatforms: [
    // Unstable rapid shuttle 1
    {
      id: 'l4-lift-1',
      x: 860,
      y: 660,
      w: 110,
      h: 18,
      surface: 'brass',
      oneWay: true,
      deltaX: 115,
      deltaY: -65,
      speed: 0.62,
      pauseDuration: 0.25,
    },
    // Unstable rapid shuttle 2
    {
      id: 'l4-lift-2',
      x: 1480,
      y: 620,
      w: 110,
      h: 18,
      surface: 'brass',
      oneWay: true,
      deltaX: 95,
      deltaY: -80,
      speed: 0.66,
      initialProgress: 0.5,
      pauseDuration: 0.22,
    },
  ],
  bouncePads: [
    { id: 'l4-pad-1', x: 1340, y: 592, w: 72, h: 18, power: 845 },
    { id: 'l4-pad-2', x: 1880, y: 542, w: 72, h: 18, power: 830 },
  ],
  hazards: [
    { id: 'l4-thorns-1', x: 424, y: 804, w: 132, h: 26, hazardKind: 'thorns', damage: 1 },
    { id: 'l4-acid-1', x: 820, y: 798, w: 280, h: 32, hazardKind: 'acid', damage: 1 },
    { id: 'l4-acid-2', x: 1440, y: 798, w: 260, h: 32, hazardKind: 'acid', damage: 1 },
    { id: 'l4-thorns-2', x: 1984, y: 804, w: 192, h: 26, hazardKind: 'thorns', damage: 1 },
  ],
  wheels: [
    { id: 'l4-wheel-1', x: 690, y: 545, r: 28, speed: 2.1, damage: 1 },
    { id: 'l4-wheel-2', x: 1215, y: 515, r: 30, speed: -2.2, damage: 1 },
    { id: 'l4-wheel-3', x: 1825, y: 455, r: 28, speed: 2.3, damage: 1 },
  ],
  // Red, Amber, and Cyan timed functional barriers
  barriers: [
    { id: 'l4-bar-red', x: 610, y: 560, w: 18, h: 90, surface: 'brass', color: '#fb7185', togglePeriod: 2.4, initialOffset: 0 },
    { id: 'l4-bar-amber', x: 1170, y: 520, w: 18, h: 90, surface: 'brass', color: '#fbbf24', togglePeriod: 2.8, initialOffset: 0.9 },
    { id: 'l4-bar-cyan', x: 1760, y: 470, w: 18, h: 90, surface: 'brass', color: '#38bdf8', togglePeriod: 2.5, initialOffset: 1.5 },
  ],
  checkpoints: [
    { id: 'l4-cp-mid', x: 1290, y: 610, label: 'Corridor Shrine' },
  ],
  collectibles: [
    { id: 'l4-s1', x: 468, y: 540 },
    { id: 'l4-s2', x: 750, y: 595 },
    { id: 'l4-s3', x: 970, y: 480 },
    { id: 'l4-s4', x: 1555, y: 405 },
    { id: 'l4-s5', x: 1825, y: 505 },
    { id: 'l4-s6', x: 2068, y: 415 },
  ],
  exit: { x: 2440, y: 430, w: 64, h: 90 },
  decorations: [
    { kind: 'gear', x: 300, y: 200, w: 160, speed: 0.22 },
    { kind: 'gear', x: 455, y: 140, w: 110, speed: -0.3 },
    { kind: 'gear', x: 1020, y: 180, w: 170, speed: 0.18 },
    { kind: 'gear', x: 1580, y: 160, w: 150, speed: -0.24 },
    { kind: 'gear', x: 2220, y: 190, w: 165, speed: 0.2 },
    { kind: 'pipe', x: 580, y: 0, w: 28, h: 650 },
    { kind: 'pipe', x: 1140, y: 0, w: 28, h: 610 },
    { kind: 'pipe', x: 1720, y: 0, w: 28, h: 560 },
    { kind: 'clepsydraColumn', x: 740, y: 80, w: 104, h: 570 },
    { kind: 'clepsydraColumn', x: 1920, y: 70, w: 104, h: 490 },
    { kind: 'rootCurtain', x: 160, y: 0, w: 220, h: 200 },
    { kind: 'rootCurtain', x: 1280, y: 0, w: 240, h: 210 },
    { kind: 'rootCurtain', x: 2240, y: 0, w: 260, h: 190 },
    { kind: 'hyphaeWeb', x: 640, y: 210, w: 280, h: 170 },
    { kind: 'hyphaeWeb', x: 1360, y: 190, w: 300, h: 190 },
    { kind: 'hyphaeWeb', x: 1980, y: 160, w: 260, h: 160 },
    { kind: 'mushroomCluster', x: 70, y: 700, scale: 1.0 },
    { kind: 'mushroomCluster', x: 1240, y: 610, scale: 0.9 },
    { kind: 'mushroomCluster', x: 2240, y: 520, scale: 1.1 },
    { kind: 'hangingLantern', x: 460, y: 90, h: 160 },
    { kind: 'hangingLantern', x: 1260, y: 90, h: 155 },
    { kind: 'hangingLantern', x: 2080, y: 85, h: 150 },
  ],
  hints: [
    { x: 619, y: 540, text: 'RED GATE' },
    { x: 1179, y: 500, text: 'AMBER GATE' },
    { x: 1769, y: 450, text: 'CYAN GATE' },
    { x: 2472, y: 400, text: 'EXIT GATE' },
  ],
};
