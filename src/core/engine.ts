import { EventBus } from './events';
import { FixedTimestepLoop } from './loop';
import { rectIntersectsCircle, rectsOverlap } from './math';
import { GameStateMachine } from './state';
import { LEVELS } from '../levels';
import { SoundSystem } from '../systems/audio';
import { CameraSystem } from '../systems/camera';
import { CollisionSystem } from '../systems/collision';
import { InputSystem } from '../systems/input';
import {
  buildLevelInstance,
  updateLevelDynamics,
  type LevelInstance,
} from '../systems/level';
import { ParticleSystem } from '../systems/particles';
import { PhysicsSystem } from '../systems/physics';
import { PlayerManager } from '../systems/player';
import { RendererSystem } from '../systems/renderer';
import { HudOverlay } from '../ui/hud';

export class GameEngine {
  readonly events = new EventBus();
  readonly fsm = new GameStateMachine('TITLE');
  readonly input = new InputSystem();
  readonly physics = new PhysicsSystem();
  readonly collision = new CollisionSystem();
  readonly players = new PlayerManager(this.events);
  readonly camera = new CameraSystem();
  readonly particles = new ParticleSystem();
  readonly audio = new SoundSystem();
  readonly renderer: RendererSystem;
  readonly hud: HudOverlay;
  readonly loop: FixedTimestepLoop;

  private levelIndex = 0;
  private unlockedLevel = 0;
  private level: LevelInstance;
  private totalTime = 0;
  private runTime = 0;
  private hitstopTimer = 0;
  private debug = false;
  private mouseX = 0;
  private mouseY = 0;

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    this.renderer = new RendererSystem(canvas);
    try {
      const saved = localStorage.getItem('mc_unlocked_level');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed)) {
          this.unlockedLevel = Math.max(0, Math.min(LEVELS.length - 1, parsed));
        }
      }
    } catch {
      // Ignore storage access errors
    }
    this.level = buildLevelInstance(LEVELS[this.levelIndex]);

    this.hud = new HudOverlay(uiRoot, {
      onStart: () => {
        this.audio.unlock();
        this.startLevel(this.levelIndex);
      },
      onResume: () => {
        this.audio.unlock();
        if (this.fsm.state === 'PLAYING') {
          this.fsm.transition('PAUSED');
        } else if (this.fsm.state === 'PAUSED') {
          this.fsm.transition('PLAYING');
        }
      },
      onRestart: () => {
        this.audio.unlock();
        this.startLevel(this.levelIndex);
      },
      onNextLevel: () => {
        this.audio.unlock();
        const next = (this.levelIndex + 1) % LEVELS.length;
        this.startLevel(next);
      },
      onSelectLevel: (idx) => {
        if (idx > this.unlockedLevel) return;
        this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
        this.loadLevel(this.levelIndex);
        this.syncHud();
      },
      onReturnTitle: () => {
        this.loadLevel(this.levelIndex);
        this.fsm.transition('TITLE', true);
      },
      onSetPlayerCount: (count) => {
        this.players.setPlayerCount(
          count,
          this.fsm.state === 'TITLE' ? this.level.def.spawnPoints : [],
        );
        this.syncHud();
      },
      onToggleDebug: () => {
        this.debug = !this.debug;
        this.events.emit('debug:toggled', { enabled: this.debug });
        this.syncHud();
      },
      onToggleMute: () => {
        this.audio.toggleMute();
        this.syncHud();
      },
      onSetVolume: (v) => {
        this.audio.setVolume(v);
      },
      onTestSound: () => {
        this.audio.playTestChime();
      },
      onUiClick: () => {
        this.audio.playUiClick();
      },
    });

    this.loop = new FixedTimestepLoop(
      (dt) => this.fixedUpdate(dt),
      (alpha) => this.render(alpha),
      60,
      0.05,
    );

    this.wireEvents();
    this.handleResize();
    this.loadLevel(this.levelIndex);
    this.syncHud();
  }

  start(): void {
    this.input.attach();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointerdown', this.handleFirstGesture, { once: true });
    window.addEventListener('pointermove', this.handlePointerMove);
    this.loop.start();
  }

  destroy(): void {
    this.loop.stop();
    this.input.detach();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointerdown', this.handleFirstGesture);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.events.clear();
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    this.mouseY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  };

  private handleFirstGesture = (): void => {
    this.audio.unlock();
  };

  private handleResize = (): void => {
    const { width, height } = this.renderer.resize();
    this.camera.setViewport(width, height);
    this.camera.snapTo(this.players.getFocusCenter(), this.level.world.bounds);
  };

  private loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.level = buildLevelInstance(LEVELS[this.levelIndex]);
    this.runTime = 0;
    this.hitstopTimer = 0;
    this.collision.clearContacts();
    this.particles.clearDynamic();
    this.particles.seedAmbient(this.level.world.bounds, 60);
    this.players.spawnAll(this.level.def.spawnPoints);
    this.camera.snapTo(this.players.getFocusCenter(), this.level.world.bounds);

    this.events.emit('level:loaded', {
      levelId: this.level.def.id,
      index: this.levelIndex,
      name: this.level.def.name,
    });
  }

  private startLevel(index: number): void {
    this.loadLevel(index);
    this.fsm.transition('PLAYING', true);
    this.syncHud();
  }

  private wireEvents(): void {
    this.fsm.onTransition((from, to) => {
      this.events.emit('state:changed', { from, to });
      this.syncHud();
    });

    this.events.on('player:jump', ({ x, y, wallJump, color }) => {
      this.audio.playJump(wallJump);
      this.particles.spawnDust(x, y, color, wallJump ? 7 : 5);
    });

    this.events.on('player:land', ({ x, y, impactSpeed, color }) => {
      this.audio.playLand(impactSpeed);
      this.particles.spawnDust(x, y, color, impactSpeed > 420 ? 9 : 5);
      if (impactSpeed > 560) {
        this.camera.shake(3.5);
      }
    });

    this.events.on('player:dash', ({ x, y, dir, color }) => {
      this.audio.playDash();
      this.particles.burst(x, y, 10, {
        color,
        speedMin: 40,
        speedMax: 160,
        angleCenter: dir > 0 ? Math.PI : 0,
        angleSpread: 0.9,
        gravity: 40,
      });
    });

    this.events.on('player:bounce', ({ x, y }) => {
      this.audio.playBounce();
      this.camera.shake(4);
      this.particles.burst(x, y, 14, {
        color: '#f5b971',
        speedMin: 70,
        speedMax: 210,
        angleCenter: -Math.PI * 0.5,
        angleSpread: Math.PI * 0.75,
        gravity: 160,
      });
    });

    this.events.on('player:hurt', ({ x, y }) => {
      this.audio.playHurt();
      this.camera.shake(9);
      this.hitstopTimer = 0.055;
      this.particles.burst(x, y, 16, {
        color: '#fb7185',
        speedMin: 60,
        speedMax: 230,
        gravity: 280,
      });
      this.syncHud();
    });

    this.events.on('player:respawn', ({ x, y, color }) => {
      this.particles.burst(x, y, 14, {
        color,
        speedMin: 40,
        speedMax: 140,
        gravity: -40,
      });
    });

    this.events.on('collectible:picked', ({ x, y }) => {
      this.audio.playSpore();
      this.particles.burst(x, y, 14, {
        color: '#fde68a',
        speedMin: 50,
        speedMax: 180,
        gravity: -30,
      });
      this.syncHud();
    });

    this.events.on('checkpoint:activated', ({ x, y }) => {
      this.audio.playCheckpoint();
      this.particles.burst(x, y, 20, {
        color: '#5eead4',
        speedMin: 50,
        speedMax: 190,
        gravity: -50,
      });
      this.syncHud();
    });

    this.events.on('level:completed', () => {
      if (this.levelIndex + 1 > this.unlockedLevel) {
        this.unlockedLevel = Math.min(LEVELS.length - 1, this.levelIndex + 1);
        try {
          localStorage.setItem('mc_unlocked_level', String(this.unlockedLevel));
        } catch {
          // Ignore storage access errors
        }
      }
      this.audio.playComplete();
      this.camera.shake(4);
      this.syncHud();
    });
  }

  private fixedUpdate(dt: number): void {
    this.totalTime += dt;

    // Global shortcut keys handled independently of game state
    if (this.input.consumeAction('F3')) {
      this.debug = !this.debug;
      this.events.emit('debug:toggled', { enabled: this.debug });
      this.syncHud();
    }
    if (this.input.consumeAction('F2')) {
      this.players.setPlayerCount(this.players.count === 1 ? 2 : 1);
      this.syncHud();
    }
    if (this.input.consumeAction('Escape') || this.input.consumeAction('KeyP')) {
      if (this.fsm.state === 'TITLE' && this.hud.activeMenuPanel !== 'home') {
        this.hud.setMenuPanel('home');
      } else if (this.fsm.state === 'PLAYING') {
        this.fsm.transition('PAUSED');
      } else if (this.fsm.state === 'PAUSED') {
        this.fsm.transition('PLAYING');
      }
    }
    if (
      this.input.consumeAction('KeyR') &&
      (this.fsm.state === 'PLAYING' ||
        this.fsm.state === 'PAUSED' ||
        this.fsm.state === 'LEVEL_COMPLETE' ||
        this.fsm.state === 'GAME_OVER')
    ) {
      this.startLevel(this.levelIndex);
    }

    const scaledDt = this.physics.getScaledDt(dt);

    if (this.fsm.state === 'TITLE') {
      // Gentle living background camera pan on the title screen
      updateLevelDynamics(this.level, scaledDt);
      this.particles.update(scaledDt, this.level.world.bounds, this.totalTime);
      const panX = 360 + Math.sin(this.totalTime * 0.22) * 160;
      this.camera.follow({ x: panX, y: 500 }, this.level.world.bounds, dt);
      this.input.endTick();
      return;
    }

    if (this.fsm.state === 'PLAYING') {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
        this.particles.update(dt * 0.25, this.level.world.bounds, this.totalTime);
        this.input.endTick();
        return;
      }

      this.runTime += scaledDt;
      this.collision.clearContacts();
      updateLevelDynamics(this.level, scaledDt);

      this.players.updateAll(scaledDt, this.input, this.physics, this.collision, this.level.world);
      this.checkTriggers();

      // Dash spore trails
      for (const p of this.players.players) {
        if (p.state === 'dash' && p.visuals.dashTrailTimer > 0.025) {
          p.visuals.dashTrailTimer = 0;
          this.particles.burst(p.body.x + p.body.w * 0.5, p.body.y + p.body.h * 0.5, 3, {
            color: p.palette.cap,
            speedMin: 15,
            speedMax: 45,
            gravity: 0,
            lifeMin: 0.16,
            lifeMax: 0.3,
          });
        }
      }

      this.particles.update(scaledDt, this.level.world.bounds, this.totalTime);
      this.camera.follow(this.players.getFocusCenter(), this.level.world.bounds, dt);

      // Check failure condition
      if (this.players.allDead()) {
        this.fsm.transition('GAME_OVER');
      }
    } else {
      // Keep ambient particles alive softly during pause / complete overlays
      this.particles.update(dt * 0.35, this.level.world.bounds, this.totalTime);
    }

    this.input.endTick();
  }

  private checkTriggers(): void {
    const level = this.level;
    const totalDeaths = this.players.players.reduce((sum, p) => sum + p.deaths, 0);

    for (const p of this.players.players) {
      if (p.state === 'dead') continue;
      const bodyRect = p.body;

      // Collectibles (generous pickup radius)
      for (const c of level.collectibles) {
        if (c.collected) continue;
        if (rectIntersectsCircle(bodyRect, { x: c.x, y: c.y, r: c.r + 6 })) {
          c.collected = true;
          level.collectedCount += c.value;
          this.events.emit('collectible:picked', {
            playerId: p.id,
            x: c.x,
            y: c.y,
            value: c.value,
            total: level.collectedCount,
            max: level.totalSpores,
          });
        }
      }

      // Exit sanctuary vessel — unlocks once all yellow shards are collected
      if (
        rectsOverlap(bodyRect, level.exit) &&
        level.collectedCount >= level.totalSpores
      ) {
        this.events.emit('level:completed', {
          levelId: level.def.id,
          time: this.runTime,
          spores: level.collectedCount,
          maxSpores: level.totalSpores,
          deaths: totalDeaths,
        });
        this.fsm.transition('LEVEL_COMPLETE');
        return;
      }
    }
  }

  private render(alpha: number): void {
    this.renderer.render({
      level: this.level,
      players: this.players.players,
      camera: this.camera,
      particles: this.particles,
      contacts: this.collision.lastContacts,
      alpha,
      time: this.totalTime,
      debug: this.debug,
      gameState: this.fsm.state,
      metrics: this.loop.metrics,
      mouseX: this.mouseX,
      mouseY: this.mouseY,
    });

    if (this.fsm.state === 'PLAYING') {
      this.syncHud();
    }
  }

  private syncHud(): void {
    const totalDeaths = this.players.players.reduce((sum, p) => sum + p.deaths, 0);
    this.hud.sync({
      state: this.fsm.state,
      level: this.level,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      unlockedLevel: this.unlockedLevel,
      players: this.players.players,
      playerCount: this.players.count,
      debug: this.debug,
      muted: this.audio.muted,
      volume: this.audio.volume,
      runTime: this.runTime,
      totalDeaths,
    });
  }
}
