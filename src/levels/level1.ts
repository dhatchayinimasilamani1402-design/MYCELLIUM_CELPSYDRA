import type { LevelDefinition } from '../systems/level';

/**
 * Level 1 — Spore Basin
 * Introduces movement, variable jump, one-way mycelium shelves, bounce caps,
 * thorn hazards, checkpoints, a brass ferry platform, and the clepsydra basin exit.
 */
export const level1: LevelDefinition = {
  id: 'spore-basin',
  name: 'Spore Basin',
  subtitle: 'Chamber I · Awaken the first vessel',
  bounds: { x: 0, y: 0, w: 2400, h: 820 },
  targetTime: 35,
  spawnPoints: [
    { x: 118, y: 660 },
    { x: 162, y: 660 },
  ],
  theme: {
    skyTop: '#061119',
    skyBottom: '#0b2229',
    glowPrimary: '#5eead4',
    glowSecondary: '#f5b971',
  },
  solids: [
    // Opening cavern floor
    { id: 'floor-start', x: 0, y: 660, w: 640, h: 160, surface: 'moss' },
    // Left wall border stone pillar
    { id: 'wall-left', x: -32, y: 0, w: 48, h: 820, surface: 'stone' },
    // Stepping island across first thorn gap
    { id: 'island-1', x: 745, y: 636, w: 112, h: 184, surface: 'stone' },
    // Pit base beneath thorns
    { id: 'pit-1-floor', x: 640, y: 748, w: 320, h: 72, surface: 'stone' },
    // Central sanctuary terrace
    { id: 'terrace-mid', x: 960, y: 620, w: 440, h: 200, surface: 'moss' },
    // Acid cistern base under brass ferry
    { id: 'pit-2-floor', x: 1400, y: 748, w: 580, h: 72, surface: 'stone' },
    // Exit sanctuary ledge
    { id: 'floor-end', x: 1980, y: 590, w: 420, h: 230, surface: 'brass' },
  ],
  oneWayPlatforms: [
    // Vertical shelf tutorial above start
    { id: 'shelf-1', x: 290, y: 572, w: 150, h: 20, surface: 'moss' },
    { id: 'shelf-2', x: 465, y: 486, w: 150, h: 20, surface: 'moss' },
    // Upper canopy reachable from bounce pad
    { id: 'canopy-1', x: 1350, y: 446, w: 180, h: 20, surface: 'moss' },
    { id: 'canopy-2', x: 1600, y: 416, w: 160, h: 20, surface: 'brass' },
    // Stepping ledge off canopy toward exit
    { id: 'canopy-drop', x: 1820, y: 488, w: 120, h: 20, surface: 'moss' },
  ],
  movingPlatforms: [
    {
      id: 'ferry-1',
      x: 1425,
      y: 596,
      w: 122,
      h: 22,
      surface: 'brass',
      oneWay: false,
      deltaX: 295,
      deltaY: 0,
      speed: 0.42,
      pauseDuration: 0.5,
    },
  ],
  bouncePads: [
    { id: 'cap-1', x: 1255, y: 602, w: 72, h: 18, power: 830 },
  ],
  hazards: [
    { id: 'thorns-1', x: 644, y: 722, w: 98, h: 26, hazardKind: 'thorns', damage: 1 },
    { id: 'thorns-2', x: 860, y: 722, w: 98, h: 26, hazardKind: 'thorns', damage: 1 },
    { id: 'acid-1', x: 1400, y: 720, w: 580, h: 28, hazardKind: 'acid', damage: 1 },
  ],
  checkpoints: [
    { id: 'cp-mid', x: 1055, y: 620, label: 'Mid Basin' },
  ],
  collectibles: [
    { id: 'spore-1', x: 365, y: 530 },
    { id: 'spore-2', x: 540, y: 444 },
    { id: 'spore-3', x: 801, y: 572 },
    { id: 'spore-4', x: 1440, y: 400 },
    { id: 'spore-5', x: 1680, y: 372 },
    { id: 'spore-6', x: 2055, y: 536 },
  ],
  exit: { x: 2215, y: 500, w: 62, h: 90 },
  decorations: [
    { kind: 'clepsydraColumn', x: 215, y: 120, w: 96, h: 540 },
    { kind: 'arch', x: 460, y: 210, w: 260, h: 450 },
    { kind: 'pillar', x: 1010, y: 80, w: 68, h: 540 },
    { kind: 'clepsydraColumn', x: 1680, y: 70, w: 120, h: 650 },
    { kind: 'arch', x: 2080, y: 180, w: 240, h: 410 },
    { kind: 'mushroomCluster', x: 64, y: 660, scale: 1.0 },
    { kind: 'mushroomCluster', x: 560, y: 660, scale: 0.8 },
    { kind: 'mushroomCluster', x: 1140, y: 620, scale: 1.1 },
    { kind: 'mushroomCluster', x: 2020, y: 590, scale: 0.9 },
    { kind: 'hangingLantern', x: 360, y: 190, h: 140 },
    { kind: 'hangingLantern', x: 800, y: 150, h: 190 },
    { kind: 'hangingLantern', x: 1290, y: 120, h: 170 },
    { kind: 'hangingLantern', x: 1890, y: 130, h: 150 },
    { kind: 'hangingLantern', x: 2245, y: 160, h: 180 },
    { kind: 'vein', x: 110, y: 660, w: 180, h: 80 },
    { kind: 'vein', x: 1020, y: 620, w: 220, h: 90 },
    { kind: 'rootCurtain', x: 120, y: 0, w: 220, h: 190 },
    { kind: 'rootCurtain', x: 880, y: 0, w: 240, h: 200 },
    { kind: 'rootCurtain', x: 1520, y: 0, w: 240, h: 180 },
    { kind: 'hyphaeWeb', x: 260, y: 210, w: 260, h: 160 },
    { kind: 'hyphaeWeb', x: 1120, y: 200, w: 280, h: 170 },
    { kind: 'hyphaeWeb', x: 1860, y: 190, w: 250, h: 160 },
    { kind: 'gear', x: 640, y: 190, w: 140, speed: 0.16 },
    { kind: 'gear', x: 1460, y: 160, w: 130, speed: -0.2 },
    { kind: 'pipe', x: 980, y: 0, w: 24, h: 620 },
  ],
  hints: [
    { x: 150, y: 565, text: 'A / D  MOVE' },
    { x: 365, y: 620, text: 'SPACE  JUMP  ·  S  DROP' },
    { x: 1290, y: 552, text: 'BOUNCE' },
    { x: 2246, y: 472, text: 'EXIT VESSEL' },
  ],
};
