import { easeInOutSine, type Rect, type Vec2 } from '../core/math';
import type {
  BarrierCollider,
  BouncePadCollider,
  CollisionWorld,
  HazardCollider,
  MovingPlatformCollider,
  OneWayCollider,
  SolidCollider,
  WheelCollider,
} from './collision';
import type { SurfaceType } from './physics';

export interface SolidDef extends Rect {
  id?: string;
  surface?: SurfaceType;
}

export interface OneWayDef extends Rect {
  id?: string;
  surface?: SurfaceType;
}

export interface MovingPlatformDef extends Rect {
  id?: string;
  surface?: SurfaceType;
  oneWay?: boolean;
  deltaX: number;
  deltaY: number;
  speed: number;
  pauseDuration?: number;
  initialProgress?: number;
}

export interface BouncePadDef extends Rect {
  id?: string;
  power?: number;
}

export interface HazardDef extends Rect {
  id?: string;
  hazardKind: 'thorns' | 'acid';
  damage?: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
  label?: string;
}

export interface CollectibleDef {
  id: string;
  x: number;
  y: number;
  value?: number;
}

export interface DecorationDef {
  kind:
    | 'arch'
    | 'pillar'
    | 'mushroomCluster'
    | 'clepsydraColumn'
    | 'vein'
    | 'hangingLantern'
    | 'gear'
    | 'rootCurtain'
    | 'hyphaeWeb'
    | 'pipe';
  x: number;
  y: number;
  w?: number;
  h?: number;
  scale?: number;
  speed?: number;
  color?: string;
}

export interface WorldHintDef {
  x: number;
  y: number;
  text: string;
}

export interface WheelDef {
  id?: string;
  x: number;
  y: number;
  r: number;
  speed?: number;
  damage?: number;
}

export interface BarrierDef extends Rect {
  id?: string;
  surface?: SurfaceType;
  color?: string;
  togglePeriod?: number;
  initialOffset?: number;
}

export interface WaterVesselDef {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

export interface LevelDefinition {
  id: string;
  name: string;
  subtitle: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  bounds: Rect;
  targetTime: number;
  spawnPoints: Vec2[];
  solids: SolidDef[];
  oneWayPlatforms: OneWayDef[];
  movingPlatforms: MovingPlatformDef[];
  bouncePads: BouncePadDef[];
  hazards: HazardDef[];
  wheels?: WheelDef[];
  barriers?: BarrierDef[];
  waterVessel?: WaterVesselDef;
  checkpoints: CheckpointDef[];
  collectibles: CollectibleDef[];
  exit: Rect;
  decorations: DecorationDef[];
  hints: WorldHintDef[];
  theme: {
    skyTop: string;
    skyBottom: string;
    glowPrimary: string;
    glowSecondary: string;
  };
}

export interface CheckpointState {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  activated: boolean;
  label?: string;
}

export interface CollectibleState {
  id: string;
  x: number;
  y: number;
  r: number;
  value: number;
  collected: boolean;
  phase: number;
}

export interface LevelInstance {
  def: LevelDefinition;
  world: CollisionWorld;
  checkpoints: CheckpointState[];
  collectibles: CollectibleState[];
  exit: Rect;
  collectedCount: number;
  totalSpores: number;
  elapsedTime: number;
}

export function buildLevelInstance(def: LevelDefinition): LevelInstance {
  const solids: SolidCollider[] = def.solids.map((s, i) => ({
    id: s.id ?? `solid-${i}`,
    kind: 'solid',
    x: s.x,
    y: s.y,
    w: s.w,
    h: s.h,
    surface: s.surface ?? 'stone',
  }));

  const oneWayPlatforms: OneWayCollider[] = def.oneWayPlatforms.map((p, i) => ({
    id: p.id ?? `oneway-${i}`,
    kind: 'oneWay',
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    surface: p.surface ?? 'moss',
  }));

  const movingPlatforms: MovingPlatformCollider[] = def.movingPlatforms.map((m, i) => {
    const progress = m.initialProgress ?? 0;
    const eased = easeInOutSine(progress);
    const x = m.x + m.deltaX * eased;
    const y = m.y + m.deltaY * eased;
    return {
      id: m.id ?? `moving-${i}`,
      kind: 'moving',
      surface: m.surface ?? 'brass',
      oneWay: m.oneWay ?? false,
      x,
      y,
      w: m.w,
      h: m.h,
      originX: m.x,
      originY: m.y,
      deltaX: m.deltaX,
      deltaY: m.deltaY,
      prevX: x,
      prevY: y,
      speed: m.speed,
      phase: progress,
      pauseDuration: m.pauseDuration ?? 0.45,
      pauseTimer: 0,
      direction: 1,
      progress,
      vx: 0,
      vy: 0,
    };
  });

  const bouncePads: BouncePadCollider[] = def.bouncePads.map((b, i) => ({
    id: b.id ?? `bounce-${i}`,
    kind: 'bounce',
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
    power: b.power ?? 820,
    compressed: 0,
  }));

  const hazards: HazardCollider[] = def.hazards.map((h, i) => ({
    id: h.id ?? `hazard-${i}`,
    kind: 'hazard',
    x: h.x,
    y: h.y,
    w: h.w,
    h: h.h,
    hazardKind: h.hazardKind,
    damage: h.damage ?? 1,
  }));

  const wheels: WheelCollider[] = (def.wheels ?? []).map((w, i) => ({
    id: w.id ?? `wheel-${i}`,
    kind: 'wheel',
    x: w.x,
    y: w.y,
    r: w.r,
    speed: w.speed ?? 1.4,
    angle: i * 0.7,
    damage: w.damage ?? 1,
  }));

  const barriers: BarrierCollider[] = (def.barriers ?? []).map((b, i) => ({
    id: b.id ?? `barrier-${i}`,
    kind: 'barrier',
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
    surface: b.surface ?? 'brass',
    color: b.color,
    phase: 'red',
    open: false,
    togglePeriod: b.togglePeriod ?? 0,
    timer: b.initialOffset ?? 0,
  }));

  const checkpoints: CheckpointState[] = def.checkpoints.map((cp) => ({
    id: cp.id,
    x: cp.x - 18,
    y: cp.y - 64,
    w: 36,
    h: 64,
    activated: false,
    label: cp.label,
  }));

  const collectibles: CollectibleState[] = def.collectibles.map((c, i) => ({
    id: c.id,
    x: c.x,
    y: c.y,
    r: 13,
    value: c.value ?? 1,
    collected: false,
    phase: i * 0.9,
  }));

  return {
    def,
    world: {
      bounds: { ...def.bounds },
      solids,
      oneWayPlatforms,
      movingPlatforms,
      bouncePads,
      hazards,
      wheels,
      barriers,
    },
    checkpoints,
    collectibles,
    exit: { ...def.exit },
    collectedCount: 0,
    totalSpores: collectibles.length,
    elapsedTime: 0,
  };
}

export function updateLevelDynamics(level: LevelInstance, dt: number): void {
  level.elapsedTime += dt;

  // Update moving platforms deterministically before player resolution
  for (const m of level.world.movingPlatforms) {
    m.prevX = m.x;
    m.prevY = m.y;

    if (m.pauseTimer > 0) {
      m.pauseTimer = Math.max(0, m.pauseTimer - dt);
      m.vx = 0;
      m.vy = 0;
      continue;
    }

    m.progress += m.direction * m.speed * dt;
    if (m.progress >= 1) {
      m.progress = 1;
      m.direction = -1;
      m.pauseTimer = m.pauseDuration;
    } else if (m.progress <= 0) {
      m.progress = 0;
      m.direction = 1;
      m.pauseTimer = m.pauseDuration;
    }

    const eased = easeInOutSine(m.progress);
    m.x = m.originX + m.deltaX * eased;
    m.y = m.originY + m.deltaY * eased;
    m.vx = dt > 0 ? (m.x - m.prevX) / dt : 0;
    m.vy = dt > 0 ? (m.y - m.prevY) / dt : 0;
  }

  // Spring-back bounce pad visual compression
  for (const pad of level.world.bouncePads) {
    if (pad.compressed > 0) {
      pad.compressed = Math.max(0, pad.compressed - dt * 5.2);
    }
  }

  // Rotate bronze wheel obstacles
  if (level.world.wheels) {
    for (const w of level.world.wheels) {
      w.angle += w.speed * dt;
    }
  }

  // Cycle timed functional barriers: RED (block) -> AMBER (transition) -> CYAN (open)
  if (level.world.barriers) {
    for (const bar of level.world.barriers) {
      if (bar.togglePeriod <= 0) continue;
      const redDur = bar.togglePeriod;
      const amberDur = Math.max(0.75, bar.togglePeriod * 0.35);
      const cyanDur = bar.togglePeriod;
      const cycle = redDur + amberDur + cyanDur;
      bar.timer = (bar.timer + dt) % cycle;
      if (bar.timer < redDur) {
        bar.phase = 'red';
        bar.open = false;
      } else if (bar.timer < redDur + amberDur) {
        bar.phase = 'amber';
        bar.open = false;
      } else {
        bar.phase = 'cyan';
        bar.open = true;
      }
    }
  }
}
