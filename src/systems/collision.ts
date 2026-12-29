import { rectIntersectsCircle, rectsOverlap, type Rect, type Vec2 } from '../core/math';
import type { RigidBody, SurfaceType } from './physics';

export type ColliderKind = 'solid' | 'oneWay' | 'moving' | 'bounce' | 'hazard' | 'wheel' | 'barrier';

export interface WheelCollider {
  id: string;
  kind: 'wheel';
  x: number;
  y: number;
  r: number;
  speed: number;
  angle: number;
  damage: number;
}

export type BarrierPhase = 'red' | 'amber' | 'cyan';

export interface BarrierCollider extends Rect {
  id: string;
  kind: 'barrier';
  surface: SurfaceType;
  color?: string;
  phase: BarrierPhase;
  open: boolean;
  togglePeriod: number;
  timer: number;
}

export interface SolidCollider extends Rect {
  id: string;
  kind: 'solid';
  surface: SurfaceType;
}

export interface OneWayCollider extends Rect {
  id: string;
  kind: 'oneWay';
  surface: SurfaceType;
}

export interface MovingPlatformCollider extends Rect {
  id: string;
  kind: 'moving';
  surface: SurfaceType;
  oneWay: boolean;
  originX: number;
  originY: number;
  deltaX: number;
  deltaY: number;
  prevX: number;
  prevY: number;
  speed: number;
  phase: number;
  pauseDuration: number;
  pauseTimer: number;
  direction: 1 | -1;
  progress: number;
  vx: number;
  vy: number;
}

export interface BouncePadCollider extends Rect {
  id: string;
  kind: 'bounce';
  power: number;
  compressed: number;
}

export interface HazardCollider extends Rect {
  id: string;
  kind: 'hazard';
  hazardKind: 'thorns' | 'acid' | 'void';
  damage: number;
}

export interface TriggerVolume extends Rect {
  id: string;
  kind: 'checkpoint' | 'exit';
  label?: string;
}

export interface CollisionContact {
  bodyId: string;
  colliderId: string;
  colliderKind: ColliderKind;
  normal: Vec2;
  point: Vec2;
  penetration: number;
}

export interface CollisionWorld {
  bounds: Rect;
  solids: SolidCollider[];
  oneWayPlatforms: OneWayCollider[];
  movingPlatforms: MovingPlatformCollider[];
  bouncePads: BouncePadCollider[];
  hazards: HazardCollider[];
  wheels?: WheelCollider[];
  barriers?: BarrierCollider[];
}

export interface ResolveResult {
  contacts: CollisionContact[];
  bouncedPad: BouncePadCollider | null;
  hitHazard: HazardCollider | null;
}

const ONE_WAY_EPSILON = 6;

export class CollisionSystem {
  lastContacts: CollisionContact[] = [];

  clearContacts(): void {
    this.lastContacts.length = 0;
  }

  /**
   * Moves a body by (vx*dt, vy*dt) with axis-separated AABB resolution.
   * Handles solid blocks, one-way platforms, kinematic moving platform carry,
   * bounce pads, and world boundary clamping.
   */
  resolveBody(
    bodyId: string,
    body: RigidBody,
    world: CollisionWorld,
    dt: number,
  ): ResolveResult {
    const contacts: CollisionContact[] = [];
    let bouncedPad: BouncePadCollider | null = null;
    let hitHazard: HazardCollider | null = null;

    // 1. Carry player if standing on a moving platform from last tick
    if (body.ridingPlatformId) {
      const plat = world.movingPlatforms.find((p) => p.id === body.ridingPlatformId);
      if (plat) {
        body.x += plat.x - plat.prevX;
        body.y += plat.y - plat.prevY;
      }
    }

    const prevBottom = body.y + body.h;
    const prevTop = body.y;

    // Reset per-tick contact flags
    body.onGround = false;
    body.onCeiling = false;
    body.onWallLeft = false;
    body.onWallRight = false;
    body.ridingPlatformId = null;

    const allSolids: Array<{
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      kind: 'solid' | 'moving';
      surface: SurfaceType;
      oneWay: boolean;
      prevY?: number;
    }> = [];

    for (const s of world.solids) {
      allSolids.push({ ...s, oneWay: false });
    }
    if (world.barriers) {
      for (const bar of world.barriers) {
        if (bar.open) continue;
        allSolids.push({
          id: bar.id,
          x: bar.x,
          y: bar.y,
          w: bar.w,
          h: bar.h,
          kind: 'solid',
          surface: bar.surface,
          oneWay: false,
        });
      }
    }
    for (const m of world.movingPlatforms) {
      if (!m.oneWay) {
        allSolids.push({
          id: m.id,
          x: m.x,
          y: m.y,
          w: m.w,
          h: m.h,
          kind: 'moving',
          surface: m.surface,
          oneWay: false,
          prevY: m.prevY,
        });
      }
    }

    // --- HORIZONTAL PASS ---
    body.x += body.vx * dt;

    // Clamp to horizontal world bounds
    if (body.x < world.bounds.x) {
      body.x = world.bounds.x;
      if (body.vx < 0) body.vx = 0;
      body.onWallLeft = true;
    } else if (body.x + body.w > world.bounds.x + world.bounds.w) {
      body.x = world.bounds.x + world.bounds.w - body.w;
      if (body.vx > 0) body.vx = 0;
      body.onWallRight = true;
    }

    for (const s of allSolids) {
      if (!rectsOverlap(body, s)) continue;

      // Ignore seam snags when the body's feet are essentially flush with the solid top
      if (prevBottom <= s.y + 3 && body.vy >= 0) continue;

      const overlapLeft = body.x + body.w - s.x;
      const overlapRight = s.x + s.w - body.x;

      if (overlapLeft < overlapRight) {
        body.x = s.x - body.w;
        body.onWallRight = true;
        if (body.vx > 0) body.vx = 0;
        contacts.push({
          bodyId,
          colliderId: s.id,
          colliderKind: s.kind,
          normal: { x: -1, y: 0 },
          point: { x: s.x, y: body.y + body.h * 0.5 },
          penetration: overlapLeft,
        });
      } else {
        body.x = s.x + s.w;
        body.onWallLeft = true;
        if (body.vx < 0) body.vx = 0;
        contacts.push({
          bodyId,
          colliderId: s.id,
          colliderKind: s.kind,
          normal: { x: 1, y: 0 },
          point: { x: s.x + s.w, y: body.y + body.h * 0.5 },
          penetration: overlapRight,
        });
      }
    }

    // --- VERTICAL PASS ---
    const preVy = body.vy;
    body.y += body.vy * dt;

    // Top world bound
    if (body.y < world.bounds.y) {
      body.y = world.bounds.y;
      if (body.vy < 0) body.vy = 0;
      body.onCeiling = true;
    }

    // Solid blocks & solid moving platforms
    for (const s of allSolids) {
      if (!rectsOverlap(body, s)) continue;

      const overlapTop = body.y + body.h - s.y;
      const overlapBottom = s.y + s.h - body.y;

      if (overlapTop <= overlapBottom && body.vy >= 0) {
        body.y = s.y - body.h;
        if (!body.wasOnGround && preVy > 90) {
          body.lastLandImpactSpeed = Math.max(body.lastLandImpactSpeed, preVy);
        }
        body.vy = 0;
        body.onGround = true;
        body.groundSurface = s.surface;
        if (s.kind === 'moving') {
          body.ridingPlatformId = s.id;
        }
        contacts.push({
          bodyId,
          colliderId: s.id,
          colliderKind: s.kind,
          normal: { x: 0, y: -1 },
          point: { x: body.x + body.w * 0.5, y: s.y },
          penetration: overlapTop,
        });
      } else if (overlapBottom < overlapTop && body.vy <= 0 && prevTop >= s.y + s.h - 14) {
        body.y = s.y + s.h;
        body.vy = 0;
        body.onCeiling = true;
        contacts.push({
          bodyId,
          colliderId: s.id,
          colliderKind: s.kind,
          normal: { x: 0, y: 1 },
          point: { x: body.x + body.w * 0.5, y: s.y + s.h },
          penetration: overlapBottom,
        });
      } else if (overlapTop < overlapBottom) {
        body.y = s.y - body.h;
        body.vy = Math.min(body.vy, 0);
        body.onGround = true;
        body.groundSurface = s.surface;
        if (s.kind === 'moving') {
          body.ridingPlatformId = s.id;
        }
      } else {
        body.y = s.y + s.h;
        body.vy = Math.max(body.vy, 0);
        body.onCeiling = true;
      }
    }

    // One-way platforms (static + one-way moving)
    if (body.vy >= 0 && body.dropThroughTimer <= 0) {
      for (const p of world.oneWayPlatforms) {
        if (!rectsOverlap(body, p)) continue;
        if (prevBottom <= p.y + ONE_WAY_EPSILON) {
          const pen = body.y + body.h - p.y;
          body.y = p.y - body.h;
          if (!body.wasOnGround && preVy > 90) {
            body.lastLandImpactSpeed = Math.max(body.lastLandImpactSpeed, preVy);
          }
          body.vy = 0;
          body.onGround = true;
          body.groundSurface = p.surface;
          contacts.push({
            bodyId,
            colliderId: p.id,
            colliderKind: 'oneWay',
            normal: { x: 0, y: -1 },
            point: { x: body.x + body.w * 0.5, y: p.y },
            penetration: pen,
          });
        }
      }

      for (const m of world.movingPlatforms) {
        if (!m.oneWay) continue;
        if (!rectsOverlap(body, m)) continue;
        const allowedTop = Math.max(m.y, m.prevY) + ONE_WAY_EPSILON + Math.max(0, m.vy * dt);
        if (prevBottom <= allowedTop) {
          const pen = body.y + body.h - m.y;
          body.y = m.y - body.h;
          if (!body.wasOnGround && preVy > 90) {
            body.lastLandImpactSpeed = Math.max(body.lastLandImpactSpeed, preVy);
          }
          body.vy = 0;
          body.onGround = true;
          body.groundSurface = m.surface;
          body.ridingPlatformId = m.id;
          contacts.push({
            bodyId,
            colliderId: m.id,
            colliderKind: 'moving',
            normal: { x: 0, y: -1 },
            point: { x: body.x + body.w * 0.5, y: m.y },
            penetration: pen,
          });
        }
      }
    }

    // Bounce pads (fungal spring caps) — forgiving top bound prevents high-speed tunneling
    for (const pad of world.bouncePads) {
      if (!rectsOverlap(body, pad)) continue;
      if (body.vy >= 0 && prevBottom <= pad.y + pad.h + 4) {
        body.y = pad.y - body.h;
        body.vy = -pad.power;
        body.onGround = false;
        body.ridingPlatformId = null;
        pad.compressed = 1.0;
        bouncedPad = pad;
        contacts.push({
          bodyId,
          colliderId: pad.id,
          colliderKind: 'bounce',
          normal: { x: 0, y: -1 },
          point: { x: body.x + body.w * 0.5, y: pad.y },
          penetration: 0,
        });
      }
    }

    // Hazards (slightly inset for forgiving fair hitboxes!)
    const hurtBox: Rect = {
      x: body.x + 3,
      y: body.y + 4,
      w: Math.max(4, body.w - 6),
      h: Math.max(4, body.h - 6),
    };
    for (const h of world.hazards) {
      if (rectsOverlap(hurtBox, h)) {
        hitHazard = h;
        contacts.push({
          bodyId,
          colliderId: h.id,
          colliderKind: 'hazard',
          normal: { x: 0, y: -1 },
          point: { x: body.x + body.w * 0.5, y: h.y },
          penetration: 0,
        });
        break;
      }
    }

    // Rotating hazard wheels (accurate circle vs AABB)
    if (world.wheels) {
      for (const wheel of world.wheels) {
        if (rectIntersectsCircle(hurtBox, { x: wheel.x, y: wheel.y, r: wheel.r })) {
          hitHazard = {
            id: wheel.id,
            kind: 'hazard',
            hazardKind: 'thorns',
            damage: wheel.damage,
            x: wheel.x - wheel.r,
            y: wheel.y - wheel.r,
            w: wheel.r * 2,
            h: wheel.r * 2,
          };
          contacts.push({
            bodyId,
            colliderId: wheel.id,
            colliderKind: 'wheel',
            normal: { x: 0, y: -1 },
            point: { x: wheel.x, y: wheel.y },
            penetration: 0,
          });
          break;
        }
      }
    }

    // Anti-stuck minimum translation vector failsafe against static solids
    for (const s of world.solids) {
      if (!rectsOverlap(body, s)) continue;
      const pushLeft = body.x + body.w - s.x;
      const pushRight = s.x + s.w - body.x;
      const pushUp = body.y + body.h - s.y;
      const pushDown = s.y + s.h - body.y;
      const minPush = Math.min(pushLeft, pushRight, pushUp, pushDown);
      if (minPush === pushUp) {
        body.y = s.y - body.h;
        body.vy = Math.min(body.vy, 0);
        body.onGround = true;
      } else if (minPush === pushDown) {
        body.y = s.y + s.h;
        body.vy = Math.max(body.vy, 0);
      } else if (minPush === pushLeft) {
        body.x = s.x - body.w;
        body.vx = Math.min(body.vx, 0);
      } else {
        body.x = s.x + s.w;
        body.vx = Math.max(body.vx, 0);
      }
    }

    // Fall out of world bottom
    if (body.y > world.bounds.y + world.bounds.h + 120) {
      hitHazard = {
        id: 'world-void',
        kind: 'hazard',
        hazardKind: 'void',
        damage: 1,
        x: body.x,
        y: body.y,
        w: body.w,
        h: 40,
      };
    }

    // Record contacts for debug overlay
    for (const c of contacts) {
      this.lastContacts.push(c);
    }

    return { contacts, bouncedPad, hitHazard };
  }
}
