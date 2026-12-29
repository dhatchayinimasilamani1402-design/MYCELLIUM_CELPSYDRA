import { formatTime } from '../core/math';
import type { GameStateId } from '../core/state';
import { LEVELS } from '../levels';
import type { LevelInstance } from '../systems/level';
import type { PlayerEntity } from '../systems/player';

export type MenuPanel = 'home' | 'levels' | 'instructions' | 'sound';

export interface UISnapshot {
  state: GameStateId;
  level: LevelInstance;
  levelIndex: number;
  levelCount: number;
  unlockedLevel: number;
  players: PlayerEntity[];
  playerCount: number;
  debug: boolean;
  muted: boolean;
  volume: number;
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
  onSetVolume: (volume: number) => void;
  onTestSound: () => void;
  onUiClick: () => void;
}

export class HudOverlay {
  private root: HTMLElement;
  private actions: UIActions;
  private lastStructureKey = '';
  private menuPanel: MenuPanel = 'home';
  private lastSnap: UISnapshot | null = null;
  private hudRefs: {
    timer?: HTMLElement;
    fill?: HTMLElement;
    spores?: HTMLElement;
  } = {};

  constructor(root: HTMLElement, actions: UIActions) {
    this.root = root;
    this.actions = actions;
  }

  get activeMenuPanel(): MenuPanel {
    return this.menuPanel;
  }

  setMenuPanel(panel: MenuPanel): void {
    this.menuPanel = panel;
    this.lastStructureKey = '';
    if (this.lastSnap) {
      this.sync(this.lastSnap);
    }
  }

  sync(snap: UISnapshot): void {
    this.lastSnap = snap;
    if (snap.state !== 'TITLE') {
      this.menuPanel = 'home';
    }

    const key = [
      snap.state,
      snap.state === 'TITLE' ? this.menuPanel : '',
      snap.level.def.id,
      snap.unlockedLevel,
      snap.playerCount,
      snap.players.map((p) => `${p.health}/${p.maxHealth}`).join(','),
      snap.debug ? 1 : 0,
      snap.muted ? 1 : 0,
      Math.round(snap.volume * 100),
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
        const pct =
          snap.level.totalSpores > 0
            ? (snap.level.collectedCount / snap.level.totalSpores) * 100
            : 100;
        this.hudRefs.fill.style.height = `${pct.toFixed(1)}%`;
      }
    }
  }

  private renderStructure(snap: UISnapshot): void {
    this.hudRefs = {};

    if (snap.state === 'TITLE') {
      this.renderTitleMenu(snap);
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
            <div class="hud-cluster">
              ${playersHtml}
              <div class="hud-pill">
                <span class="hud-label">Shards</span>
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
          <div class="panel bronze-panel">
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
      const eyebrow = hasNext ? 'Chamber Complete' : 'All Chambers Cleared';
      const title = hasNext ? snap.level.def.name : 'Final Victory!';
      const sub = hasNext
        ? snap.level.def.subtitle
        : 'You mastered the Mycelium Clepsydra and restored all five vessels.';
      this.root.innerHTML = `
        <div class="overlay">
          <div class="panel bronze-panel">
            <div class="panel-eyebrow">${eyebrow}</div>
            <h2 class="panel-title">${title}</h2>
            <p class="panel-subtitle">${sub}</p>
            <div class="stat-grid">
              <div class="stat-box">
                <span class="hud-label">Time</span>
                <span class="hud-value cyan">${formatTime(snap.runTime)}</span>
              </div>
              <div class="stat-box">
                <span class="hud-label">Shards</span>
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
                <button class="btn-secondary" data-action="title">Level Select</button>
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
        <div class="panel bronze-panel">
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

  private renderTitleMenu(snap: UISnapshot): void {
    const selectedLevel = LEVELS[snap.levelIndex];
    const soundLabel = snap.muted ? 'Sound: Off' : `Sound: ${Math.round(snap.volume * 100)}%`;

    if (this.menuPanel === 'levels') {
      const cardsHtml = LEVELS.map((lvl, idx) => {
        const locked = idx > snap.unlockedLevel;
        const badge = locked
          ? 'Locked'
          : `${lvl.collectibles.length} Shards · ${lvl.targetTime}s`;
        return `
          <button
            class="level-card ${idx === snap.levelIndex ? 'selected' : ''} ${locked ? 'locked' : ''}"
            data-level="${idx}"
            ${locked ? 'disabled' : ''}
          >
            <div class="level-card-top">
              <span class="level-card-num">Chamber ${idx + 1}</span>
              <span class="level-card-badge">${badge}</span>
            </div>
            <div class="level-card-name">${lvl.name}</div>
            <div class="level-card-sub">${locked ? `Complete Chamber ${idx} to unlock` : lvl.subtitle}</div>
          </button>
        `;
      }).join('');

      this.root.innerHTML = `
        <div class="overlay title-overlay">
          <div class="panel bronze-panel wide-panel">
            <div class="bronze-divider"><span></span><i class="diamond"></i><span></span></div>
            <div class="panel-eyebrow">Choose Your Descent</div>
            <h2 class="panel-title">Level Selection</h2>
            <div class="level-grid">${cardsHtml}</div>
            <div class="btn-row" style="margin-top:20px;">
              <button class="btn-secondary" data-action="back">Back</button>
              <button class="btn-primary" data-action="start">Play Selected</button>
            </div>
          </div>
        </div>
      `;
      LEVELS.forEach((_, idx) => {
        if (idx > snap.unlockedLevel) return;
        this.bind(`[data-level="${idx}"]`, () => {
          this.actions.onUiClick();
          this.actions.onSelectLevel(idx);
        });
      });
      this.bind('[data-action="back"]', () => {
        this.actions.onUiClick();
        this.setMenuPanel('home');
      });
      this.bind('[data-action="start"]', () => {
        this.actions.onUiClick();
        this.actions.onStart();
      });
      return;
    }

    if (this.menuPanel === 'instructions') {
      this.root.innerHTML = `
        <div class="overlay title-overlay">
          <div class="panel bronze-panel wide-panel">
            <div class="bronze-divider"><span></span><i class="diamond"></i><span></span></div>
            <div class="panel-eyebrow">Field Guide</div>
            <h2 class="panel-title">Instructions</h2>
            <div class="instr-grid">
              <div class="instr-card">
                <div class="instr-heading">Solo Controls (1P)</div>
                <div class="instr-row"><kbd>A / D</kbd> or <kbd>← / →</kbd><span>Move</span></div>
                <div class="instr-row"><kbd>Space</kbd> / <kbd>W</kbd><span>Jump &amp; Wall-Jump</span></div>
                <div class="instr-row"><kbd>S</kbd> / <kbd>↓</kbd><span>Drop Through Ledge</span></div>
                <div class="instr-row"><kbd>Shift</kbd><span>Spore Dash</span></div>
              </div>
              <div class="instr-card">
                <div class="instr-heading">Co-op &amp; Shortcuts</div>
                <div class="instr-row"><kbd>P1</kbd><span>WASD + F (Dash)</span></div>
                <div class="instr-row"><kbd>P2</kbd><span>Arrows + Enter (Dash)</span></div>
                <div class="instr-row"><kbd>F2</kbd><span>Toggle 2nd Player</span></div>
                <div class="instr-row"><kbd>F3</kbd><span>Debug Hitboxes &amp; Telemetry</span></div>
              </div>
            </div>
            <p class="instr-note">
              Gather glowing spores, trigger bronze clepsydra checkpoints, bounce off amber fungal caps, and reach the sanctuary vessel while avoiding thorny hazards.
            </p>
            <div class="btn-row">
              <button class="btn-secondary" data-action="back">Back to Menu</button>
              <button class="btn-primary" data-action="start">Play Now</button>
            </div>
          </div>
        </div>
      `;
      this.bind('[data-action="back"]', () => {
        this.actions.onUiClick();
        this.setMenuPanel('home');
      });
      this.bind('[data-action="start"]', () => {
        this.actions.onUiClick();
        this.actions.onStart();
      });
      return;
    }

    if (this.menuPanel === 'sound') {
      const volPct = Math.round(snap.volume * 100);
      this.root.innerHTML = `
        <div class="overlay title-overlay">
          <div class="panel bronze-panel">
            <div class="bronze-divider"><span></span><i class="diamond"></i><span></span></div>
            <div class="panel-eyebrow">Acoustic Chambers</div>
            <h2 class="panel-title">Sound Controls</h2>
            <p class="panel-subtitle">Tune procedural chimes and cavern feedback.</p>
            <div class="sound-box">
              <div class="sound-row">
                <span class="hud-label">Master Output</span>
                <button class="mode-btn ${snap.muted ? '' : 'selected'}" data-action="mute">
                  ${snap.muted ? 'Muted' : 'Enabled'}
                </button>
              </div>
              <div class="sound-slider-wrap">
                <div class="sound-slider-header">
                  <span class="hud-label">Volume</span>
                  <span class="hud-value cyan" data-ref="vol-label">${volPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value="${volPct}"
                  class="bronze-slider"
                  data-ref="vol-slider"
                  aria-label="Master volume"
                />
              </div>
              <button class="btn-secondary" data-action="test-sound">Test Chime</button>
            </div>
            <div class="btn-row" style="margin-top:20px;">
              <button class="btn-primary" data-action="back">Done</button>
            </div>
          </div>
        </div>
      `;
      this.bind('[data-action="mute"]', () => {
        this.actions.onToggleMute();
      });
      this.bind('[data-action="test-sound"]', () => {
        this.actions.onTestSound();
      });
      this.bind('[data-action="back"]', () => {
        this.actions.onUiClick();
        this.setMenuPanel('home');
      });

      const slider = this.root.querySelector('[data-ref="vol-slider"]') as HTMLInputElement | null;
      const label = this.root.querySelector('[data-ref="vol-label"]');
      if (slider) {
        slider.addEventListener('input', () => {
          const v = Number(slider.value);
          if (label) label.textContent = `${v}%`;
          this.actions.onSetVolume(v / 100);
        });
      }
      return;
    }

    // Main Menu ('home')
    this.root.innerHTML = `
      <div class="overlay title-overlay">
        <div class="panel bronze-panel menu-panel">
          <div class="bronze-divider"><span></span><i class="diamond"></i><span></span></div>
          <div class="panel-eyebrow">Underground Clockwork Platformer</div>
          <h1 class="game-title">Mycelium<br/>Clepsydra</h1>
          <div class="selected-chamber-pill">
            <span class="dot"></span>
            Chamber ${snap.levelIndex + 1} · ${selectedLevel.name}
          </div>

          <div class="mode-row">
            <button class="mode-btn ${snap.playerCount === 1 ? 'selected' : ''}" data-action="1p">1 Player</button>
            <button class="mode-btn ${snap.playerCount === 2 ? 'selected' : ''}" data-action="2p">2P Co-op</button>
          </div>

          <div class="menu-btn-stack">
            <button class="btn-primary menu-play-btn" data-action="start">Play</button>
            <button class="btn-menu" data-action="levels">Level Selection</button>
            <button class="btn-menu" data-action="instructions">Instructions</button>
            <button class="btn-menu" data-action="sound">${soundLabel}</button>
          </div>

          <div class="bronze-divider bottom-divider"><span></span><i class="diamond"></i><span></span></div>
          <div class="menu-footer">
            <span>Phase 2 · Bioluminescent Menu</span>
          </div>
        </div>
      </div>
    `;

    this.bind('[data-action="start"]', () => {
      this.actions.onUiClick();
      this.actions.onStart();
    });
    this.bind('[data-action="1p"]', () => {
      this.actions.onUiClick();
      this.actions.onSetPlayerCount(1);
    });
    this.bind('[data-action="2p"]', () => {
      this.actions.onUiClick();
      this.actions.onSetPlayerCount(2);
    });
    this.bind('[data-action="levels"]', () => {
      this.actions.onUiClick();
      this.setMenuPanel('levels');
    });
    this.bind('[data-action="instructions"]', () => {
      this.actions.onUiClick();
      this.setMenuPanel('instructions');
    });
    this.bind('[data-action="sound"]', () => {
      this.actions.onUiClick();
      this.setMenuPanel('sound');
    });
  }

  private bind(selector: string, handler: () => void): void {
    const el = this.root.querySelector(selector);
    if (el) {
      el.addEventListener('click', handler);
    }
  }
}
