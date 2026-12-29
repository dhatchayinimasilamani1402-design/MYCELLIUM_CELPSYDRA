import type { EventBus } from '../core/events';
import { lerp, moveToward, type Vec2 } from '../core/math';
import type { CollisionSystem, CollisionWorld } from './collision';
import {
  P1_COOP_PROFILE,
  P1_SOLO_PROFILE,
  P2_COOP_PROFILE,
  type InputProfile,
  type InputSystem,
  type PlayerInputState,
} from './input';
import {
  createBody,
  snapshotPrevPosition,
  SURFACE_PROPS,
  type PhysicsSystem,
  type RigidBody,
} from './physics';

export type PlayerActionState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'wallSlide'
  | 'dash'
  | 'hurt'
  | 'dead';

export interface PlayerPalette {
  cap: string;
  capGlow: string;
  cloak: string;
  cloakTrim: string;
  core: string;
  scarf: string;
  label: string;
}

export const PLAYER_PALETTES: PlayerPalette[] = [
  {
    cap: '#38bdf8',
    capGlow: 'rgba(56, 189, 248, 0.5)',
    cloak: '#0284c7',
    cloakTrim: '#bae6fd',
    core: '#f0f9ff',
    scarf: '#7dd3fc',
    label: 'P1',
  },
  {
    cap: '#f5b971',
    capGlow: 'rgba(245, 185, 113, 0.5)',
    cloak: '#d97706',
    cloakTrim: '#fef3c7',
    core: '#fffbeb',
    scarf: '#fcd34d',
    label: 'P2',
  },
];

export interface PlayerConfig {
  width: number;
  height: number;
  maxSpeed: number;
  groundAccel: number;
  groundDecel: number;
  airAccel: number;
  airDecel: number;
  jumpVelocity: number;
  wallJumpVx: number;
  wallJumpVy: number;
  coyoteTime: number;
  jumpBufferTime: number;
  dashSpeed: number;
  dashDuration: number;
  dashCooldown: number;
  invulnDuration: number;
  hurtStunDuration: number;
  maxHealth: number;
}

export const DEFAULT_PLAYER_CONFIG: PlayerConfig = {
  width: 26,
  height: 42,
  maxSpeed: 310,
  groundAccel: 2650,
  groundDecel: 2800,
  airAccel: 1850,
  airDecel: 950,
  jumpVelocity: 700,
  wallJumpVx: 340,
  wallJumpVy: 660,
  coyoteTime: 0.11,
  jumpBufferTime: 0.12,
  dashSpeed: 650,
  dashDuration: 0.14,
  dashCooldown: 0.65,
  invulnDuration: 1.15,
  hurtStunDuration: 0.18,
  maxHealth: 4,
};

export interface PlayerEntity {
  id: string;
  slot: number;
  label: string;
  palette: PlayerPalette;
  inputProfile: InputProfile;
  body: RigidBody;
  state: PlayerActionState;
  facing: 1 | -1;
  health: number;
  maxHealth: number;
  deaths: number;
  checkpoint: Vec2;
  spawnPoint: Vec2;
  timers: {
    coyote: number;
    jumpBuffer: number;
    wallCoyote: number;
    lastWallDir: -1 | 0 | 1;
    wallJumpLock: number;
    dash: number;
    dashCooldown: number;
    invuln: number;
    hurt: number;
    respawn: number;
  };
  dashAvailable: boolean;
  jumpHeld: boolean;
  visuals: {
    scaleX: number;
    scaleY: number;
    animPhase: number;
    scarfPoints: Vec2[];
    dashTrailTimer: number;
    hitFlash: number;
  };
}

export class PlayerManager {
  players: PlayerEntity[] = [];
  readonly config: PlayerConfig = { ...DEFAULT_PLAYER_CONFIG };
  private events: EventBus;
  private targetCount = 1;

  constructor(events: EventBus) {
    this.events = events;
  }

  get count(): number {
    return this.targetCount;
  }

  /**
   * Configures how many active local players exist (1 or 2+).
   * Extensible to additional profiles without changing physics/collision loops.
   */
  setPlayerCount(count: number, spawnPoints: Vec2[] = []): void {
    this.targetCount = Math.max(1, Math.min(2, count));
    if (spawnPoints.length > 0) {
      this.spawnAll(spawnPoints);
    } else if (this.players.length > 0) {
      const baseSpawn = { ...this.players[0].checkpoint };
      const list: Vec2[] = [baseSpawn, { x: baseSpawn.x + 42, y: baseSpawn.y }];
      this.syncActivePlayers(list);
    }
    this.events.emit('players:changed', { count: this.targetCount });
  }

  spawnAll(spawnPoints: Vec2[]): void {
    this.players = [];
    for (let i = 0; i < this.targetCount; i++) {
      const sp = spawnPoints[i] ?? {
        x: (spawnPoints[0]?.x ?? 100) + i * 44,
        y: spawnPoints[0]?.y ?? 100,
      };
      this.players.push(this.createPlayer(i, sp));
    }
  }

  private syncActivePlayers(spawnPoints: Vec2[]): void {
    // Reassign input profiles based on count
    if (this.players[0]) {
      this.players[0].inputProfile =
        this.targetCount === 1 ? P1_SOLO_PROFILE : P1_COOP_PROFILE;
    }

    if (this.players.length < this.targetCount) {
      for (let i = this.players.length; i < this.targetCount; i++) {
        const sp = spawnPoints[i] ?? { x: 140 + i * 44, y: 120 };
        const p = this.createPlayer(i, sp);
        this.players.push(p);
        this.events.emit('player:respawn', {
          playerId: p.id,
          x: p.body.x + p.body.w * 0.5,
          y: p.body.y + p.body.h * 0.5,
          color: p.palette.cap,
        });
      }
    } else if (this.players.length > this.targetCount) {
      this.players.length = this.targetCount;
    }
  }

  private createPlayer(slot: number, spawn: Vec2): PlayerEntity {
    const palette = PLAYER_PALETTES[slot % PLAYER_PALETTES.length];
    const inputProfile =
      slot === 0
        ? this.targetCount === 1
          ? P1_SOLO_PROFILE
          : P1_COOP_PROFILE
        : P2_COOP_PROFILE;

    const body = createBody(
      spawn.x,
      spawn.y - this.config.height,
      this.config.width,
      this.config.height,
    );

    const cx = body.x + body.w * 0.5;
    const cy = body.y + body.h * 0.4;

    return {
      id: `player-${slot + 1}`,
      slot,
      label: palette.label,
      palette,
      inputProfile,
      body,
      state: 'idle',
      facing: 1,
      health: this.config.maxHealth,
      maxHealth: this.config.maxHealth,
      deaths: 0,
      checkpoint: { x: spawn.x, y: spawn.y },
      spawnPoint: { x: spawn.x, y: spawn.y },
      timers: {
        coyote: 0,
        jumpBuffer: 0,
        wallCoyote: 0,
        lastWallDir: 0,
        wallJumpLock: 0,
        dash: 0,
        dashCooldown: 0,
        invuln: 0,
        hurt: 0,
        respawn: 0,
      },
      dashAvailable: true,
      jumpHeld: false,
      visuals: {
        scaleX: 1,
        scaleY: 1,
        animPhase: slot * 1.4,
        scarfPoints: Array.from({ length: 5 }, (_, i) => ({ x: cx - i * 5, y: cy })),
        dashTrailTimer: 0,
        hitFlash: 0,
      },
    };
  }

  setGlobalCheckpoint(pos: Vec2): void {
    for (const p of this.players) {
      p.checkpoint = { x: pos.x + p.slot * 28, y: pos.y };
      // Gentle restoration on touching a new clepsydra shrine
      if (p.health < p.maxHealth) {
        p.health = Math.min(p.maxHealth, p.health + 1);
      }
    }
  }

  anyAlive(): boolean {
    return this.players.some((p) => p.state !== 'dead');
  }

  allDead(): boolean {
    return this.players.length > 0 && this.players.every((p) => p.state === 'dead');
  }

  getFocusCenter(): Vec2 {
    const alive = this.players.filter((p) => p.state !== 'dead');
    const list = alive.length > 0 ? alive : this.players;
    if (list.length === 0) return { x: 0, y: 0 };

    let sumX = 0;
    let sumY = 0;
    for (const p of list) {
      sumX += p.body.x + p.body.w * 0.5;
      sumY += p.body.y + p.body.h * 0.5;
    }
    return { x: sumX / list.length, y: sumY / list.length };
  }

  updateAll(
    dt: number,
    input: InputSystem,
    physics: PhysicsSystem,
    collision: CollisionSystem,
    world: CollisionWorld,
  ): void {
    for (const p of this.players) {
      const pInput = input.readProfile(p.inputProfile);
      this.updatePlayer(p, pInput, dt, physics, collision, world);
    }
  }

  private updatePlayer(
    p: PlayerEntity,
    input: PlayerInputState,
    dt: number,
    physics: PhysicsSystem,
    collision: CollisionSystem,
    world: CollisionWorld,
  ): void {
    const b = p.body;
    const t = p.timers;
    const cfg = this.config;

    snapshotPrevPosition(b);

    // Tick timers
    t.coyote = Math.max(0, t.coyote - dt);
    t.jumpBuffer = Math.max(0, t.jumpBuffer - dt);
    t.wallCoyote = Math.max(0, t.wallCoyote - dt);
    t.wallJumpLock = Math.max(0, t.wallJumpLock - dt);
    t.dashCooldown = Math.max(0, t.dashCooldown - dt);
    t.invuln = Math.max(0, t.invuln - dt);
    t.hurt = Math.max(0, t.hurt - dt);
    p.visuals.hitFlash = Math.max(0, p.visuals.hitFlash - dt * 4);

    if (p.state === 'dead') {
      this.updateVisuals(p, dt);
      return;
    }

    // Track ground & wall coyote windows
    if (b.onGround) {
      t.coyote = cfg.coyoteTime;
      p.dashAvailable = true;
    }
    if ((b.onWallLeft || b.onWallRight) && !b.onGround) {
      t.wallCoyote = 0.1;
      t.lastWallDir = b.onWallLeft ? -1 : 1;
    }

    if (input.jumpPressed) {
      t.jumpBuffer = cfg.jumpBufferTime;
    }
    p.jumpHeld = input.jumpHeld;

    // One-way drop-through
    if (b.onGround && input.downHeld && (input.downPressed || input.jumpPressed)) {
      b.dropThroughTimer = 0.22;
      b.onGround = false;
      b.y += 2;
      if (input.jumpPressed) {
        t.jumpBuffer = 0;
      }
    }

    // Dash trigger
    if (
      input.dashPressed &&
      p.dashAvailable &&
      t.dashCooldown <= 0 &&
      t.dash <= 0 &&
      t.hurt <= 0
    ) {
      const dir = input.moveX !== 0 ? (input.moveX > 0 ? 1 : -1) : p.facing;
      p.facing = dir;
      t.dash = cfg.dashDuration;
      t.dashCooldown = cfg.dashCooldown;
      p.dashAvailable = false;
      b.vx = dir * cfg.dashSpeed;
      b.vy = 0;
      b.ignoreGravity = true;
      p.visuals.scaleX = 1.32;
      p.visuals.scaleY = 0.74;
      this.events.emit('player:dash', {
        playerId: p.id,
        x: b.x + b.w * 0.5,
        y: b.y + b.h * 0.5,
        dir,
        color: p.palette.cap,
      });
    }

    // Active dash
    if (t.dash > 0) {
      t.dash = Math.max(0, t.dash - dt);
      b.vy = 0;
      b.ignoreGravity = true;
      p.visuals.dashTrailTimer += dt;
      if (t.dash <= 0) {
        b.ignoreGravity = false;
        b.vx *= 0.56;
      }
    } else {
      b.ignoreGravity = false;

      // Horizontal movement with surface friction modifiers
      if (t.hurt <= 0 && t.wallJumpLock <= 0) {
        const surface = SURFACE_PROPS[b.groundSurface];
        const accelBase = b.onGround ? cfg.groundAccel : cfg.airAccel;
        const decelBase = b.onGround ? cfg.groundDecel : cfg.airDecel;
        const accel = accelBase * (b.onGround ? surface.friction : 1);
        const decel = decelBase * (b.onGround ? surface.friction : 1);
        const targetVx = input.moveX * cfg.maxSpeed * (b.onGround ? surface.maxSpeedMultiplier : 1);

        if (input.moveX !== 0) {
          p.facing = input.moveX > 0 ? 1 : -1;
          // Slightly stronger turn-around deceleration for crisp direction changes
          const reversing = b.vx !== 0 && Math.sign(input.moveX) !== Math.sign(b.vx);
          const effectiveAccel = reversing ? Math.max(accel, decel * 1.35) : accel;
          b.vx = moveToward(b.vx, targetVx, effectiveAccel * dt);
        } else {
          b.vx = moveToward(b.vx, 0, decel * dt);
        }
      }

      // Jump / Wall-jump execution
      if (t.jumpBuffer > 0 && t.hurt <= 0) {
        if (t.coyote > 0) {
          b.vy = -cfg.jumpVelocity;
          b.onGround = false;
          b.ridingPlatformId = null;
          t.coyote = 0;
          t.wallCoyote = 0;
          t.jumpBuffer = 0;
          p.visuals.scaleX = 0.78;
          p.visuals.scaleY = 1.26;
          this.events.emit('player:jump', {
            playerId: p.id,
            x: b.x + b.w * 0.5,
            y: b.y + b.h,
            wallJump: false,
            color: p.palette.cap,
          });
        } else if (t.wallCoyote > 0 && t.lastWallDir !== 0) {
          const pushDir = -t.lastWallDir;
          b.vx = pushDir * cfg.wallJumpVx;
          b.vy = -cfg.wallJumpVy;
          p.facing = pushDir as 1 | -1;
          t.wallCoyote = 0;
          t.jumpBuffer = 0;
          t.wallJumpLock = 0.14;
          p.dashAvailable = true;
          p.visuals.scaleX = 0.78;
          p.visuals.scaleY = 1.24;
          this.events.emit('player:jump', {
            playerId: p.id,
            x: b.x + (t.lastWallDir < 0 ? 0 : b.w),
            y: b.y + b.h * 0.5,
            wallJump: true,
            color: p.palette.cap,
          });
        }
      }
    }

    // Wall-slide check
    const pushingIntoWall =
      !b.onGround &&
      b.vy > 0 &&
      ((b.onWallLeft && input.moveX < 0) || (b.onWallRight && input.moveX > 0));

    // Integrate physics
    physics.integrateBody(b, dt, {
      jumpHeld: p.jumpHeld,
      wallSliding: pushingIntoWall,
    });

    // Resolve collisions
    const res = collision.resolveBody(p.id, b, world, dt);

    // Landing feedback
    if (b.lastLandImpactSpeed > 120) {
      const squash = Math.min(0.32, b.lastLandImpactSpeed / 2200);
      p.visuals.scaleX = 1 + squash;
      p.visuals.scaleY = 1 - squash;
      this.events.emit('player:land', {
        playerId: p.id,
        x: b.x + b.w * 0.5,
        y: b.y + b.h,
        impactSpeed: b.lastLandImpactSpeed,
        color: p.palette.cap,
      });
    }

    // Bounce pad reaction
    if (res.bouncedPad) {
      p.dashAvailable = true;
      t.coyote = 0;
      p.visuals.scaleX = 0.72;
      p.visuals.scaleY = 1.34;
      this.events.emit('player:bounce', {
        playerId: p.id,
        x: res.bouncedPad.x + res.bouncedPad.w * 0.5,
        y: res.bouncedPad.y,
        power: res.bouncedPad.power,
      });
    }

    // Hazard hit reaction
    if (res.hitHazard) {
      const isVoid = res.hitHazard.hazardKind === 'void';
      if (isVoid || t.invuln <= 0) {
        this.damagePlayer(p, res.hitHazard.damage, res.hitHazard.hazardKind, isVoid);
      }
    }

    // Determine action FSM state
    if (p.health > 0) {
      if (t.hurt > 0) {
        p.state = 'hurt';
      } else if (t.dash > 0) {
        p.state = 'dash';
      } else if (pushingIntoWall) {
        p.state = 'wallSlide';
      } else if (!b.onGround) {
        p.state = b.vy < 0 ? 'jump' : 'fall';
      } else if (Math.abs(b.vx) > 22) {
        p.state = 'run';
      } else {
        p.state = 'idle';
      }
    }

    this.updateVisuals(p, dt);
  }

  private damagePlayer(
    p: PlayerEntity,
    amount: number,
    hazardKind: string,
    forceRespawn: boolean,
  ): void {
    p.health = Math.max(0, p.health - amount);
    p.deaths += 1;
    p.timers.invuln = this.config.invulnDuration;
    p.timers.hurt = this.config.hurtStunDuration;
    p.timers.dash = 0;
    p.body.ignoreGravity = false;
    p.visuals.hitFlash = 1;

    this.events.emit('player:hurt', {
      playerId: p.id,
      x: p.body.x + p.body.w * 0.5,
      y: p.body.y + p.body.h * 0.5,
      health: p.health,
      hazardKind,
    });

    if (p.health <= 0) {
      p.state = 'dead';
      p.body.vx = 0;
      p.body.vy = 0;
      return;
    }

    if (forceRespawn) {
      this.respawnAtCheckpoint(p);
    } else {
      // Crisp knockback upward so players don't get stuck on spikes
      p.body.vx = -p.facing * 200;
      p.body.vy = -370;
      p.body.onGround = false;
    }
  }

  respawnAtCheckpoint(p: PlayerEntity): void {
    // Checkpoints removed: always respawn at chamber start
    p.body.x = p.spawnPoint.x;
    p.body.y = p.spawnPoint.y - p.body.h;
    p.body.prevX = p.body.x;
    p.body.prevY = p.body.y;
    p.body.vx = 0;
    p.body.vy = 0;
    p.timers.dash = 0;
    p.dashAvailable = true;
    p.visuals.scaleX = 1.2;
    p.visuals.scaleY = 0.8;

    this.events.emit('player:respawn', {
      playerId: p.id,
      x: p.body.x + p.body.w * 0.5,
      y: p.body.y + p.body.h * 0.5,
      color: p.palette.cap,
    });
  }

  private updateVisuals(p: PlayerEntity, dt: number): void {
    // Spring squash & stretch back to (1, 1)
    const spring = Math.min(1, dt * 13);
    p.visuals.scaleX = lerp(p.visuals.scaleX, 1, spring);
    p.visuals.scaleY = lerp(p.visuals.scaleY, 1, spring);

    // Advance breathing / run phase
    const speedRatio = Math.abs(p.body.vx) / this.config.maxSpeed;
    p.visuals.animPhase += dt * (p.state === 'run' ? 6 + speedRatio * 10 : 2.6);

    // Update trailing scarf / hyphae ribbon
    const anchorX = p.body.x + p.body.w * 0.5 - p.facing * 4;
    const anchorY = p.body.y + 18;
    const pts = p.visuals.scarfPoints;
    pts[0].x = anchorX;
    pts[0].y = anchorY;

    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const windX = -p.facing * 5.2 - p.body.vx * 0.014;
      const flutter = Math.sin(p.visuals.animPhase * 1.4 - i * 0.9) * 1.4;
      const targetX = prev.x + windX;
      const targetY = prev.y + 1.8 + flutter - p.body.vy * 0.008;
      curr.x = lerp(curr.x, targetX, Math.min(1, dt * 20));
      curr.y = lerp(curr.y, targetY, Math.min(1, dt * 20));
    }
  }
}
