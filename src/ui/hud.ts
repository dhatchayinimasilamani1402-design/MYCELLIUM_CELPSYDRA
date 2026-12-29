import { formatTime } from '../core/math';
import type { GameStateId } from '../core/state';
import type { LevelInstance } from '../systems/level';
import type { PlayerEntity } from '../systems/player';

export interface UISnapshot {
  state: GameStateId;
  level: LevelInstance;
  levelIndex: number;
  levelCount: number;
  players: PlayerEntity[];
  playerCount: number;
  debug: boolean;
  muted: boolean;
  runTime: number;
  totalDeaths: number;
}

export interface UIActions {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onSelectLevel: (index: number) => void;
  onReturnTitle: () => void;
  onSetPlayerCount: (count: number) => void;
  onToggleDebug: () => void;
  onToggleMute: () => void;
}

export class HudOverlay {
  private root: HTMLElement;
  private actions: UIActions;
  private lastStructureKey = '';
  private hudRefs: {
    timer?: HTMLElement;
    fill?: HTMLElement;
    spores?: HTMLElement;
    healthWrap?: HTMLElement;
    debugBtn?: HTMLButtonElement;
    muteBtn?: HTMLButtonElement;
    p2Btn?: HTMLButtonElement;
  } = {};

  constructor(root: HTMLElement, actions: UIActions) {
    this.root = root;
    this.actions = actions;
  }

  sync(snap: UISnapshot): void {
    const key = [
      snap.state,
      snap.level.def.id,
      snap.playerCount,
      snap.players.map((p) => `${p.health}/${p.maxHealth}`).join(','),
      snap.debug ? 1 : 0,
      snap.muted ? 1 : 0,
    ].join('|');

    if (key !== this.lastStructureKey) {
      this.lastStructureKey = key;
      this.renderStructure(snap);
    }

    // Fast dynamic updates during gameplay without rebuilding DOM
    if (snap.state === 'PLAYING') {
      if (this.hudRefs.timer) {
        this.hudRefs.timer.textContent = formatTime(snap.runTime);
      }
      if (this.hudRefs.spores) {
        this.hudRefs.spores.textContent = `${snap.level.collectedCount} / ${snap.level.totalSpores}`;
      }
      if (this.hudRefs.fill) {
        const pct = Math.max(
          8,
          Math.min(100, (1 - (snap.runTime % snap.level.def.targetTime) / snap.level.def.targetTime) * 100),
        );
        this.hudRefs.fill.style.height = `${pct.toFixed(1)}%`;
      }
    }
  }

  private renderStructure(snap: UISnapshot): void {
    this.hudRefs = {};

    if (snap.state === 'TITLE') {
      this.root.innerHTML = `
        <div class="overlay title-overlay">
          <div class="panel">
            <div class="panel-eyebrow">Phase 1 · Core Systems</div>
            <h1 class="game-title">Mycelium<br/>Clepsydra</h1>
            <p class="panel-subtitle">
              Ascend bioluminescent subterranean chambers through living spores and brass water-clock vessels.
            </p>
            <div class="mode-row">
              <button class="mode-btn ${snap.playerCount === 1 ? 'selected' : ''}" data-action="1p">1 Player</button>
              <button class="mode-btn ${snap.playerCount === 2 ? 'selected' : ''}" data-action="2p">2P Co-op</button>
            </div>
            <div class="mode-row">
              <button class="mode-btn ${snap.levelIndex === 0 ? 'selected' : ''}" data-action="lvl0">I · Spore Basin</button>
              <button class="mode-btn ${snap.levelIndex === 1 ? 'selected' : ''}" data-action="lvl1">II · Brass Cistern</button>
            </div>
            <div class="btn-stack">
              <button class="btn-primary" data-action="start">Enter Chamber</button>
            </div>
            <div class="system-chips">
              <span class="chip">Fixed-dt Physics</span>
              <span class="chip">AABB Collisions</span>
              <span class="chip">Multi-Player Ready</span>
              <span class="chip">Level Schema</span>
              <span class="chip">State FSM</span>
            </div>
          </div>
        </div>
      `;
      this.bind('[data-action="start"]', this.actions.onStart);
      this.bind('[data-action="1p"]', () => this.actions.onSetPlayerCount(1));
      this.bind('[data-action="2p"]', () => this.actions.onSetPlayerCount(2));
      this.bind('[data-action="lvl0"]', () => this.actions.onSelectLevel(0));
      this.bind('[data-action="lvl1"]', () => this.actions.onSelectLevel(1));
      return;
    }

    if (snap.state === 'PLAYING') {
      const playersHtml = snap.players
        .map((p) => {
          const pips = Array.from({ length: p.maxHealth }, (_, i) => {
            const cls = [
              'health-pip',
              p.slot > 0 ? 'p2' : '',
              i < p.health ? 'filled' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `<span class="${cls}"></span>`;
          }).join('');
          return `
            <div class="hud-pill">
              <div class="player-badge">
                <span class="player-dot" style="color:${p.palette.cap};background:${p.palette.cap}"></span>
                <span class="hud-label">${p.label}</span>
              </div>
              <div class="health-pips">${pips}</div>
            </div>
          `;
        })
        .join('');

      const controlsText =
        snap.playerCount === 1
          ? `<span><kbd>A/D</kbd>Move</span><span><kbd>Space</kbd>Jump</span><span><kbd>S</kbd>Drop</span><span><kbd>Shift</kbd>Dash</span><span><kbd>R</kbd>Restart</span>`
          : `<span>P1 <kbd>WASD</kbd><kbd>F</kbd></span><span>P2 <kbd>Arrows</kbd><kbd>Enter</kbd></span><span><kbd>R</kbd>Restart</span>`;

      this.root.innerHTML = `
        <div class="hud">
          <div class="hud-top">
            <div class="hud-cluster" data-ref="health">
              ${playersHtml}
              <div class="hud-pill">
                <span class="hud-label">Spores</span>
                <span class="hud-value amber" data-ref="spores">${snap.level.collectedCount} / ${snap.level.totalSpores}</span>
              </div>
            </div>

            <div class="hud-pill">
              <div class="clepsydra-gauge">
                <div class="clepsydra-icon">
                  <div class="clepsydra-fill" data-ref="fill" style="height:100%"></div>
                </div>
                <div class="level-tag">
                  <span class="level-tag-name">${snap.level.def.name}</span>
                  <span class="hud-value cyan" data-ref="timer">${formatTime(snap.runTime)}</span>
                </div>
              </div>
            </div>

            <div class="hud-actions">
              <button class="hud-btn ${snap.playerCount === 2 ? 'active' : ''}" data-action="toggle-p2" title="Toggle 2nd Player (F2)">${snap.playerCount === 2 ? '2P' : '+P2'}</button>
              <button class="hud-btn ${snap.debug ? 'active' : ''}" data-action="debug" title="Toggle Debug Overlay (F3)">F3 DBG</button>
              <button class="hud-btn" data-action="mute">${snap.muted ? 'MUTE' : 'SFX'}</button>
              <button class="hud-btn" data-action="pause">ESC</button>
            </div>
          </div>

          <div class="hud-bottom">
            <div class="controls-bar">${controlsText}</div>
            <div class="state-chip">PLAYING · ${snap.levelIndex + 1}/${snap.levelCount}</div>
          </div>
        </div>
      `;

      this.hudRefs.timer = this.root.querySelector('[data-ref="timer"]') ?? undefined;
      this.hudRefs.spores = this.root.querySelector('[data-ref="spores"]') ?? undefined;
      this.hudRefs.fill = this.root.querySelector('[data-ref="fill"]') ?? undefined;

      this.bind('[data-action="toggle-p2"]', () =>
        this.actions.onSetPlayerCount(snap.playerCount === 1 ? 2 : 1),
      );
      this.bind('[data-action="debug"]', this.actions.onToggleDebug);
      this.bind('[data-action="mute"]', this.actions.onToggleMute);
      this.bind('[data-action="pause"]', this.actions.onResume);
      return;
    }

    if (snap.state === 'PAUSED') {
      this.root.innerHTML = `
        <div class="overlay">
          <div class="panel">
            <div class="panel-eyebrow">${snap.level.def.name}</div>
            <h2 class="panel-title">Paused</h2>
            <p class="panel-subtitle">Chamber simulation suspended.</p>
            <div class="btn-stack">
              <button class="btn-primary" data-action="resume">Resume</button>
              <div class="btn-row">
                <button class="btn-secondary" data-action="restart">Restart</button>
                <button class="btn-secondary" data-action="debug">${snap.debug ? 'Hide Debug' : 'Debug Hitboxes'}</button>
              </div>
              <button class="btn-secondary" data-action="title">Return to Title</button>
            </div>
          </div>
        </div>
      `;
      this.bind('[data-action="resume"]', this.actions.onResume);
      this.bind('[data-action="restart"]', this.actions.onRestart);
      this.bind('[data-action="debug"]', this.actions.onToggleDebug);
      this.bind('[data-action="title"]', this.actions.onReturnTitle);
      return;
    }

    if (snap.state === 'LEVEL_COMPLETE') {
      const hasNext = snap.levelIndex + 1 < snap.levelCount;
      this.root.innerHTML = `
        <div class="overlay">
          <div class="panel">
            <div class="panel-eyebrow">Vessel Attuned</div>
            <h2 class="panel-title">${snap.level.def.name}</h2>
            <p class="panel-subtitle">${snap.level.def.subtitle}</p>
            <div class="stat-grid">
              <div class="stat-box">
                <span class="hud-label">Time</span>
                <span class="hud-value cyan">${formatTime(snap.runTime)}</span>
              </div>
              <div class="stat-box">
                <span class="hud-label">Spores</span>
                <span class="hud-value amber">${snap.level.collectedCount}/${snap.level.totalSpores}</span>
              </div>
              <div class="stat-box">
                <span class="hud-label">Slips</span>
                <span class="hud-value">${snap.totalDeaths}</span>
              </div>
            </div>
            <div class="btn-stack">
              <button class="btn-primary" data-action="next">${hasNext ? 'Next Chamber' : 'Play Again'}</button>
              <div class="btn-row">
                <button class="btn-secondary" data-action="restart">Replay</button>
                <button class="btn-secondary" data-action="title">Title</button>
              </div>
            </div>
          </div>
        </div>
      `;
      this.bind('[data-action="next"]', hasNext ? this.actions.onNextLevel : this.actions.onRestart);
      this.bind('[data-action="restart"]', this.actions.onRestart);
      this.bind('[data-action="title"]', this.actions.onReturnTitle);
      return;
    }

    // GAME_OVER
    this.root.innerHTML = `
      <div class="overlay">
        <div class="panel">
          <div class="panel-eyebrow" style="color:#fb7185">Vitality Depleted</div>
          <h2 class="panel-title">Spore Extinguished</h2>
          <p class="panel-subtitle">The clepsydra resets its sands for another ascent.</p>
          <div class="btn-stack">
            <button class="btn-primary" data-action="restart">Retry Chamber</button>
            <button class="btn-secondary" data-action="title">Return to Title</button>
          </div>
        </div>
      </div>
    `;
    this.bind('[data-action="restart"]', this.actions.onRestart);
    this.bind('[data-action="title"]', this.actions.onReturnTitle);
  }

  private bind(selector: string, handler: () => void): void {
    const el = this.root.querySelector(selector);
    if (el) {
      el.addEventListener('click', handler);
    }
  }
}
