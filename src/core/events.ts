export type GameEventMap = {
  'state:changed': { from: string; to: string };
  'player:jump': { playerId: string; x: number; y: number; wallJump: boolean; color: string };
  'player:land': { playerId: string; x: number; y: number; impactSpeed: number; color: string };
  'player:dash': { playerId: string; x: number; y: number; dir: number; color: string };
  'player:bounce': { playerId: string; x: number; y: number; power: number };
  'player:hurt': { playerId: string; x: number; y: number; health: number; hazardKind: string };
  'player:respawn': { playerId: string; x: number; y: number; color: string };
  'collectible:picked': { playerId: string; x: number; y: number; value: number; total: number; max: number };
  'checkpoint:activated': { checkpointId: string; x: number; y: number; label?: string };
  'level:loaded': { levelId: string; index: number; name: string };
  'level:completed': { levelId: string; time: number; spores: number; maxSpores: number; deaths: number };
  'players:changed': { count: number };
  'debug:toggled': { enabled: boolean };
};

type Listener<T> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  on<K extends keyof GameEventMap>(event: K, listener: Listener<GameEventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => this.off(event, listener);
  }

  off<K extends keyof GameEventMap>(event: K, listener: Listener<GameEventMap[K]>): void {
    this.listeners.get(event)?.delete(listener as Listener<never>);
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<GameEventMap[K]>)(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
