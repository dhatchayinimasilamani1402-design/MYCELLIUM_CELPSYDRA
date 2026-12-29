export interface MenuBackdropSpore {
  nx: number;
  ny: number;
  size: number;
  speed: number;
  phase: number;
  color: string;
}

export class MenuBackdrop {
  private spores: MenuBackdropSpore[];

  constructor() {
    const colors = ['#5eead4', '#67e8f9', '#f5b971', '#99f6e4'];
    this.spores = Array.from({ length: 68 }, (_, i) => ({
      nx: Math.random(),
      ny: Math.random(),
      size: 1.2 + Math.random() * 2.8,
      speed: 0.012 + Math.random() * 0.028,
      phase: Math.random() * Math.PI * 2,
      color: colors[i % colors.length],
    }));
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    mouseX: number,
    mouseY: number,
  ): void {
    const px = mouseX * 14;
    const py = mouseY * 9;

    // 1. Deep dark-blue subterranean gradient
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#030712');
    bg.addColorStop(0.45, '#07152b');
    bg.addColorStop(0.82, '#091c34');
    bg.addColorStop(1, '#040a14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft volumetric bioluminescent shafts from cavern ceiling
    ctx.save();
    for (const [cx, w, alpha] of [
      [0.24, 220, 0.06],
      [0.5, 340, 0.09],
      [0.78, 200, 0.055],
    ] as const) {
      const x = width * cx + px * 0.25;
      const ray = ctx.createLinearGradient(x, 0, x, height * 0.92);
      ray.addColorStop(0, `rgba(94, 234, 212, ${alpha})`);
      ray.addColorStop(0.55, `rgba(56, 189, 248, ${(alpha * 0.45).toFixed(3)})`);
      ray.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.28, 0);
      ctx.lineTo(x + w * 0.28, 0);
      ctx.lineTo(x + w * 0.78, height);
      ctx.lineTo(x - w * 0.78, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Distant cavern archways
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 32, 58, 0.85)';
    ctx.lineWidth = Math.max(24, width * 0.032);
    ctx.beginPath();
    ctx.arc(width * 0.5 + px * 0.2, height * 0.76 + py * 0.15, Math.min(width, height) * 0.62, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(201, 147, 75, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width * 0.5 + px * 0.2, height * 0.76 + py * 0.15, Math.min(width, height) * 0.58, Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    // 4. Interlocking bronze mechanical gears
    const minDim = Math.min(width, height);
    this.drawBronzeGear(ctx, width * 0.14 + px * 0.45, height * 0.26 + py * 0.4, minDim * 0.17, 14, time * 0.12, 0.72);
    this.drawBronzeGear(ctx, width * 0.27 + px * 0.45, height * 0.14 + py * 0.4, minDim * 0.105, 10, -time * 0.19 + 0.2, 0.58);
    this.drawBronzeGear(ctx, width * 0.86 + px * 0.45, height * 0.28 + py * 0.4, minDim * 0.19, 16, -time * 0.1, 0.72);
    this.drawBronzeGear(ctx, width * 0.72 + px * 0.45, height * 0.16 + py * 0.4, minDim * 0.115, 11, time * 0.17 + 0.4, 0.55);
    this.drawBronzeGear(ctx, width * 0.82 + px * 0.35, height * 0.74 + py * 0.3, minDim * 0.13, 12, time * 0.09, 0.42);
    this.drawBronzeGear(ctx, width * 0.17 + px * 0.35, height * 0.76 + py * 0.3, minDim * 0.12, 12, -time * 0.11, 0.42);

    // 5. Central ornate bronze astrolabe / clepsydra halo behind menu panel
    this.drawCenterAstrolabe(ctx, width * 0.5 + px * 0.35, height * 0.47 + py * 0.3, minDim * 0.36, time);

    // 6. Subtle glowing mycelium veins creeping up from the bottom corners
    this.drawMyceliumVeins(ctx, width, height, time, px * 0.5, py * 0.35);

    // 7. Rocky subterranean ledges & lush glowing mushrooms
    this.drawCavernFloorAndMushrooms(ctx, width, height, time, px * 0.8, py * 0.45);

    // 8. Rising bioluminescent spore motes
    ctx.save();
    for (const s of this.spores) {
      const y = ((s.ny - time * s.speed) % 1 + 1) % 1;
      const x = s.nx + Math.sin(time * 0.7 + s.phase) * 0.018;
      const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.2 + s.phase));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(x * width + px * 0.6, y * height + py * 0.4, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBronzeGear(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    angle: number,
    alpha: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;

    const outerR = radius;
    const rootR = radius * 0.84;
    const innerR = radius * 0.56;
    const hubR = radius * 0.22;

    const grad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, hubR * 0.3, 0, 0, outerR);
    grad.addColorStop(0, '#c89249');
    grad.addColorStop(0.45, '#7c5328');
    grad.addColorStop(0.85, '#3b2513');
    grad.addColorStop(1, '#26170b');

    // Gear outer silhouette with teeth
    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.2;
      const a2 = a0 + step * 0.36;
      const a3 = a0 + step * 0.64;
      const a4 = a0 + step * 0.8;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      ctx.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    }
    ctx.closePath();

    // Cutout center ring using evenodd fill
    ctx.moveTo(innerR, 0);
    ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    ctx.fillStyle = grad;
    ctx.fill('evenodd');

    ctx.strokeStyle = 'rgba(240, 196, 127, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Spokes
    const spokeCount = 5;
    ctx.strokeStyle = '#6c4722';
    ctx.lineWidth = Math.max(4, radius * 0.09);
    for (let i = 0; i < spokeCount; i++) {
      const sa = (i * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * hubR, Math.sin(sa) * hubR);
      ctx.lineTo(Math.cos(sa) * innerR, Math.sin(sa) * innerR);
      ctx.stroke();
    }

    // Center hub + cyan glow axle
    ctx.fillStyle = '#5a3b1c';
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0b06d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(94, 234, 212, 0.65)';
    ctx.beginPath();
    ctx.arc(0, 0, hubR * 0.38, 0, Math.PI * 2);
    ctx.fill();

    // Rivets along rim
    ctx.fillStyle = '#e6bd82';
    const rivetR = (rootR + innerR) * 0.5;
    for (let i = 0; i < spokeCount * 2; i++) {
      const ra = (i * Math.PI * 2) / (spokeCount * 2);
      ctx.beginPath();
      ctx.arc(Math.cos(ra) * rivetR, Math.sin(ra) * rivetR, Math.max(1.8, radius * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCenterAstrolabe(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    time: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle deep cyan glow behind center panel
    const aura = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.45);
    aura.addColorStop(0, 'rgba(45, 212, 191, 0.16)');
    aura.addColorStop(0.55, 'rgba(14, 116, 144, 0.08)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Outer bronze ring
    ctx.strokeStyle = 'rgba(201, 147, 75, 0.32)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating tick ring
    ctx.save();
    ctx.rotate(time * 0.06);
    ctx.strokeStyle = 'rgba(240, 196, 127, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36;
      const inner = i % 3 === 0 ? r * 0.91 : r * 0.95;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating dashed arc
    ctx.save();
    ctx.rotate(-time * 0.08);
    ctx.setLineDash([12, 16]);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();
  }

  private drawMyceliumVeins(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    px: number,
    py: number,
  ): void {
    ctx.save();
    const pulse = 0.18 + Math.sin(time * 1.4) * 0.06;
    ctx.strokeStyle = `rgba(94, 234, 212, ${pulse.toFixed(3)})`;
    ctx.lineWidth = 1.8;

    const branches = [
      [0.02, 1.0, 0.1, 0.72, 0.18, 0.56],
      [0.08, 1.0, 0.18, 0.82, 0.3, 0.76],
      [0.98, 1.0, 0.9, 0.7, 0.81, 0.52],
      [0.92, 1.0, 0.82, 0.8, 0.7, 0.74],
    ];
    for (const [x1, y1, cx, cy, x2, y2] of branches) {
      ctx.beginPath();
      ctx.moveTo(x1 * width + px, y1 * height + py);
      ctx.quadraticCurveTo(cx * width + px, cy * height + py, x2 * width + px, y2 * height + py);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCavernFloorAndMushrooms(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    px: number,
    py: number,
  ): void {
    // Dark rocky bottom silhouette
    ctx.save();
    ctx.fillStyle = '#040a14';
    ctx.beginPath();
    ctx.moveTo(-40, height + 20);
    ctx.lineTo(-40, height * 0.84 + py * 0.5);
    ctx.quadraticCurveTo(width * 0.16 + px * 0.4, height * 0.77 + py * 0.4, width * 0.32 + px * 0.4, height * 0.9 + py * 0.3);
    ctx.quadraticCurveTo(width * 0.5, height * 0.95 + py * 0.3, width * 0.68 + px * 0.4, height * 0.89 + py * 0.3);
    ctx.quadraticCurveTo(width * 0.84 + px * 0.4, height * 0.76 + py * 0.4, width + 40, height * 0.84 + py * 0.5);
    ctx.lineTo(width + 40, height + 20);
    ctx.closePath();
    ctx.fill();

    // Glowing mushroom clusters left & right
    this.drawGlowingMushroom(ctx, width * 0.08 + px, height * 0.84 + py, 108, 44, '#5eead4', 'rgba(94, 234, 212, 0.35)', time, 0.2);
    this.drawGlowingMushroom(ctx, width * 0.145 + px, height * 0.82 + py, 152, 62, '#2dd4bf', 'rgba(45, 212, 191, 0.4)', time, 1.1);
    this.drawGlowingMushroom(ctx, width * 0.21 + px, height * 0.86 + py, 76, 32, '#f5b971', 'rgba(245, 185, 113, 0.35)', time, 2.0);
    this.drawGlowingMushroom(ctx, width * 0.255 + px, height * 0.9 + py, 54, 24, '#67e8f9', 'rgba(103, 232, 249, 0.32)', time, 2.8);

    this.drawGlowingMushroom(ctx, width * 0.92 + px, height * 0.84 + py, 118, 48, '#5eead4', 'rgba(94, 234, 212, 0.38)', time, 0.7);
    this.drawGlowingMushroom(ctx, width * 0.85 + px, height * 0.81 + py, 162, 66, '#38bdf8', 'rgba(56, 189, 248, 0.36)', time, 1.9);
    this.drawGlowingMushroom(ctx, width * 0.785 + px, height * 0.86 + py, 82, 35, '#f5b971', 'rgba(245, 185, 113, 0.36)', time, 2.6);
    this.drawGlowingMushroom(ctx, width * 0.735 + px, height * 0.9 + py, 56, 25, '#99f6e4', 'rgba(153, 246, 228, 0.32)', time, 3.4);

    ctx.restore();
  }

  private drawGlowingMushroom(
    ctx: CanvasRenderingContext2D,
    baseX: number,
    baseY: number,
    stemH: number,
    capR: number,
    capColor: string,
    glowColor: string,
    time: number,
    phase: number,
  ): void {
    const sway = Math.sin(time * 0.9 + phase) * 4;
    const capX = baseX + sway;
    const capY = baseY - stemH;

    // Bioluminescent halo bloom
    const pulse = 0.85 + Math.sin(time * 1.8 + phase) * 0.15;
    const halo = ctx.createRadialGradient(capX, capY, capR * 0.15, capX, capY, capR * 2.5 * pulse);
    halo.addColorStop(0, glowColor);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(capX, capY, capR * 2.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Curved translucent stem
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.34)';
    ctx.lineWidth = Math.max(6, capR * 0.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX - sway * 0.8, baseY - stemH * 0.5, capX, capY + 4);
    ctx.stroke();

    // Underside glowing gills
    ctx.fillStyle = 'rgba(236, 254, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(capX, capY + 4, capR * 0.92, capR * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dome cap
    const capGrad = ctx.createRadialGradient(
      capX - capR * 0.25,
      capY - capR * 0.35,
      capR * 0.1,
      capX,
      capY,
      capR,
    );
    capGrad.addColorStop(0, '#ecfeff');
    capGrad.addColorStop(0.38, capColor);
    capGrad.addColorStop(1, '#0c2738');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.ellipse(capX, capY + 4, capR, capR * 0.62, 0, Math.PI, 0, false);
    ctx.quadraticCurveTo(capX, capY + 14, capX - capR, capY + 4);
    ctx.closePath();
    ctx.fill();

    // Luminous cap spots
    ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
    ctx.beginPath();
    ctx.arc(capX - capR * 0.36, capY - capR * 0.16, capR * 0.09, 0, Math.PI * 2);
    ctx.arc(capX + capR * 0.08, capY - capR * 0.28, capR * 0.11, 0, Math.PI * 2);
    ctx.arc(capX + capR * 0.42, capY - capR * 0.1, capR * 0.075, 0, Math.PI * 2);
    ctx.fill();
  }
}
