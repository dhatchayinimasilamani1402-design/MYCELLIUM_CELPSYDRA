import './style.css';
import { GameEngine } from './core/engine';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const uiRoot = document.getElementById('ui-root') as HTMLElement | null;

if (!canvas || !uiRoot) {
  throw new Error('Missing #game-canvas or #ui-root mount elements');
}

const engine = new GameEngine(canvas, uiRoot);
engine.start();

// Expose clean inspection hook for debugging in DevTools
(window as unknown as { __MC_ENGINE__?: GameEngine }).__MC_ENGINE__ = engine;
