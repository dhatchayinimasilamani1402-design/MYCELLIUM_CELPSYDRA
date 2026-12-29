import type { Rect } from '../core/math';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  glow: boolean;
}

export interface AmbientSpore {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftPhase: number;
  driftAmp: number;
  alpha: number;
  color: string;
}

export class ParticleSystem {
  particles: Particle[] = [];
  ambientSpores: AmbientSpore[] = [];

  seedAmbient(bounds: Rect, count = 55): void {
    const colors = ['#5eead4', '#99f6e4', '#f5b971', '#67e8f9'];
    this.ambientSpores = Array.from({ length: count }, (_, i) => ({
      x: bounds.x + Math.random() * bounds.w,
      y: bounds.y + Math.random() * bounds.h,
      radius: 1.2 + Math.random() * 2.4,
      speedY: -7 - Math.random() * 14,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 8 + Math.random() * 18,
      alpha: 0.18 + Math.random() * 0.42,
      color: colors[i % colors.length],
    }));
  }

  clearDynamic(): void {
    this.particles.length = 0;
  }

  burst(
    x: number,
    y: number,
    count: number,
    opts: {
      color: string;
      speedMin?: number;
      speedMax?: number;
      sizeMin?: number;
      sizeMax?: number;
      lifeMin?: number;
      lifeMax?: number;
      gravity?: number;
      angleCenter?: number;
      angleSpread?: number;
      glow?: boolean;
    },
  ): void {
    const speedMin = opts.speedMin ?? 40;
    const speedMax = opts.speedMax ?? 160;
    const sizeMin = opts.sizeMin ?? 2;
    const sizeMax = opts.sizeMax ?? 5;
    const lifeMin = opts.lifeMin ?? 0.25;
    const lifeMax = opts.lifeMax ?? 0.65;
    const angleCenter = opts.angleCenter ?? -Math.PI * 0.5;
    const angleSpread = opts.angleSpread ?? Math.PI * 2;
    const gravity = opts.gravity ?? 260;

    for (let i = 0; i < count; i++) {
      const angle = angleCenter + (Math.random() - 0.5) * angleSpread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = lifeMin + Math.random() * (lifeMax - lifeMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: opts.color,
        gravity,
        glow: opts.glow ?? true,
      });
    }
  }

  spawnDust(x: number, y: number, color: string, count = 6): void {
    this.burst(x, y, count, {
      color,
      speedMin: 25,
      speedMax: 110,
      sizeMin: 2,
      sizeMax: 4.5,
      lifeMin: 0.2,
      lifeMax: 0.45,
      gravity: 90,
      angleCenter: -Math.PI * 0.5,
      angleSpread: Math.PI * 0.9,
      glow: true,
    });
  }

  update(dt: number, bounds: Rect, time: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-2.8 * dt);
    }

    for (const s of this.ambientSpores) {
      s.y += s.speedY * dt;
      s.x += Math.sin(time * 0.8 + s.driftPhase) * s.driftAmp * dt;
      if (s.y < bounds.y - 10) {
        s.y = bounds.y + bounds.h + 10;
        s.x = bounds.x + Math.random() * bounds.w;
      }
    }
  }
}
