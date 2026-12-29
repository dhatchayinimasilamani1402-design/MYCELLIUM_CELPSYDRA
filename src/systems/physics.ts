import { clamp, type Rect, type Vec2 } from '../core/math';

export type SurfaceType = 'stone' | 'moss' | 'brass' | 'bouncy' | 'ice';

export interface SurfaceProperties {
  friction: number;
  maxSpeedMultiplier: number;
  bounciness: number;
  label: string;
}

export const SURFACE_PROPS: Record<SurfaceType, SurfaceProperties> = {
  stone: { friction: 1.0, maxSpeedMultiplier: 1.0, bounciness: 0, label: 'Carved Stone' },
  moss: { friction: 0.72, maxSpeedMultiplier: 1.04, bounciness: 0, label: 'Wet Mycelium' },
  brass: { friction: 1.15, maxSpeedMultiplier: 1.0, bounciness: 0, label: 'Clepsydra Brass' },
  bouncy: { friction: 1.0, maxSpeedMultiplier: 1.0, bounciness: 0.85, label: 'Spore Cap' },
  ice: { friction: 0.18, maxSpeedMultiplier: 1.12, bounciness: 0, label: 'Glass Condensation' },
};

export interface PhysicsConfig {
  gravity: number;
  fallGravityMultiplier: number;
  lowJumpGravityMultiplier: number;
  maxFallSpeed: number;
  wallSlideMaxSpeed: number;
  timeScale: number;
}

export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 1680,
  fallGravityMultiplier: 1.32,
  lowJumpGravityMultiplier: 1.75,
  maxFallSpeed: 880,
  wallSlideMaxSpeed: 155,
  timeScale: 1.0,
};

export interface RigidBody {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  gravityScale: number;
  ignoreGravity: boolean;
  onGround: boolean;
  wasOnGround: boolean;
  onCeiling: boolean;
  onWallLeft: boolean;
  onWallRight: boolean;
  groundSurface: SurfaceType;
  ridingPlatformId: string | null;
  dropThroughTimer: number;
  lastLandImpactSpeed: number;
}

export function createBody(x: number, y: number, w: number, h: number): RigidBody {
  return {
    x,
    y,
    prevX: x,
    prevY: y,
    w,
    h,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    gravityScale: 1,
    ignoreGravity: false,
    onGround: false,
    wasOnGround: false,
    onCeiling: false,
    onWallLeft: false,
    onWallRight: false,
    groundSurface: 'stone',
    ridingPlatformId: null,
    dropThroughTimer: 0,
    lastLandImpactSpeed: 0,
  };
}

export function getBodyRect(body: RigidBody): Rect {
  return { x: body.x, y: body.y, w: body.w, h: body.h };
}

export function getInterpolatedPos(body: RigidBody, alpha: number): Vec2 {
  return {
    x: body.prevX + (body.x - body.prevX) * alpha,
    y: body.prevY + (body.y - body.prevY) * alpha,
  };
}

export function snapshotPrevPosition(body: RigidBody): void {
  body.prevX = body.x;
  body.prevY = body.y;
}

export class PhysicsSystem {
  config: PhysicsConfig;

  constructor(config: Partial<PhysicsConfig> = {}) {
    this.config = { ...DEFAULT_PHYSICS_CONFIG, ...config };
  }

  /**
   * Scales fixed delta by the active simulation timeScale
   * (hook for future clepsydra time-dilation mechanics).
   */
  getScaledDt(dt: number): number {
    return dt * Math.max(0, this.config.timeScale);
  }

  integrateBody(
    body: RigidBody,
    dt: number,
    options: { jumpHeld?: boolean; wallSliding?: boolean } = {},
  ): void {
    body.wasOnGround = body.onGround;
    body.lastLandImpactSpeed = 0;

    if (body.dropThroughTimer > 0) {
      body.dropThroughTimer = Math.max(0, body.dropThroughTimer - dt);
    }

    // Apply acceleration
    body.vx += body.ax * dt;
    body.vy += body.ay * dt;

    // Apply gravity with asymmetric jump feel
    if (!body.ignoreGravity) {
      let g = this.config.gravity * body.gravityScale;
      if (body.vy > 0) {
        g *= this.config.fallGravityMultiplier;
      } else if (body.vy < 0 && !options.jumpHeld) {
        g *= this.config.lowJumpGravityMultiplier;
      }
      body.vy += g * dt;
    }

    // Clamp fall speed (slower when wall-sliding)
    const maxFall = options.wallSliding
      ? this.config.wallSlideMaxSpeed
      : this.config.maxFallSpeed;
    body.vy = clamp(body.vy, -1200, maxFall);
    body.vx = clamp(body.vx, -1100, 1100);
  }
}
