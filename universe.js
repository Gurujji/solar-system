import {
  COSMIC_LANDMARKS,
  UNIVERSE_MIN_LOG,
  UNIVERSE_MAX_LOG,
  formatDistanceLy,
  getActiveCosmicTier,
} from './universe-data.js';

/**
 * Logarithmic Cosmic Zoom renderer (10 AU → 93 Gly Observable Universe).
 * Pre-renders procedural Milky Way, Andromeda, and Cosmic Web canvases once
 * so zooming across 15 orders of magnitude runs at a smooth 60 fps.
 */
export class UniverseRenderer {
  constructor() {
    this.logScale = -2.4; // current log10(viewport width in light-years)
    this.targetLogScale = 5.15; // default landing view inside Universe mode: Milky Way

    // Camera offset in normalized screen-fraction (reset on big zoom jumps)
    this.panX = 0;
    this.panY = 0;
    this.targetPanX = 0;
    this.targetPanY = 0;

    this.selectedId = null;
    this.hoveredId = null;
    this.screenItems = new Map();

    // Offscreen cached assets
    this.milkyWayCanvas = null;
    this.andromedaCanvas = null;
    this.cosmicWebCanvas = null;
    this.oortParticles = [];
    this.localStarsBg = [];

    this.initProceduralAssets();
  }

  initProceduralAssets() {
    let seed = 918273;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Oort Cloud comet shell points (radius 0.25–0.95 ly)
    for (let i = 0; i < 420; i++) {
      const u = rand();
      const r = 0.22 + Math.pow(u, 0.72) * 0.78;
      const a = rand() * Math.PI * 2;
      this.oortParticles.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        size: 0.7 + rand() * 1.4,
        alpha: 0.16 + rand() * 0.42,
      });
    }

    // Distant local background stars for neighborhood depth
    for (let i = 0; i < 120; i++) {
      const r = 12 + rand() * 180;
      const a = rand() * Math.PI * 2;
      this.localStarsBg.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        size: 0.8 + rand() * 1.5,
        color: rand() > 0.5 ? '#dbeafe' : '#fde68a',
      });
    }

    this.milkyWayCanvas = this.createSpiralGalaxy(512, 4, 0.0, '#ffe3a8', '#7aa2f7', '#e879f9', rand);
    this.andromedaCanvas = this.createSpiralGalaxy(384, 2, -0.45, '#fde6c4', '#a78bfa', '#67e8f9', rand);
    this.cosmicWebCanvas = this.createCosmicWeb(640, rand);
  }

  createSpiralGalaxy(size, armCount, tiltAngle, coreColor, armColor, nebulaColor, rand) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.46;

    ctx.save();
    ctx.translate(cx, cy);
    if (tiltAngle !== 0) {
      ctx.rotate(tiltAngle);
      ctx.scale(1, 0.48);
    }

    // Outer galactic halo
    const halo = ctx.createRadialGradient(0, 0, maxR * 0.05, 0, 0, maxR);
    halo.addColorStop(0, `${coreColor}66`);
    halo.addColorStop(0.28, `${armColor}28`);
    halo.addColorStop(0.7, 'rgba(30, 50, 110, 0.08)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, maxR, 0, Math.PI * 2);
    ctx.fill();

    // Spiral arms star clouds
    const starsPerArm = armCount === 4 ? 720 : 560;
    for (let arm = 0; arm < armCount; arm++) {
      const armOffset = (arm / armCount) * Math.PI * 2;
      for (let i = 0; i < starsPerArm; i++) {
        const t = Math.pow(rand(), 0.78);
        const r = t * maxR;
        const twist = t * (armCount === 4 ? 3.55 : 4.2);
        const spread = (rand() - 0.5) * (0.28 + t * 0.55);
        const ang = armOffset + twist + spread;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;

        const isNebula = rand() > 0.94 && t > 0.2 && t < 0.85;
        ctx.globalAlpha = isNebula ? 0.28 : (1 - t * 0.72) * (0.22 + rand() * 0.52);
        ctx.fillStyle = isNebula ? nebulaColor : t < 0.25 ? coreColor : armColor;
        const sr = isNebula ? 2.5 + rand() * 4.5 : 0.7 + rand() * 1.9;
        ctx.beginPath();
        ctx.arc(x, y, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bright central barred bulge
    ctx.globalAlpha = 1;
    const bulge = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.22);
    bulge.addColorStop(0, '#fff9e6');
    bulge.addColorStop(0.32, coreColor);
    bulge.addColorStop(0.7, `${coreColor}44`);
    bulge.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bulge;
    ctx.beginPath();
    ctx.ellipse(0, 0, maxR * 0.26, maxR * 0.16, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return c;
  }

  createCosmicWeb(size, rand) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    // Generate cluster nodes
    const nodes = [];
    for (let i = 0; i < 68; i++) {
      const r = Math.pow(rand(), 0.65) * (size * 0.45);
      const a = rand() * Math.PI * 2;
      nodes.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        weight: 0.6 + rand() * 1.4,
      });
    }

    // Connect nearby nodes to form glowing dark-matter / galaxy filaments
    ctx.lineCap = 'round';
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[j].x - nodes[i].x, nodes[j].y - nodes[i].y);
        if (d < 92) {
          const strength = 1 - d / 92;
          ctx.strokeStyle =
            strength > 0.45
              ? `rgba(147, 178, 255, ${0.26 * strength})`
              : `rgba(139, 92, 246, ${0.22 * strength})`;
          ctx.lineWidth = 0.6 + strength * 2.2;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw glowing cluster nodes + scattered field galaxies along filaments
    for (const n of nodes) {
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 8 * n.weight);
      g.addColorStop(0, 'rgba(255, 240, 210, 0.72)');
      g.addColorStop(0.35, 'rgba(130, 165, 255, 0.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 8 * n.weight, 0, Math.PI * 2);
      ctx.fill();
    }

    return c;
  }

  setTargetLogScale(logVal) {
    this.targetLogScale = Math.max(UNIVERSE_MIN_LOG, Math.min(UNIVERSE_MAX_LOG, logVal));
    this.targetPanX = 0;
    this.targetPanY = 0;
  }

  zoomBy(deltaLog) {
    this.targetLogScale = Math.max(
      UNIVERSE_MIN_LOG,
      Math.min(UNIVERSE_MAX_LOG, this.targetLogScale + deltaLog)
    );
  }

  panBy(dxPx, dyPx, width, height) {
    const dim = Math.min(width, height);
    this.targetPanX = Math.max(-0.65, Math.min(0.65, this.targetPanX + dxPx / dim));
    this.targetPanY = Math.max(-0.65, Math.min(0.65, this.targetPanY + dyPx / dim));
  }

  update(dt) {
    const lerp = 1 - Math.exp(-7.5 * dt);
    this.logScale += (this.targetLogScale - this.logScale) * lerp;
    this.panX += (this.targetPanX - this.panX) * lerp;
    this.panY += (this.targetPanY - this.panY) * lerp;

    const spanLy = Math.pow(10, this.logScale);
    return {
      logScale: this.logScale,
      spanLabel: formatDistanceLy(spanLy),
      tier: getActiveCosmicTier(this.logScale),
    };
  }

  hitTest(sx, sy) {
    let closest = null;
    let bestDist = Infinity;
    for (const info of this.screenItems.values()) {
      const d = Math.hypot(sx - info.x, sy - info.y);
      const hitR = Math.max(18, info.r + 10);
      if (d <= hitR && d < bestDist) {
        bestDist = d;
        closest = info.item;
      }
    }
    return closest;
  }

  alphaForWindow(minLog, maxLog, fade = 0.55) {
    const s = this.logScale;
    if (s < minLog - fade || s > maxLog + fade) return 0;
    if (s < minLog) return (s - (minLog - fade)) / fade;
    if (s > maxLog) return (maxLog + fade - s) / fade;
    return 1;
  }

  render(ctx, width, height, timeSec) {
    this.screenItems.clear();
    const minDim = Math.min(width, height);
    const spanLy = Math.pow(10, this.logScale);
    const pxPerLy = minDim / spanLy;
    const cx = width / 2 + this.panX * minDim;
    const cy = height / 2 + this.panY * minDim;

    const toScreen = (lx, ly) => ({
      x: cx + lx * pxPerLy,
      y: cy + ly * pxPerLy,
    });

    // Layer 1: Observable Universe Sphere & CMB Horizon (10^9.2 – 10^11.2)
    const cmbAlpha = this.alphaForWindow(9.8, 11.4, 0.8);
    if (cmbAlpha > 0.01) {
      const horizonR = 46.5e9 * pxPerLy;
      ctx.save();
      ctx.globalAlpha = cmbAlpha;

      // Cosmic interior soft glow
      const inner = ctx.createRadialGradient(cx, cy, horizonR * 0.15, cx, cy, horizonR * 1.06);
      inner.addColorStop(0, 'rgba(30, 58, 138, 0.20)');
      inner.addColorStop(0.65, 'rgba(88, 28, 135, 0.18)');
      inner.addColorStop(0.92, 'rgba(234, 88, 12, 0.28)');
      inner.addColorStop(0.98, 'rgba(251, 146, 60, 0.68)');
      inner.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR * 1.06, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dashed particle horizon rim
      ctx.beginPath();
      ctx.arc(cx, cy, horizonR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.68)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // Layer 2: Cosmic Web filament structure (10^7.4 – 10^11.0)
    const webAlpha = this.alphaForWindow(7.6, 10.7, 0.85);
    if (webAlpha > 0.01 && this.cosmicWebCanvas) {
      const webSpanLy = 1.6e9;
      const webPx = Math.min(width * 2.4, Math.max(minDim * 0.55, webSpanLy * pxPerLy));
      ctx.save();
      ctx.globalAlpha = webAlpha * (this.logScale > 9.8 ? 0.58 : 0.92);
      ctx.translate(cx, cy);
      ctx.rotate(timeSec * 0.008);
      ctx.drawImage(this.cosmicWebCanvas, -webPx / 2, -webPx / 2, webPx, webPx);
      ctx.restore();
    }

    // Layer 3: Milky Way Galaxy (centered at Sagittarius A* = (0, 26600 ly))
    const mwAlpha = this.alphaForWindow(3.3, 7.1, 0.65);
    if (mwAlpha > 0.01 && this.milkyWayCanvas) {
      const mwDiameterLy = 105700;
      const mwPx = mwDiameterLy * pxPerLy;
      if (mwPx > 14 && mwPx < width * 10) {
        const core = toScreen(0, 26600);
        ctx.save();
        ctx.globalAlpha = mwAlpha * 0.94;
        ctx.translate(core.x, core.y);
        ctx.rotate(timeSec * 0.015);
        ctx.drawImage(this.milkyWayCanvas, -mwPx / 2, -mwPx / 2, mwPx, mwPx);
        ctx.restore();
      }
    }

    // Layer 4: Andromeda Galaxy (M31)
    const andAlpha = this.alphaForWindow(5.6, 7.6, 0.6);
    if (andAlpha > 0.01 && this.andromedaCanvas) {
      const aPos = toScreen(1550000, -1950000);
      const aPx = Math.max(46, Math.min(width * 1.4, 240000 * pxPerLy));
      ctx.save();
      ctx.globalAlpha = andAlpha * 0.92;
      ctx.translate(aPos.x, aPos.y);
      ctx.rotate(-0.18 + timeSec * 0.008);
      ctx.drawImage(this.andromedaCanvas, -aPx / 2, -aPx / 2, aPx, aPx);
      ctx.restore();
    }

    // Layer 5: Local background stars (0.3 – 3.5)
    const localStarAlpha = this.alphaForWindow(0.6, 3.0, 0.6);
    if (localStarAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = localStarAlpha * 0.48;
      for (const s of this.localStarsBg) {
        const p = toScreen(s.x, s.y);
        if (p.x < -4 || p.x > width + 4 || p.y < -4 || p.y > height + 4) continue;
        ctx.fillStyle = s.color;
        ctx.fillRect(p.x, p.y, s.size, s.size);
      }
      ctx.restore();
    }

    // Layer 6: Oort Cloud shell (-1.6 – 0.9)
    const oortAlpha = this.alphaForWindow(-1.4, 0.75, 0.55);
    if (oortAlpha > 0.01) {
      ctx.save();
      const shellR = 0.85 * pxPerLy;
      const glow = ctx.createRadialGradient(cx, cy, shellR * 0.1, cx, cy, shellR * 1.15);
      glow.addColorStop(0, `rgba(125, 211, 252, ${0.06 * oortAlpha})`);
      glow.addColorStop(0.65, `rgba(56, 189, 248, ${0.14 * oortAlpha})`);
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      for (const p of this.oortParticles) {
        const sp = toScreen(p.x, p.y);
        if (sp.x < -4 || sp.x > width + 4 || sp.y < -4 || sp.y > height + 4) continue;
        ctx.globalAlpha = p.alpha * oortAlpha;
        ctx.fillRect(sp.x, sp.y, p.size, p.size);
      }
      ctx.restore();
    }

    // Layer 7: Heliopause & Solar System reference rings (-3.8 – -1.0)
    const solarRefAlpha = this.alphaForWindow(-3.8, -1.2, 0.5);
    if (solarRefAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = solarRefAlpha;
      const rings = [
        { au: 1, label: 'Earth (1 AU)', color: 'rgba(96, 165, 250, 0.45)' },
        { au: 30, label: 'Neptune (30 AU)', color: 'rgba(99, 102, 241, 0.42)' },
        { au: 120, label: 'Heliopause (~120 AU)', color: 'rgba(56, 189, 248, 0.58)' },
      ];
      for (const ring of rings) {
        const rPx = (ring.au / 63241.1) * pxPerLy;
        if (rPx < 8 || rPx > width * 1.5) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.au === 120 ? 1.5 : 1;
        if (ring.au === 120) ctx.setLineDash([4, 5]);
        else ctx.setLineDash([]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = ring.color;
        ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ring.label, cx, cy - rPx - 6);
      }
      ctx.restore();
    }

    // Layer 8: "You Are Here" Sun/Earth center anchor beacon (always crisp!)
    const beaconPulse = 1 + 0.18 * Math.sin(timeSec * 3.1);
    ctx.save();
    const sunHalo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18 * beaconPulse);
    sunHalo.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    sunHalo.addColorStop(0.28, 'rgba(251, 191, 36, 0.55)');
    sunHalo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(cx, cy, 18 * beaconPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '600 10.5px Inter, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const hereLabel =
      this.logScale < 0
        ? 'Sun / Solar System'
        : this.logScale < 3.6
          ? 'Sun (You Are Here)'
          : this.logScale < 5.8
            ? 'Solar System · Orion Spur'
            : this.logScale < 7.8
              ? 'Milky Way (Us)'
              : 'Earth / Milky Way';
    ctx.fillStyle = 'rgba(2, 4, 12, 0.88)';
    ctx.fillText(hereLabel, cx, cy + 17);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(hereLabel, cx, cy + 16);
    ctx.restore();

    // Layer 9: Interactive Cosmic Landmarks
    for (const item of COSMIC_LANDMARKS) {
      const alpha = this.alphaForWindow(item.minLog, item.maxLog, 0.45);
      if (alpha <= 0.04) continue;

      const sp = toScreen(item.x, item.y);
      if (sp.x < -80 || sp.x > width + 80 || sp.y < -80 || sp.y > height + 80) continue;

      this.screenItems.set(item.id, { x: sp.x, y: sp.y, r: item.radius, item });

      const isActive = item.id === this.selectedId || item.id === this.hoveredId;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Special visual treatment for voids, exoplanet solar systems, and dwarf galaxies
      if (item.kind === 'void') {
        const vr = Math.max(24, Math.min(120, 165e6 * pxPerLy));
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, vr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(2, 4, 10, 0.62)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (item.kind === 'exoplanet') {
        const glowR = item.radius * (isActive ? 3.4 : 2.5);
        const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, glowR);
        g.addColorStop(0, item.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Tiny orbiting ring to distinguish alien solar systems from lone stars
        ctx.strokeStyle = `${item.color}aa`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, item.radius + 4.5, (item.radius + 4.5) * 0.48, -0.35, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting exoplanet dot
        const planetAng = timeSec * 1.4 + sp.x * 0.1;
        const px = sp.x + Math.cos(planetAng) * (item.radius + 4.5);
        const py = sp.y + Math.sin(planetAng) * (item.radius + 4.5) * 0.48;
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(2.3, item.radius * 0.46), 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'dwarf-galaxy') {
        const gx = item.radius * 2.4;
        const gy = item.radius * 1.25;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(-0.45);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, gx * 1.4);
        g.addColorStop(0, '#fff7ed');
        g.addColorStop(0.28, item.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, gx * 1.4, gy * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const glowR = item.radius * (isActive ? 3.2 : 2.3);
        const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, glowR);
        g.addColorStop(0, item.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(2.4, item.radius * 0.48), 0, Math.PI * 2);
        ctx.fill();
      }

      if (isActive) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, item.radius + 7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.font = isActive
        ? '600 11.5px Inter, "Segoe UI", system-ui, sans-serif'
        : '500 10.5px Inter, "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(2, 4, 12, 0.9)';
      ctx.fillText(item.name, sp.x, sp.y + item.radius + 14);
      ctx.fillStyle = isActive ? '#f8fafc' : 'rgba(226, 232, 240, 0.88)';
      ctx.fillText(item.name, sp.x, sp.y + item.radius + 13);
      ctx.restore();
    }

    // Layer 10: Physical Scale Bar (bottom-left above dock on desktop)
    if (width > 560) {
      const barW = 120;
      const barLy = (barW / minDim) * spanLy;
      const bx = 20;
      const by = height - 138;
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, by - 5);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + barW, by);
      ctx.lineTo(bx + barW, by - 5);
      ctx.stroke();

      ctx.font = '500 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.fillText(formatDistanceLy(barLy), bx + barW / 2, by - 9);
      ctx.restore();
    }
  }
}
