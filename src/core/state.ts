export type GameStateId =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export interface GameStateCallbacks {
  onEnter?: (from: GameStateId) => void;
  onExit?: (to: GameStateId) => void;
  onFixedUpdate?: (dt: number) => void;
  onRender?: (alpha: number) => void;
}

const ALLOWED_TRANSITIONS: Record<GameStateId, GameStateId[]> = {
  TITLE: ['PLAYING'],
  PLAYING: ['PAUSED', 'LEVEL_COMPLETE', 'GAME_OVER', 'TITLE'],
  PAUSED: ['PLAYING', 'TITLE'],
  LEVEL_COMPLETE: ['PLAYING', 'TITLE'],
  GAME_OVER: ['PLAYING', 'TITLE'],
};

export class GameStateMachine {
  private current: GameStateId = 'TITLE';
  private elapsedInState = 0;
  private handlers = new Map<GameStateId, GameStateCallbacks>();
  private onTransitionCallback?: (from: GameStateId, to: GameStateId) => void;

  constructor(initial: GameStateId = 'TITLE') {
    this.current = initial;
  }

  register(state: GameStateId, callbacks: GameStateCallbacks): void {
    this.handlers.set(state, callbacks);
  }

  onTransition(cb: (from: GameStateId, to: GameStateId) => void): void {
    this.onTransitionCallback = cb;
  }

  get state(): GameStateId {
    return this.current;
  }

  get timeInState(): number {
    return this.elapsedInState;
  }

  canTransition(next: GameStateId): boolean {
    if (next === this.current) return false;
    return ALLOWED_TRANSITIONS[this.current].includes(next);
  }

  transition(next: GameStateId, force = false): boolean {
    if (next === this.current) return false;
    if (!force && !this.canTransition(next)) {
      console.warn(`Invalid state transition: ${this.current} -> ${next}`);
      return false;
    }

    const prev = this.current;
    this.handlers.get(prev)?.onExit?.(next);
    this.current = next;
    this.elapsedInState = 0;
    this.handlers.get(next)?.onEnter?.(prev);
    this.onTransitionCallback?.(prev, next);
    return true;
  }

  fixedUpdate(dt: number): void {
    this.elapsedInState += dt;
    this.handlers.get(this.current)?.onFixedUpdate?.(dt);
  }

  render(alpha: number): void {
    this.handlers.get(this.current)?.onRender?.(alpha);
  }
}
