import type { LoopMetrics } from '../core/loop';
import type { GameStateId } from '../core/state';
import type { CameraSystem } from './camera';
import type {
  BouncePadCollider,
  CollisionContact,
  HazardCollider,
  MovingPlatformCollider,
  OneWayCollider,
  SolidCollider,
} from './collision';
import type {
  CheckpointState,
  CollectibleState,
  DecorationDef,
  LevelInstance,
} from './level';
import type { ParticleSystem } from './particles';
import { getInterpolatedPos } from './physics';
import type { PlayerEntity } from './player';
import { MenuBackdrop } from '../ui/menuBackdrop';

export interface RenderContextData {
  level: LevelInstance;
  players: PlayerEntity[];
  camera: CameraSystem;
  particles: ParticleSystem;
  contacts: CollisionContact[];
  alpha: number;
  time: number;
  debug: boolean;
  gameState: GameStateId;
  metrics: LoopMetrics;
  mouseX: number;
  mouseY: number;
}

export class RendererSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private menuBackdrop = new MenuBackdrop();
  private dpr = 1;
  private width = 1280;
  private height = 720;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to acquire 2D rendering context');
    this.ctx = ctx;
  }

  resize(): { width: number; height: number } {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    return { width: this.width, height: this.height };
  }

  render(data: RenderContextData): void {
    const ctx = this.ctx;
    const { level, camera, alpha, time, debug } = data;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Dedicated underground fungal + bronze clockwork backdrop on Title Screen
    if (data.gameState === 'TITLE') {
      this.menuBackdrop.render(ctx, this.width, this.height, time, data.mouseX, data.mouseY);
      this.drawVignette(ctx);
      ctx.restore();
      return;
    }

    // 1. Subterranean background gradient & parallax silhouettes
    this.drawBackdrop(ctx, level, camera, time);

    // 2. Enter world space
    ctx.save();
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.renderX, -camera.renderY);

    // Background architectural decorations (clepsydra columns, arches, lanterns)
    for (const dec of level.def.decorations) {
      this.drawDecoration(ctx, dec, time, level.def.targetTime, level.elapsedTime);
    }

    // World-space diegetic signifier hints
    this.drawWorldHints(ctx, level, time);

    // Ambient floating spore motes
    this.drawAmbientSpores(ctx, data.particles, time);

    // Moving platform rail tracks (so players can read motion paths!)
    for (const m of level.world.movingPlatforms) {
      this.drawMovingTrack(ctx, m);
    }

    // Solid platforms
    for (const s of level.world.solids) {
      this.drawSolid(ctx, s, time);
    }

    // One-way mycelium / brass shelves
    for (const p of level.world.oneWayPlatforms) {
      this.drawOneWay(ctx, p, time);
    }

    // Moving brass platforms
    for (const m of level.world.movingPlatforms) {
      this.drawMovingPlatform(ctx, m, time);
    }

    // Bounce fungal caps
    for (const pad of level.world.bouncePads) {
      this.drawBouncePad(ctx, pad, time);
    }

    // Hazards (thorns / glowing acid cistern)
    for (const h of level.world.hazards) {
      this.drawHazard(ctx, h, time);
    }

    // Rotating bronze wheel obstacles
    if (level.world.wheels) {
      for (const w of level.world.wheels) {
        this.drawWheelObstacle(ctx, w);
      }
    }

    // Colour barriers (continuously cycling RED -> AMBER -> CYAN gates)
    if (level.world.barriers) {
      for (const bar of level.world.barriers) {
        const phaseColor =
          bar.phase === 'red'
            ? '#fb7185'
            : bar.phase === 'amber'
              ? '#fbbf24'
              : '#38bdf8';
        const phaseRgb =
          bar.phase === 'red'
            ? '251, 113, 133'
            : bar.phase === 'amber'
              ? '251, 191, 36'
              : '56, 189, 248';
        const pulse =
          bar.phase === 'amber'
            ? 0.65 + Math.sin(time * 12) * 0.3
            : 0.55 + Math.sin(time * 3.5 + bar.x * 0.05) * 0.2;

        ctx.save();
        // Soft glowing aura around the gate
        const gx = bar.x + bar.w * 0.5;
        const gy = bar.y + bar.h * 0.5;
        const aura = ctx.createRadialGradient(gx, gy, 4, gx, gy, bar.h * 0.72);
        aura.addColorStop(0, `rgba(${phaseRgb}, ${(bar.open ? 0.18 : 0.34).toFixed(2)})`);
        aura.addColorStop(1, `rgba(${phaseRgb}, 0)`);
        ctx.fillStyle = aura;
        ctx.fillRect(bar.x - 36, bar.y - 20, bar.w + 72, bar.h + 40);

        if (bar.open) {
          ctx.fillStyle = `rgba(${phaseRgb}, 0.14)`;
          ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
          ctx.strokeStyle = phaseColor;
          ctx.setLineDash([5, 5]);
        } else {
          ctx.fillStyle = `rgba(${phaseRgb}, ${(0.42 + pulse * 0.35).toFixed(2)})`;
          ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
          ctx.strokeStyle = phaseColor;
        }
        ctx.lineWidth = 2;
        ctx.strokeRect(bar.x, bar.y, bar.w, bar.h);
        ctx.setLineDash([]);

        // Bronze top/bottom emitter caps
        ctx.fillStyle = '#c99755';
        ctx.fillRect(bar.x - 3, bar.y, bar.w + 6, 8);
        ctx.fillRect(bar.x - 3, bar.y + bar.h - 8, bar.w + 6, 8);
        ctx.restore();
      }
    }

    // Water vessel landmark — fills up as yellow shards are collected
    if (level.def.waterVessel) {
      const fillRatio =
        level.totalSpores > 0 ? level.collectedCount / level.totalSpores : 1;
      this.drawWaterVessel(ctx, level.def.waterVessel, time, fillRatio);
    }

    // Checkpoints (clepsydra shrines)
    for (const cp of level.checkpoints) {
      this.drawCheckpoint(ctx, cp, time);
    }

    // Exit clepsydra sanctuary vessel
    this.drawExitVessel(ctx, level.exit, time, level.collectedCount, level.totalSpores);

    // Collectible spore orbs
    for (const c of level.collectibles) {
      if (!c.collected) {
        this.drawCollectible(ctx, c, time);
      }
    }

    // Players
    for (const p of data.players) {
      this.drawPlayer(ctx, p, alpha, time);
    }

    // Dynamic particles (additive glow)
    this.drawParticles(ctx, data.particles);

    // Debug geometry overlay in world space
    if (debug) {
      this.drawDebugWorld(ctx, data);
    }

    ctx.restore();

    // 3. Soft vignette for cinematic subterranean framing
    this.drawVignette(ctx);

    // 4. Debug telemetry panel in screen space
    if (debug) {
      this.drawDebugTelemetry(ctx, data);
    }

    ctx.restore();
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    level: LevelInstance,
    camera: CameraSystem,
    time: number,
  ): void {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, level.def.theme.skyTop);
    grad.addColorStop(0.6, level.def.theme.skyBottom);
    grad.addColorStop(1, '#040a0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Distant bioluminescent halo pools
    const glowX = this.width * 0.52 - camera.renderX * 0.06;
    const glowY = this.height * 0.36;
    const halo = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, this.width * 0.55);
    halo.addColorStop(0, 'rgba(45, 212, 191, 0.12)');
    halo.addColorStop(0.45, 'rgba(13, 148, 136, 0.055)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle animated distant bronze clockwork gear silhouettes
    ctx.save();
    ctx.globalAlpha = 0.08;
    const gearOffset = -(camera.renderX * 0.08) % 620;
    for (let x = gearOffset - 310; x < this.width + 620; x += 620) {
      this.drawMiniGear(ctx, x + 220, this.height * 0.32, 95, 14, time * 0.08);
      this.drawMiniGear(ctx, x + 345, this.height * 0.22, 62, 10, -time * 0.12);
    }
    ctx.restore();

    // Far parallax cavern pillars
    ctx.save();
    const farOffset = -(camera.renderX * 0.12) % 340;
    ctx.fillStyle = 'rgba(4, 12, 18, 0.65)';
    for (let x = farOffset - 340; x < this.width + 340; x += 340) {
      ctx.beginPath();
      ctx.moveTo(x + 40, 0);
      ctx.lineTo(x + 125, 0);
      ctx.lineTo(x + 102, this.height);
      ctx.lineTo(x + 62, this.height);
      ctx.closePath();
      ctx.fill();

      // Subtle vertical water sheen on pillar
      ctx.fillStyle = 'rgba(94, 234, 212, 0.03)';
      ctx.fillRect(x + 80, 0, 4, this.height);
      ctx.fillStyle = 'rgba(4, 12, 18, 0.65)';
    }
    ctx.restore();

    // Mid parallax curved mycelium roots / hyphae silhouettes
    ctx.save();
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.07)';
    ctx.lineWidth = 2;
    const midOffset = -(camera.renderX * 0.25) % 480;
    for (let x = midOffset - 480; x < this.width + 480; x += 480) {
      const sway = Math.sin(time * 0.4 + x * 0.01) * 14;
      ctx.beginPath();
      ctx.moveTo(x + 120, 0);
      ctx.bezierCurveTo(x + 90 + sway, this.height * 0.35, x + 210 - sway, this.height * 0.55, x + 160, this.height);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDecoration(
    ctx: CanvasRenderingContext2D,
    dec: DecorationDef,
    time: number,
    targetTime: number,
    elapsed: number,
  ): void {
    ctx.save();
    if (dec.kind === 'clepsydraColumn') {
      const w = dec.w ?? 96;
      const h = dec.h ?? 500;
      const cx = dec.x;
      const topY = dec.y;

      // Brass frame caps
      ctx.fillStyle = '#3b2c1a';
      ctx.fillRect(cx - w * 0.52, topY, w * 1.04, 18);
      ctx.fillRect(cx - w * 0.52, topY + h - 18, w * 1.04, 18);

      // Translucent glass column
      const glassGrad = ctx.createLinearGradient(cx - w * 0.4, topY, cx + w * 0.4, topY);
      glassGrad.addColorStop(0, 'rgba(94, 234, 212, 0.14)');
      glassGrad.addColorStop(0.5, 'rgba(13, 38, 48, 0.32)');
      glassGrad.addColorStop(1, 'rgba(94, 234, 212, 0.09)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(cx - w * 0.38, topY + 18, w * 0.76, h - 36);

      // Slowly draining bioluminescent water column inside
      const ratio = 0.25 + 0.65 * Math.max(0.15, 1 - (elapsed % (targetTime * 1.5)) / (targetTime * 1.5));
      const fillH = (h - 46) * ratio;
      const fillY = topY + h - 22 - fillH;
      const waterGrad = ctx.createLinearGradient(cx, fillY, cx, topY + h - 22);
      waterGrad.addColorStop(0, 'rgba(103, 232, 249, 0.24)');
      waterGrad.addColorStop(1, 'rgba(13, 148, 136, 0.10)');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(cx - w * 0.34, fillY, w * 0.68, fillH);

      // Falling water drop tick inside glass
      const dropProgress = (time * 0.75 + dec.x * 0.01) % 1;
      const dropY = topY + 26 + dropProgress * Math.max(20, fillY - topY - 26);
      ctx.fillStyle = 'rgba(153, 246, 228, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, dropY, 2.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Measurement tick marks
      ctx.strokeStyle = 'rgba(201, 151, 85, 0.35)';
      ctx.lineWidth = 1.5;
      for (let ty = topY + 48; ty < topY + h - 36; ty += 38) {
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.38, ty);
        ctx.lineTo(cx - w * 0.2, ty);
        ctx.moveTo(cx + w * 0.2, ty);
        ctx.lineTo(cx + w * 0.38, ty);
        ctx.stroke();
      }
    } else if (dec.kind === 'arch') {
      const w = dec.w ?? 240;
      const h = dec.h ?? 360;
      ctx.strokeStyle = 'rgba(28, 49, 58, 0.75)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(dec.x, dec.y + h);
      ctx.lineTo(dec.x, dec.y + w * 0.45);
      ctx.arc(dec.x + w * 0.5, dec.y + w * 0.45, w * 0.5, Math.PI, 0, false);
      ctx.lineTo(dec.x + w, dec.y + h);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(201, 151, 85, 0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (dec.kind === 'pillar') {
      const w = dec.w ?? 64;
      const h = dec.h ?? 480;
      ctx.fillStyle = 'rgba(13, 27, 35, 0.72)';
      ctx.fillRect(dec.x, dec.y, w, h);
      ctx.fillStyle = 'rgba(201, 151, 85, 0.16)';
      ctx.fillRect(dec.x, dec.y, 4, h);
      ctx.fillRect(dec.x + w - 4, dec.y, 4, h);
    } else if (dec.kind === 'mushroomCluster') {
      const s = dec.scale ?? 1;
      const drawShroom = (ox: number, h: number, capW: number, glow: string) => {
        ctx.strokeStyle = '#628582';
        ctx.lineWidth = 3.5 * s;
        ctx.beginPath();
        ctx.moveTo(dec.x + ox * s, dec.y);
        ctx.quadraticCurveTo(dec.x + ox * s - 4 * s, dec.y - h * 0.5 * s, dec.x + ox * s, dec.y - h * s);
        ctx.stroke();

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(dec.x + ox * s, dec.y - h * s, capW * s, capW * 0.48 * s, 0, Math.PI, 0);
        ctx.fill();
      };
      drawShroom(-14, 24, 11, 'rgba(94, 234, 212, 0.55)');
      drawShroom(4, 34, 15, 'rgba(103, 232, 249, 0.6)');
      drawShroom(20, 18, 9, 'rgba(245, 185, 113, 0.5)');
    } else if (dec.kind === 'hangingLantern') {
      const h = dec.h ?? 150;
      const sway = Math.sin(time * 1.1 + dec.x * 0.02) * 7;
      const bx = dec.x + sway;
      const by = dec.y + h;

      ctx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dec.x, dec.y - 60);
      ctx.quadraticCurveTo(dec.x + sway * 0.4, dec.y + h * 0.5, bx, by);
      ctx.stroke();

      const halo = ctx.createRadialGradient(bx, by, 2, bx, by, 44);
      halo.addColorStop(0, 'rgba(245, 185, 113, 0.32)');
      halo.addColorStop(0.45, 'rgba(94, 234, 212, 0.12)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (dec.kind === 'vein') {
      const w = dec.w ?? 180;
      const pulse = 0.22 + Math.sin(time * 2.1 + dec.x * 0.02) * 0.08;
      ctx.strokeStyle = `rgba(94, 234, 212, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dec.x, dec.y + 4);
      ctx.bezierCurveTo(dec.x + w * 0.3, dec.y + 42, dec.x + w * 0.65, dec.y + 18, dec.x + w, dec.y + 62);
      ctx.stroke();
    } else if (dec.kind === 'gear') {
      const r = (dec.w ?? 72) * 0.5;
      const speed = dec.speed ?? 0.25;
      ctx.save();
      ctx.globalAlpha = 0.52;
      this.drawMiniGear(ctx, dec.x, dec.y, r, Math.max(8, Math.round(r / 5.5)), time * speed);
      ctx.restore();
    } else if (dec.kind === 'rootCurtain') {
      const w = dec.w ?? 160;
      const h = dec.h ?? 180;
      const count = Math.max(3, Math.floor(w / 28));
      ctx.save();
      for (let i = 0; i < count; i++) {
        const rx = dec.x + (i / (count - 1 || 1)) * w;
        const rootLen = h * (0.55 + 0.45 * Math.sin(i * 2.3 + dec.x * 0.01) ** 2);
        const sway = Math.sin(time * 0.9 + i * 1.1 + dec.x * 0.01) * 8;
        ctx.strokeStyle = 'rgba(18, 48, 56, 0.85)';
        ctx.lineWidth = 2.8 + (i % 2) * 1.2;
        ctx.beginPath();
        ctx.moveTo(rx, dec.y);
        ctx.quadraticCurveTo(rx + sway * 0.5, dec.y + rootLen * 0.5, rx + sway, dec.y + rootLen);
        ctx.stroke();

        // Bioluminescent root tip spore
        ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 185, 113, 0.55)' : 'rgba(94, 234, 212, 0.52)';
        ctx.beginPath();
        ctx.arc(rx + sway, dec.y + rootLen, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (dec.kind === 'hyphaeWeb') {
      const w = dec.w ?? 220;
      const h = dec.h ?? 140;
      const pulse = 0.16 + Math.sin(time * 1.8 + dec.x * 0.01) * 0.07;
      ctx.save();
      ctx.strokeStyle = `rgba(94, 234, 212, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      const nodes = [
        [dec.x, dec.y + h * 0.3],
        [dec.x + w * 0.28, dec.y + h * 0.12],
        [dec.x + w * 0.52, dec.y + h * 0.48],
        [dec.x + w * 0.78, dec.y + h * 0.2],
        [dec.x + w, dec.y + h * 0.55],
        [dec.x + w * 0.25, dec.y + h * 0.82],
        [dec.x + w * 0.7, dec.y + h * 0.85],
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 2], [2, 6], [6, 4], [1, 3],
      ];
      for (const [a, b] of edges) {
        const na = nodes[a];
        const nb = nodes[b];
        ctx.beginPath();
        ctx.moveTo(na[0], na[1]);
        ctx.lineTo(nb[0], nb[1]);
        ctx.stroke();

        // Traveling energy pulse dot along hyphae strand
        const t = (time * 0.38 + a * 0.21 + dec.x * 0.002) % 1;
        const px = na[0] + (nb[0] - na[0]) * t;
        const py = na[1] + (nb[1] - na[1]) * t;
        ctx.fillStyle = 'rgba(153, 246, 228, 0.55)';
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (dec.kind === 'pipe') {
      const w = dec.w ?? 24;
      const h = dec.h ?? 220;
      ctx.save();
      const pipeGrad = ctx.createLinearGradient(dec.x, dec.y, dec.x + w, dec.y);
      pipeGrad.addColorStop(0, '#3a2614');
      pipeGrad.addColorStop(0.45, '#8c6131');
      pipeGrad.addColorStop(0.75, '#593b1d');
      pipeGrad.addColorStop(1, '#2a1b0e');
      ctx.fillStyle = pipeGrad;
      ctx.fillRect(dec.x, dec.y, w, h);

      // Bronze flange joints
      ctx.fillStyle = '#c99755';
      for (let y = dec.y + 40; y < dec.y + h - 20; y += 72) {
        ctx.fillRect(dec.x - 4, y, w + 8, 8);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawMiniGear(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    angle: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const outerR = radius;
    const rootR = radius * 0.82;
    const innerR = radius * 0.5;
    const step = (Math.PI * 2) / teeth;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.36;
      const a3 = a0 + step * 0.64;
      const a4 = a0 + step * 0.78;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      ctx.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    }
    ctx.closePath();
    ctx.moveTo(innerR, 0);
    ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = '#7c5328';
    ctx.fill('evenodd');
    ctx.strokeStyle = '#c99755';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Spokes
    ctx.lineWidth = Math.max(2.5, radius * 0.09);
    for (let i = 0; i < 4; i++) {
      const sa = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * innerR, Math.sin(sa) * innerR);
      ctx.stroke();
    }
    ctx.fillStyle = '#e0b06d';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawWorldHints(ctx: CanvasRenderingContext2D, level: LevelInstance, time: number): void {
    const pulse = 0.55 + Math.sin(time * 2.2) * 0.15;
    ctx.save();
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(153, 246, 228, ${pulse.toFixed(2)})`;
    for (const h of level.def.hints) {
      ctx.fillText(h.text, h.x, h.y);
    }
    ctx.restore();
  }

  private drawAmbientSpores(
    ctx: CanvasRenderingContext2D,
    particles: ParticleSystem,
    time: number,
  ): void {
    ctx.save();
    for (const s of particles.ambientSpores) {
      const twinkle = s.alpha * (0.65 + 0.35 * Math.sin(time * 2.4 + s.driftPhase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSolid(ctx: CanvasRenderingContext2D, s: SolidCollider, time: number): void {
    ctx.save();

    // Base stone / brass body
    const bodyGrad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.h);
    if (s.surface === 'brass') {
      bodyGrad.addColorStop(0, '#3a2e1f');
      bodyGrad.addColorStop(1, '#1a1510');
    } else if (s.surface === 'ice') {
      bodyGrad.addColorStop(0, '#1e3a4c');
      bodyGrad.addColorStop(1, '#0c1c28');
    } else {
      bodyGrad.addColorStop(0, '#182b33');
      bodyGrad.addColorStop(1, '#0b161c');
    }
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(s.x, s.y, s.w, s.h);

    // Subtle stone masonry lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let y = s.y + 32; y < s.y + s.h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(s.x, y);
      ctx.lineTo(s.x + s.w, y);
      ctx.stroke();
    }

    // Surface cap trim
    if (s.surface === 'moss') {
      const capGrad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + 12);
      capGrad.addColorStop(0, '#5eead4');
      capGrad.addColorStop(0.55, '#0f766e');
      capGrad.addColorStop(1, 'rgba(15, 118, 110, 0)');
      ctx.fillStyle = capGrad;
      ctx.fillRect(s.x, s.y, s.w, 12);

      // Hanging glowing mycelium tips
      ctx.fillStyle = 'rgba(94, 234, 212, 0.45)';
      for (let x = s.x + 14; x < s.x + s.w - 10; x += 28) {
        const drop = 5 + ((x * 13) % 9) + Math.sin(time * 2 + x * 0.1) * 1.5;
        ctx.fillRect(x, s.y + 7, 2.5, drop);
      }
    } else if (s.surface === 'brass') {
      ctx.fillStyle = '#c99755';
      ctx.fillRect(s.x, s.y, s.w, 6);
      ctx.fillStyle = 'rgba(253, 230, 138, 0.35)';
      ctx.fillRect(s.x, s.y, s.w, 2);
    } else if (s.surface === 'ice') {
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(s.x, s.y, s.w, 6);
      ctx.fillStyle = 'rgba(236, 254, 255, 0.55)';
      ctx.fillRect(s.x, s.y, s.w, 2);
    } else {
      ctx.fillStyle = '#33525d';
      ctx.fillRect(s.x, s.y, s.w, 5);
    }

    // Crisp rim outline
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);

    ctx.restore();
  }

  private drawOneWay(ctx: CanvasRenderingContext2D, p: OneWayCollider, time: number): void {
    ctx.save();
    // Shelf body with rounded underside
    ctx.fillStyle = p.surface === 'brass' ? '#4a3720' : '#12383c';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, [6, 6, 3, 3]);
    ctx.fill();

    // Glowing top lip indicating landable one-way surface
    const lipColor = p.surface === 'brass' ? '#e0b06d' : '#5eead4';
    ctx.fillStyle = lipColor;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, 5, [5, 5, 1, 1]);
    ctx.fill();

    // Small underside glow spores
    if (p.surface === 'moss') {
      const pulse = 0.38 + Math.sin(time * 2.5 + p.x * 0.03) * 0.15;
      ctx.fillStyle = `rgba(94, 234, 212, ${pulse.toFixed(2)})`;
      for (let x = p.x + 18; x < p.x + p.w - 14; x += 32) {
        ctx.beginPath();
        ctx.arc(x, p.y + p.h + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawMovingTrack(ctx: CanvasRenderingContext2D, m: MovingPlatformCollider): void {
    const startX = m.originX + m.w * 0.5;
    const startY = m.originY + m.h * 0.5;
    const endX = startX + m.deltaX;
    const endY = startY + m.deltaY;

    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = 'rgba(201, 151, 85, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // End-cap brass nodes
    ctx.fillStyle = 'rgba(201, 151, 85, 0.6)';
    for (const [nx, ny] of [
      [startX, startY],
      [endX, endY],
    ]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMovingPlatform(
    ctx: CanvasRenderingContext2D,
    m: MovingPlatformCollider,
    time: number,
  ): void {
    ctx.save();
    // Subtle cyan thruster aura underneath
    const aura = ctx.createRadialGradient(
      m.x + m.w * 0.5,
      m.y + m.h + 4,
      4,
      m.x + m.w * 0.5,
      m.y + m.h + 4,
      m.w * 0.52,
    );
    aura.addColorStop(0, 'rgba(94, 234, 212, 0.35)');
    aura.addColorStop(1, 'rgba(94, 234, 212, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(m.x - 10, m.y + m.h - 4, m.w + 20, 26);

    // Brass chassis
    ctx.fillStyle = '#3f2e1c';
    ctx.beginPath();
    ctx.roundRect(m.x, m.y, m.w, m.h, 5);
    ctx.fill();
    ctx.strokeStyle = '#c99755';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing cyan inlaid energy bar
    const glow = 0.7 + Math.sin(time * 4) * 0.2;
    ctx.fillStyle = `rgba(94, 234, 212, ${glow.toFixed(2)})`;
    ctx.fillRect(m.x + 12, m.y + 4, m.w - 24, 3);

    // Corner rivets
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(m.x + 7, m.y + m.h * 0.5, 2, 0, Math.PI * 2);
    ctx.arc(m.x + m.w - 7, m.y + m.h * 0.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawBouncePad(
    ctx: CanvasRenderingContext2D,
    pad: BouncePadCollider,
    time: number,
  ): void {
    const cx = pad.x + pad.w * 0.5;
    const squash = pad.compressed * 6;
    const pulse = Math.sin(time * 4) * 0.12;

    ctx.save();
    // Glow halo
    const halo = ctx.createRadialGradient(cx, pad.y + 4, 4, cx, pad.y + 4, pad.w * 0.85);
    halo.addColorStop(0, `rgba(245, 185, 113, ${(0.35 + pulse).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(245, 185, 113, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, pad.y + 4, pad.w * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Stem
    ctx.fillStyle = '#5a4332';
    ctx.fillRect(cx - 10, pad.y + 8 + squash * 0.5, 20, pad.h - 4);

    // Elastic spore cap dome
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      pad.y + 10 + squash,
      pad.w * 0.5 + squash * 0.6,
      12 - squash * 0.45,
      0,
      Math.PI,
      0,
    );
    ctx.closePath();
    ctx.fill();

    // Luminous spots on cap
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(cx - 16, pad.y + 4 + squash * 0.8, 3.2, 0, Math.PI * 2);
    ctx.arc(cx + 2, pad.y + 2 + squash * 0.8, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 19, pad.y + 5 + squash * 0.8, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawHazard(ctx: CanvasRenderingContext2D, h: HazardCollider, time: number): void {
    ctx.save();
    if (h.hazardKind === 'acid') {
      const grad = ctx.createLinearGradient(h.x, h.y, h.x, h.y + h.h);
      grad.addColorStop(0, 'rgba(251, 113, 133, 0.85)');
      grad.addColorStop(0.4, 'rgba(190, 18, 60, 0.9)');
      grad.addColorStop(1, 'rgba(76, 5, 25, 0.95)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(h.x, h.y + h.h);
      for (let x = h.x; x <= h.x + h.w; x += 20) {
        const wave = Math.sin(time * 3.5 + x * 0.045) * 3.5;
        ctx.lineTo(x, h.y + 3 + wave);
      }
      ctx.lineTo(h.x + h.w, h.y + h.h);
      ctx.closePath();
      ctx.fill();

      // Surface sheen & rising dormant spore hazard mist bubbles
      ctx.fillStyle = 'rgba(255, 228, 230, 0.55)';
      for (let x = h.x + 18; x < h.x + h.w - 18; x += 48) {
        const bubble = Math.sin(time * 2.8 + x * 0.08) * 3;
        ctx.beginPath();
        ctx.arc(x, h.y + 6 + bubble, 2.5, 0, Math.PI * 2);
        ctx.fill();

        const rise = (time * 28 + x * 0.7) % 34;
        const mistAlpha = Math.max(0, 0.45 * (1 - rise / 34));
        ctx.fillStyle = `rgba(251, 113, 133, ${mistAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x + Math.sin(time * 2 + x) * 4, h.y - rise, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 228, 230, 0.55)';
      }
    } else {
      // Bioluminescent thorny crystal spikes
      const spikeW = 18;
      const count = Math.max(1, Math.floor(h.w / spikeW));
      const actualW = h.w / count;
      for (let i = 0; i < count; i++) {
        const sx = h.x + i * actualW;
        const pulse = 0.72 + Math.sin(time * 3.2 + i * 0.9) * 0.2;
        ctx.fillStyle = `rgba(251, 113, 133, ${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(sx + 1, h.y + h.h);
        ctx.lineTo(sx + actualW * 0.5, h.y + 2);
        ctx.lineTo(sx + actualW - 1, h.y + h.h);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 228, 230, 0.65)';
        ctx.beginPath();
        ctx.moveTo(sx + actualW * 0.35, h.y + h.h);
        ctx.lineTo(sx + actualW * 0.5, h.y + 5);
        ctx.lineTo(sx + actualW * 0.56, h.y + h.h);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawCheckpoint(
    ctx: CanvasRenderingContext2D,
    cp: CheckpointState,
    time: number,
  ): void {
    const cx = cp.x + cp.w * 0.5;
    const baseY = cp.y + cp.h;
    const glowColor = cp.activated ? '94, 234, 212' : '148, 163, 184';

    ctx.save();
    if (cp.activated) {
      const halo = ctx.createRadialGradient(cx, cp.y + 20, 4, cx, cp.y + 20, 56);
      halo.addColorStop(0, `rgba(${glowColor}, 0.42)`);
      halo.addColorStop(1, `rgba(${glowColor}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cp.y + 20, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brass pedestal
    ctx.fillStyle = '#5a4326';
    ctx.fillRect(cx - 12, baseY - 12, 24, 12);
    ctx.fillStyle = '#c99755';
    ctx.fillRect(cx - 3, cp.y + 18, 6, cp.h - 30);

    // Floating crystal lantern
    const floatY = cp.y + 16 + Math.sin(time * 3.1) * 3;
    ctx.fillStyle = cp.activated ? '#99f6e4' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(cx, floatY - 12);
    ctx.lineTo(cx + 9, floatY);
    ctx.lineTo(cx, floatY + 12);
    ctx.lineTo(cx - 9, floatY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#c99755';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  private drawExitVessel(
    ctx: CanvasRenderingContext2D,
    exit: { x: number; y: number; w: number; h: number },
    time: number,
    collected: number,
    total: number,
  ): void {
    const cx = exit.x + exit.w * 0.5;
    const cy = exit.y + exit.h * 0.5;
    const ratio = total > 0 ? collected / total : 1;

    ctx.save();
    // Large sanctuary beacon aura — shifts color as yellow shards are collected!
    // 0% -> crimson/amber, 50% -> golden, 100% -> radiant emerald-cyan
    const gateRgb =
      ratio >= 1
        ? '52, 211, 153'
        : ratio >= 0.5
          ? '251, 191, 36'
          : '248, 113, 113';
    const gateHex =
      ratio >= 1 ? '#6ee7b7' : ratio >= 0.5 ? '#fde047' : '#fca5a5';

    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 98);
    halo.addColorStop(0, `rgba(${gateRgb}, 0.42)`);
    halo.addColorStop(0.55, `rgba(${gateRgb}, 0.16)`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 98, 0, Math.PI * 2);
    ctx.fill();

    // Brass hourglass / clepsydra frame
    ctx.fillStyle = '#3f2e1c';
    ctx.fillRect(exit.x - 4, exit.y, exit.w + 8, 9);
    ctx.fillRect(exit.x - 4, exit.y + exit.h - 9, exit.w + 8, 9);
    ctx.fillStyle = '#c99755';
    ctx.fillRect(exit.x + 2, exit.y + 9, 4, exit.h - 18);
    ctx.fillRect(exit.x + exit.w - 6, exit.y + 9, 4, exit.h - 18);

    // Glowing glass portal chamber
    ctx.beginPath();
    ctx.moveTo(exit.x + 10, exit.y + 10);
    ctx.lineTo(exit.x + exit.w - 10, exit.y + 10);
    ctx.quadraticCurveTo(cx + 8, cy, exit.x + exit.w - 10, exit.y + exit.h - 10);
    ctx.lineTo(exit.x + 10, exit.y + exit.h - 10);
    ctx.quadraticCurveTo(cx - 8, cy, exit.x + 10, exit.y + 10);
    ctx.closePath();

    const pGrad = ctx.createLinearGradient(cx, exit.y + 10, cx, exit.y + exit.h - 10);
    pGrad.addColorStop(0, `rgba(${gateRgb}, ${(0.42 + ratio * 0.42).toFixed(2)})`);
    pGrad.addColorStop(0.5, `rgba(${gateRgb}, 0.28)`);
    pGrad.addColorStop(1, `rgba(${gateRgb}, 0.68)`);
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = gateHex;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Rotating inner rune ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * (0.7 + ratio * 0.9));
    ctx.strokeStyle = gateHex;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-10, -10, 20, 20);
    ctx.restore();

    // Gate lock / progress label above the exit gate
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = gateHex;
    const gateText = ratio >= 1 ? 'OPEN' : `${collected}/${total}`;
    ctx.fillText(gateText, cx, exit.y - 10);

    ctx.restore();
  }

  private drawWheelObstacle(
    ctx: CanvasRenderingContext2D,
    w: { x: number; y: number; r: number; angle: number },
  ): void {
    ctx.save();
    // Subtle warning halo
    const halo = ctx.createRadialGradient(w.x, w.y, w.r * 0.4, w.x, w.y, w.r * 1.45);
    halo.addColorStop(0, 'rgba(201, 147, 75, 0.3)');
    halo.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    this.drawMiniGear(ctx, w.x, w.y, w.r, 10, w.angle);
    ctx.restore();
  }

  private drawWaterVessel(
    ctx: CanvasRenderingContext2D,
    v: { x: number; y: number; w?: number; h?: number },
    time: number,
    fillRatio = 0,
  ): void {
    const w = v.w ?? 64;
    const h = v.h ?? 78;
    const cx = v.x + w * 0.5;
    const baseY = v.y + h;
    const clampedFill = Math.max(0, Math.min(1, fillRatio));
    const bowlTop = v.y + 14;
    const bowlBottom = baseY - 12;
    const waterTopY = bowlBottom - (bowlBottom - bowlTop) * clampedFill;

    ctx.save();
    // Overhead bronze water drip siphon pipe
    const siphonTop = v.y - 95;
    ctx.fillStyle = '#593b1d';
    ctx.fillRect(cx - 8, siphonTop, 16, 72);
    ctx.fillStyle = '#c99755';
    ctx.fillRect(cx - 12, siphonTop + 66, 24, 8);

    // Animated falling water drop from siphon nozzle into vessel
    const dropPhase = (time * 1.45) % 1;
    const dropStart = siphonTop + 74;
    const dropEnd = Math.max(dropStart + 8, waterTopY);
    const dropY = dropStart + dropPhase * (dropEnd - dropStart);
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(cx, dropY, 3, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const aura = ctx.createRadialGradient(cx, v.y + h * 0.45, 6, cx, v.y + h * 0.45, 68);
    aura.addColorStop(0, `rgba(56, 189, 248, ${(0.18 + clampedFill * 0.32).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, v.y + h * 0.45, 68, 0, Math.PI * 2);
    ctx.fill();

    // Bronze pedestal
    ctx.fillStyle = '#5a4326';
    ctx.fillRect(cx - w * 0.36, baseY - 12, w * 0.72, 12);
    ctx.strokeStyle = '#c99755';
    ctx.lineWidth = 2;

    // Glass vessel bowl clip
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.42, v.y + 12);
    ctx.quadraticCurveTo(cx - w * 0.52, v.y + h * 0.65, cx - w * 0.28, bowlBottom);
    ctx.lineTo(cx + w * 0.28, bowlBottom);
    ctx.quadraticCurveTo(cx + w * 0.52, v.y + h * 0.65, cx + w * 0.42, v.y + 12);
    ctx.closePath();

    if (clampedFill > 0.01) {
      ctx.save();
      ctx.clip();
      const waterGrad = ctx.createLinearGradient(cx, waterTopY, cx, bowlBottom);
      waterGrad.addColorStop(0, 'rgba(186, 230, 253, 0.78)');
      waterGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.78)');
      waterGrad.addColorStop(1, 'rgba(2, 132, 199, 0.92)');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(v.x - 10, waterTopY, w + 20, bowlBottom - waterTopY + 4);

      // Rippling water surface glint
      const ripple = Math.sin(time * 3.2) * 2.5;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.46, waterTopY + ripple);
      ctx.quadraticCurveTo(cx, waterTopY - ripple, cx + w * 0.46, waterTopY + ripple);
      ctx.stroke();
      ctx.restore();
    }

    ctx.stroke();

    // Crisp 0-100% fill readout beneath vessel rim
    ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(`${Math.round(clampedFill * 100)}%`, cx, baseY + 12);
    ctx.restore();
  }

  private drawCollectible(
    ctx: CanvasRenderingContext2D,
    c: CollectibleState,
    time: number,
  ): void {
    const bobY = c.y + Math.sin(time * 3.2 + c.phase) * 5;

    ctx.save();
    const halo = ctx.createRadialGradient(c.x, bobY, 2, c.x, bobY, 28);
    halo.addColorStop(0, 'rgba(250, 204, 21, 0.6)');
    halo.addColorStop(0.5, 'rgba(253, 224, 71, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(c.x, bobY, 28, 0, Math.PI * 2);
    ctx.fill();

    // Faceted yellow shard crystal
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(c.x, bobY - 12);
    ctx.lineTo(c.x + 8, bobY);
    ctx.lineTo(c.x, bobY + 12);
    ctx.lineTo(c.x - 8, bobY);
    ctx.closePath();
    ctx.fill();

    // Bright inner shard highlight
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(c.x, bobY - 7);
    ctx.lineTo(c.x + 3.5, bobY);
    ctx.lineTo(c.x, bobY + 6);
    ctx.lineTo(c.x - 3.5, bobY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    p: PlayerEntity,
    alpha: number,
    time: number,
  ): void {
    if (p.state === 'dead') return;

    ctx.save();
    // Soft blink during invulnerability frames
    if (p.timers.invuln > 0 && Math.floor(time * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const pos = getInterpolatedPos(p.body, alpha);
    const w = p.body.w;
    const h = p.body.h;
    const footX = pos.x + w * 0.5;
    const footY = pos.y + h;

    // 1. Trailing liquid wisp (subtle droplet ribbon)
    const pts = p.visuals.scarfPoints;
    if (pts.length > 1) {
      ctx.save();
      ctx.strokeStyle = p.palette.scarf;
      ctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const t = 1 - i / pts.length;
        ctx.globalAlpha *= 0.65;
        ctx.lineWidth = Math.max(1.5, 4.5 * t);
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y - 6);
        ctx.lineTo(pts[i].x, pts[i].y - 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Grounded contact shadow & landing water ripple ring
    if (p.body.onGround) {
      ctx.fillStyle = 'rgba(2, 12, 24, 0.38)';
      ctx.beginPath();
      ctx.ellipse(footX, footY + 1, w * 0.58 * p.visuals.scaleX, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle expanding ripple when squashing on landing
      const squashAmount = Math.max(0, p.visuals.scaleX - 1.03);
      if (squashAmount > 0) {
        const rippleR = w * (0.72 + squashAmount * 2.1);
        ctx.strokeStyle = p.palette.cloakTrim;
        ctx.globalAlpha = Math.min(0.65, squashAmount * 2.2);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(footX, footY, rippleR, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = p.timers.invuln > 0 && Math.floor(time * 18) % 2 === 0 ? 0.45 : 1;
      }
    }

    // 3. Per-state procedural animation transform (smooth & consistent silhouette)
    let tilt = 0;
    let bobY = 0;
    let tipSwayX = 0;
    let stretchX = p.visuals.scaleX;
    let stretchY = p.visuals.scaleY;
    let eyeShiftY = 0;

    if (p.state === 'idle') {
      bobY = Math.sin(time * 3.1 + p.slot * 1.4) * 1.5;
      tipSwayX = Math.sin(time * 2.1 + p.slot * 1.4) * 2.2;
      const breathe = Math.sin(time * 3.1 + p.slot * 1.4) * 0.025;
      stretchX *= 1 - breathe;
      stretchY *= 1 + breathe;
    } else if (p.state === 'run') {
      const speedRatio = Math.min(1, Math.abs(p.body.vx) / 310);
      tilt = p.facing * 0.16 * speedRatio;
      bobY = -Math.abs(Math.sin(p.visuals.animPhase)) * 3.5;
      tipSwayX = -p.facing * (4.5 + speedRatio * 3.5);
      const bounce = Math.sin(p.visuals.animPhase * 2) * 0.045;
      stretchX *= 1 + bounce;
      stretchY *= 1 - bounce;
    } else if (p.state === 'jump') {
      tilt = p.facing * 0.06;
      tipSwayX = -p.facing * 2.2;
      stretchX *= 0.88;
      stretchY *= 1.15;
      eyeShiftY = -1.6;
    } else if (p.state === 'fall') {
      tilt = p.facing * 0.05;
      tipSwayX = -p.body.vx * 0.015;
      stretchX *= 1.07;
      stretchY *= 0.96;
      eyeShiftY = 1.6;
    } else if (p.state === 'dash') {
      tilt = p.facing * 0.34;
      tipSwayX = -p.facing * 9;
      stretchX *= 1.24;
      stretchY *= 0.8;
    } else if (p.state === 'wallSlide') {
      tilt = p.body.onWallLeft ? -0.1 : 0.1;
      tipSwayX = p.body.onWallLeft ? 3 : -3;
      stretchX *= 0.9;
      stretchY *= 1.1;
    }

    ctx.translate(footX, footY + bobY);
    ctx.rotate(tilt);
    ctx.scale(stretchX, stretchY);

    // 4. Soft bioluminescent aura halo
    const aura = ctx.createRadialGradient(0, -h * 0.45, 3, 0, -h * 0.45, 44);
    aura.addColorStop(0, p.palette.capGlow);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -h * 0.45, 44, 0, Math.PI * 2);
    ctx.fill();

    // 5. Smooth blue teardrop / water-droplet body
    const topY = -h - 2;
    const midY = -h * 0.42;
    const halfW = 15.5;

    const dropGrad = ctx.createRadialGradient(-5, -h * 0.46, 2, 0, -h * 0.38, h * 0.62);
    if (p.visuals.hitFlash > 0.2) {
      dropGrad.addColorStop(0, '#ffffff');
      dropGrad.addColorStop(1, '#fda4af');
    } else {
      dropGrad.addColorStop(0, p.palette.core);
      dropGrad.addColorStop(0.28, p.palette.cap);
      dropGrad.addColorStop(0.75, p.palette.cloak);
      dropGrad.addColorStop(1, p.slot === 0 ? '#0369a1' : '#92400e');
    }

    ctx.beginPath();
    ctx.moveTo(tipSwayX, topY);
    ctx.bezierCurveTo(
      tipSwayX + 5,
      topY + 12,
      halfW + 3,
      midY - 6,
      halfW,
      -13,
    );
    ctx.bezierCurveTo(halfW - 1, -2, 8, 1, 0, 1);
    ctx.bezierCurveTo(-8, 1, -halfW + 1, -2, -halfW, -13);
    ctx.bezierCurveTo(
      -halfW - 3,
      midY - 6,
      tipSwayX - 5,
      topY + 12,
      tipSwayX,
      topY,
    );
    ctx.closePath();

    ctx.fillStyle = dropGrad;
    ctx.fill();

    // Translucent rim outline
    ctx.strokeStyle = p.palette.cloakTrim;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 6. Inner caustic bottom reflection crescent
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -13, 10.5, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();

    // 7. Glossy specular droplet highlight (upper-left curve)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-5.5, -h * 0.52, 2.7, 6.2, 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4.2, -h * 0.34, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 8. Consistent expressive eyes (with periodic blink in idle)
    const isBlinking =
      p.state === 'idle' &&
      Math.sin(time * 1.45 + p.slot * 2.1) > 0.985;
    const eyeCenterX = p.facing * 3.8;
    const eyeY = -16 + eyeShiftY;
    const eyeColor = p.slot === 0 ? '#082f49' : '#451a03';

    if (isBlinking) {
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(eyeCenterX - 6.5, eyeY);
      ctx.lineTo(eyeCenterX - 1.5, eyeY);
      ctx.moveTo(eyeCenterX + 1.5, eyeY);
      ctx.lineTo(eyeCenterX + 6.5, eyeY);
      ctx.stroke();
    } else {
      const eyeH = p.state === 'jump' ? 3.8 : p.state === 'hurt' ? 1.8 : 3.2;
      for (const ox of [-4.2, 4.2]) {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.ellipse(eyeCenterX + ox, eyeY, 2.3, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp white catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeCenterX + ox - 0.7, eyeY - 1.1, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle tiny falling wind streaks when descending fast
    if (p.state === 'fall' && p.body.vy > 220) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-17, -20);
      ctx.lineTo(-17, -34);
      ctx.moveTo(17, -18);
      ctx.lineTo(17, -32);
      ctx.stroke();
    }

    // Small P2 badge in co-op mode
    if (p.slot > 0) {
      ctx.font = '700 9px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.palette.cap;
      ctx.fillText(p.label, 0, -h - 10);
    }

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: ParticleSystem): void {
    ctx.save();
    for (const p of particles.particles) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = t;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawVignette(ctx: CanvasRenderingContext2D): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      Math.min(this.width, this.height) * 0.36,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72,
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(2, 7, 10, 0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawDebugWorld(ctx: CanvasRenderingContext2D, data: RenderContextData): void {
    const { level, players, contacts } = data;
    ctx.save();
    ctx.lineWidth = 1.5;

    // World bounds
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(
      level.world.bounds.x,
      level.world.bounds.y,
      level.world.bounds.w,
      level.world.bounds.h,
    );
    ctx.setLineDash([]);

    // Solid hitboxes
    ctx.strokeStyle = '#38bdf8';
    for (const s of level.world.solids) {
      ctx.strokeRect(s.x, s.y, s.w, s.h);
    }

    // One-way hitboxes
    ctx.strokeStyle = '#4ade80';
    for (const p of level.world.oneWayPlatforms) {
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // Moving platform hitboxes
    ctx.strokeStyle = '#facc15';
    for (const m of level.world.movingPlatforms) {
      ctx.strokeRect(m.x, m.y, m.w, m.h);
    }

    // Bounce pads
    ctx.strokeStyle = '#fb923c';
    for (const b of level.world.bouncePads) {
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    }

    // Hazards
    ctx.strokeStyle = '#fb7185';
    for (const h of level.world.hazards) {
      ctx.strokeRect(h.x, h.y, h.w, h.h);
    }

    // Checkpoints & exit trigger
    ctx.strokeStyle = '#2dd4bf';
    for (const cp of level.checkpoints) {
      ctx.strokeRect(cp.x, cp.y, cp.w, cp.h);
    }
    ctx.strokeRect(level.exit.x, level.exit.y, level.exit.w, level.exit.h);

    // Player hitboxes + velocity vectors + state labels
    ctx.font = '10px ui-monospace, monospace';
    for (const p of players) {
      const b = p.body;
      ctx.strokeStyle = p.body.onGround ? '#2dd4bf' : '#f472b6';
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      const cx = b.x + b.w * 0.5;
      const cy = b.y + b.h * 0.5;
      ctx.strokeStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + b.vx * 0.12, cy + b.vy * 0.12);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(`${p.label}:${p.state} (${Math.round(b.vx)},${Math.round(b.vy)})`, b.x - 10, b.y - 8);
    }

    // Active collision contacts & normals
    for (const c of contacts) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(c.point.x, c.point.y, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(c.point.x, c.point.y);
      ctx.lineTo(c.point.x + c.normal.x * 16, c.point.y + c.normal.y * 16);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawDebugTelemetry(ctx: CanvasRenderingContext2D, data: RenderContextData): void {
    const p1 = data.players[0];
    const lines = [
      `DEBUG [F3]  STATE: ${data.gameState}`,
      `FPS: ${data.metrics.fps}  UPS: ${data.metrics.ups}  dt: ${(data.metrics.frameMs).toFixed(1)}ms`,
      `PLAYERS: ${data.players.length}  CONTACTS: ${data.contacts.length}  PARTICLES: ${data.particles.particles.length}`,
      p1
        ? `P1: (${Math.round(p1.body.x)}, ${Math.round(p1.body.y)}) v=(${Math.round(p1.body.vx)}, ${Math.round(p1.body.vy)}) g=${p1.body.onGround} surf=${p1.body.groundSurface}`
        : 'P1: none',
      `CAM: (${Math.round(data.camera.x)}, ${Math.round(data.camera.y)}) zoom=${data.camera.zoom.toFixed(2)}`,
    ];

    const boxW = 410;
    const boxH = lines.length * 16 + 16;
    const x = 18;
    const y = this.height - boxH - 54;

    ctx.save();
    ctx.fillStyle = 'rgba(4, 12, 18, 0.82)';
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#99f6e4';
    lines.forEach((line, i) => {
      ctx.fillText(line, x + 12, y + 20 + i * 16);
    });
    ctx.restore();
  }
}
