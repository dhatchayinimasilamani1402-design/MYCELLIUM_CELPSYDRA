export interface LoopMetrics {
  fps: number;
  ups: number;
  frameMs: number;
  accumulator: number;
  alpha: number;
}

export class FixedTimestepLoop {
  readonly fixedDt: number;
  readonly maxFrameDt: number;

  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private running = false;

  private fpsCounter = 0;
  private upsCounter = 0;
  private metricTimer = 0;

  readonly metrics: LoopMetrics = {
    fps: 60,
    ups: 60,
    frameMs: 16.6,
    accumulator: 0,
    alpha: 0,
  };

  private readonly onFixedUpdate: (dt: number) => void;
  private readonly onRender: (alpha: number) => void;

  constructor(
    onFixedUpdate: (dt: number) => void,
    onRender: (alpha: number) => void,
    fixedHz = 60,
    maxFrameDt = 0.05,
  ) {
    this.fixedDt = 1 / fixedHz;
    this.maxFrameDt = maxFrameDt;
    this.onFixedUpdate = onFixedUpdate;
    this.onRender = onRender;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    if (!this.running) return;

    const rawMs = now - this.lastTime;
    this.lastTime = now;
    const frameDt = Math.min(Math.max(rawMs / 1000, 0), this.maxFrameDt);

    this.metrics.frameMs = rawMs;
    this.accumulator += frameDt;

    let steps = 0;
    const maxSteps = 5;
    while (this.accumulator >= this.fixedDt && steps < maxSteps) {
      this.onFixedUpdate(this.fixedDt);
      this.accumulator -= this.fixedDt;
      this.upsCounter++;
      steps++;
    }

    // Clamp excess accumulator after massive frame hitch
    if (steps >= maxSteps) {
      this.accumulator = 0;
    }

    const alpha = this.accumulator / this.fixedDt;
    this.metrics.accumulator = this.accumulator;
    this.metrics.alpha = alpha;

    this.onRender(alpha);
    this.fpsCounter++;

    this.metricTimer += frameDt;
    if (this.metricTimer >= 0.5) {
      this.metrics.fps = Math.round(this.fpsCounter / this.metricTimer);
      this.metrics.ups = Math.round(this.upsCounter / this.metricTimer);
      this.fpsCounter = 0;
      this.upsCounter = 0;
      this.metricTimer = 0;
    }

    this.rafId = requestAnimationFrame(this.tick);
  };
}
