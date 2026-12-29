import { clamp, lerp, type Rect, type Vec2 } from '../core/math';

export class CameraSystem {
  x = 0;
  y = 0;
  viewportWidth = 1280;
  viewportHeight = 720;
  zoom = 1;
  private shakeIntensity = 0;
  private shakeX = 0;
  private shakeY = 0;

  setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    // Keep a consistent logical vertical framing around ~720px across screen sizes
    this.zoom = clamp(Math.min(width / 1180, height / 680), 0.72, 1.35);
  }

  get viewWidth(): number {
    return this.viewportWidth / this.zoom;
  }

  get viewHeight(): number {
    return this.viewportHeight / this.zoom;
  }

  get renderX(): number {
    return this.x + this.shakeX;
  }

  get renderY(): number {
    return this.y + this.shakeY;
  }

  shake(amount: number): void {
    this.shakeIntensity = Math.min(18, Math.max(this.shakeIntensity, amount));
  }

  snapTo(target: Vec2, bounds: Rect): void {
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    this.x = target.x - vw * 0.5;
    this.y = target.y - vh * 0.54;
    this.clampToBounds(bounds);
  }

  follow(target: Vec2, bounds: Rect, dt: number): void {
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    const desiredX = target.x - vw * 0.5;
    const desiredY = target.y - vh * 0.54;
    const smoothing = 1 - Math.exp(-7.5 * dt);

    this.x = lerp(this.x, desiredX, smoothing);
    this.y = lerp(this.y, desiredY, smoothing);
    this.clampToBounds(bounds);

    // Decay screen shake
    if (this.shakeIntensity > 0.05) {
      this.shakeX = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.shakeY = (Math.random() * 2 - 1) * this.shakeIntensity;
      this.shakeIntensity *= Math.exp(-16 * dt);
    } else {
      this.shakeIntensity = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  private clampToBounds(bounds: Rect): void {
    const vw = this.viewWidth;
    const vh = this.viewHeight;

    if (vw >= bounds.w) {
      this.x = bounds.x - (vw - bounds.w) * 0.5;
    } else {
      this.x = clamp(this.x, bounds.x, bounds.x + bounds.w - vw);
    }

    if (vh >= bounds.h) {
      this.y = bounds.y - (vh - bounds.h) * 0.5;
    } else {
      this.y = clamp(this.y, bounds.y, bounds.y + bounds.h - vh);
    }
  }
}
