import { CELESTIAL_BODIES } from './data.js';
import { UniverseRenderer } from './universe.js';

/**
 * High-DPI Canvas 2D Solar System rendering & physics engine.
 * Features:
 * - Multi-layer parallax starfield & procedural Milky Way dust band
 * - Animated Asteroid Belt & Kuiper Belt
 * - Keplerian elliptical orbits with perspective tilt
 * - Procedural planet textures with terminator shading facing the Sun
 * - Saturn & Uranus multi-band rings with back/front depth occlusion
 * - Orbiting major moons
 * - Smooth damped camera pan, cursor-centered zoom, and target tracking
 * - True relative-diameter Scale Comparison mode
 */
export class SolarSystemEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Simulation state
    this.isPlaying = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.daysPerSecond = 30;
    this.simDays = 0;
    this.baseDateMs = new Date('2026-12-21T00:00:00Z').getTime();

    // View options
    this.mode = 'perspective'; // 'perspective' | 'top' | 'compare' | 'universe'
    this.showOrbits = true;
    this.showLabels = true;
    this.showBelts = true;

    // Observable Universe cosmic zoom renderer
    this.universe = new UniverseRenderer();
    this.lastCosmicSpan = '';
    this.lastCosmicTierId = '';

    // Camera state (world coordinates)
    this.camX = 0;
    this.camY = 0;
    this.targetCamX = 0;
    this.targetCamY = 0;
    this.zoom = 0.85;
    this.targetZoom = 0.85;
    this.tilt = 0.52;
    this.targetTilt = 0.52;

    // Interaction state
    this.selectedId = null;
    this.trackingId = null;
    this.hoveredId = null;
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    this.activePointers = new Map();
    this.lastPinchDist = null;

    // Screen-space positions for hit-testing
    this.screenBodies = new Map();

    // Cached render state
    this.bgGradient = null;
    this.lastDateStr = '';
    this.lastZoomStr = '';

    // Background & procedural assets
    this.stars = [];
    this.asteroids = [];
    this.kuiper = [];
    this.orbitPaths = new Map();
    this.nebulaCanvas = null;

    // Bound resize listener for clean teardown
    this._onResize = () => this.handleResize();

    // Animation loop
    this.rafId = null;
    this.lastFrameTime = performance.now();

    this.initAssets();
    this.handleResize();
    this.fitInitialZoom();
    this.bindEvents();
    this.start();
  }

  initAssets() {
    // Seeded pseudo-random for deterministic starfield
    let seed = 421987;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 420 background stars with spectral color temperatures
    const spectralColors = ['#ffffff', '#dbeafe', '#fef3c7', '#fde68a', '#e0f2fe', '#fed7aa'];
    for (let i = 0; i < 420; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        radius: 0.4 + rand() * 1.45,
        alpha: 0.28 + rand() * 0.72,
        twinkleSpeed: 0.6 + rand() * 2.2,
        twinklePhase: rand() * Math.PI * 2,
        color: spectralColors[Math.floor(rand() * spectralColors.length)],
      });
    }

    // Main Asteroid Belt (between Mars 170 and Jupiter 248) — precompute Cartesian unit offsets
    for (let i = 0; i < 650; i++) {
      const r = 194 + rand() * 34;
      const angle = rand() * Math.PI * 2;
      this.asteroids.push({
        bx: Math.cos(angle) * r,
        by: Math.sin(angle) * r,
        size: 0.65 + rand() * 1.25,
        bucket: Math.floor(rand() * 3), // 3 batched alpha/tone buckets
      });
    }

    // Kuiper Belt (beyond Neptune 458) — precompute Cartesian unit offsets
    for (let i = 0; i < 520; i++) {
      const r = 482 + rand() * 68;
      const angle = rand() * Math.PI * 2;
      this.kuiper.push({
        bx: Math.cos(angle) * r,
        by: Math.sin(angle) * r,
        size: 0.65 + rand() * 1.2,
        bucket: Math.floor(rand() * 2),
      });
    }

    // Precompute elliptical orbit vertices once (eliminates 1,152 trig calls/frame)
    for (const body of CELESTIAL_BODIES) {
      if (body.orbitRadius === 0) continue;
      const e = body.eccentricity * 0.65;
      const a = body.orbitRadius;
      const steps = 128;
      const pts = new Float32Array((steps + 1) * 2);
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const r = (a * (1 - e * e)) / (1 + e * Math.cos(ang));
        pts[i * 2] = r * Math.cos(ang);
        pts[i * 2 + 1] = r * Math.sin(ang);
      }
      this.orbitPaths.set(body.id, pts);
    }

    // Pre-render subtle Milky Way dust glow offscreen
    this.nebulaCanvas = document.createElement('canvas');
    this.nebulaCanvas.width = 1024;
    this.nebulaCanvas.height = 1024;
    const nctx = this.nebulaCanvas.getContext('2d');
    nctx.save();
    nctx.translate(512, 512);
    nctx.rotate(-0.55);

    const band = nctx.createLinearGradient(0, -260, 0, 260);
    band.addColorStop(0, 'rgba(15, 23, 52, 0)');
    band.addColorStop(0.35, 'rgba(42, 62, 118, 0.11)');
    band.addColorStop(0.5, 'rgba(84, 108, 168, 0.16)');
    band.addColorStop(0.65, 'rgba(54, 48, 106, 0.10)');
    band.addColorStop(1, 'rgba(15, 23, 52, 0)');
    nctx.fillStyle = band;
    nctx.fillRect(-760, -260, 1520, 520);

    // Soft nebula pockets
    const pockets = [
      { x: -210, y: 18, r: 210, color: 'rgba(56, 102, 198, 0.09)' },
      { x: 180, y: -24, r: 240, color: 'rgba(130, 88, 178, 0.08)' },
      { x: 40, y: 30, r: 190, color: 'rgba(218, 158, 92, 0.045)' },
    ];
    for (const p of pockets) {
      const g = nctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, p.color);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      nctx.fillStyle = g;
      nctx.beginPath();
      nctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      nctx.fill();
    }
    nctx.restore();
  }

  fitInitialZoom() {
    const minDim = Math.min(this.width, this.height);
    const desired = Math.max(0.42, Math.min(1.05, minDim / 980));
    this.zoom = desired;
    this.targetZoom = desired;
  }

  handleResize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Cache deep-space background gradient on resize
    const bg = this.ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78
    );
    bg.addColorStop(0, '#091022');
    bg.addColorStop(0.55, '#040712');
    bg.addColorStop(1, '#020308');
    this.bgGradient = bg;
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
  }

  bindEvents() {
    window.addEventListener('resize', this._onResize);

    this.canvas.addEventListener('pointerdown', (e) => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.dragMoved = false;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        this.canvas.classList.add('is-dragging');
      } else if (this.activePointers.size === 2) {
        const pts = [...this.activePointers.values()];
        this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer events that cannot be captured
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (this.activePointers.size === 2) {
        const pts = [...this.activePointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.lastPinchDist) {
          const factor = dist / this.lastPinchDist;
          if (this.mode === 'universe') {
            this.universe.zoomBy(-Math.log10(factor) * 1.4);
          } else {
            this.targetZoom = Math.max(0.28, Math.min(5.2, this.targetZoom * factor));
          }
        }
        this.lastPinchDist = dist;
        return;
      }

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        if (Math.hypot(dx, dy) > 2) this.dragMoved = true;

        if (this.mode === 'universe') {
          this.universe.panBy(dx, dy, this.width, this.height);
        } else if (this.mode !== 'compare') {
          this.targetCamX = Math.max(-850, Math.min(850, this.targetCamX - dx / this.zoom));
          this.targetCamY = Math.max(
            -850,
            Math.min(850, this.targetCamY - dy / (this.zoom * Math.max(0.32, this.tilt)))
          );
          if (this.trackingId && Math.hypot(dx, dy) > 4) {
            // Release camera auto-tracking while keeping planet selected in inspector
            this.trackingId = null;
            this.callbacks.onFocusReleased?.();
          }
        }
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        return;
      }

      this.updateHover(e.clientX, e.clientY);
    });

    const releasePointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.lastPinchDist = null;
      }
      if (this.isDragging && this.activePointers.size === 0) {
        this.isDragging = false;
        this.canvas.classList.remove('is-dragging');
        if (!this.dragMoved) {
          if (this.mode === 'universe') {
            const hit = this.universe.hitTest(e.clientX, e.clientY);
            if (hit) {
              this.universe.selectedId = hit.id;
              this.callbacks.onSelectCosmic?.(hit.id);
            }
          } else {
            const hit = this.hitTest(e.clientX, e.clientY);
            if (hit) {
              this.callbacks.onSelectBody?.(hit.id);
            }
          }
        }
      }
    };

    this.canvas.addEventListener('pointerup', releasePointer);
    this.canvas.addEventListener('pointercancel', releasePointer);
    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredId = null;
      this.callbacks.onHoverBody?.(null, 0, 0);
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.mode === 'compare') return;
        if (this.mode === 'universe') {
          this.universe.zoomBy(e.deltaY * 0.0022);
          return;
        }
        const zoomFactor = Math.exp(-e.deltaY * 0.00115);
        this.targetZoom = Math.max(0.28, Math.min(5.2, this.targetZoom * zoomFactor));
      },
      { passive: false }
    );
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'perspective') {
      this.targetTilt = 0.52;
      if (!this.selectedId) this.fitInitialZoom();
    } else if (mode === 'top') {
      this.targetTilt = 1.0;
      if (!this.selectedId) this.fitInitialZoom();
    } else if (mode === 'compare') {
      this.targetCamX = 0;
      this.targetCamY = 0;
    } else if (mode === 'universe') {
      this.targetCamX = 0;
      this.targetCamY = 0;
      this.lastCosmicSpan = '';
      this.lastCosmicTierId = '';
    }
  }

  selectBody(id) {
    this.selectedId = id;
    this.trackingId = id;
    if (!id) return;
    if (this.mode !== 'compare') {
      const body = CELESTIAL_BODIES.find((b) => b.id === id);
      if (body) {
        const focusZoom =
          body.id === 'sun'
            ? 1.8
            : body.id === 'jupiter' || body.id === 'saturn'
              ? 2.2
              : body.id === 'uranus' || body.id === 'neptune'
                ? 2.6
                : 3.1;
        this.targetZoom = focusZoom;
      }
    }
  }

  resetView() {
    this.selectedId = null;
    this.trackingId = null;
    this.targetCamX = 0;
    this.targetCamY = 0;
    this.fitInitialZoom();
  }

  getBodyWorldPos(body, days = this.simDays) {
    if (body.orbitRadius === 0) return { x: 0, y: 0, angle: 0 };
    const startRad = (body.startAngleDeg * Math.PI) / 180;
    const meanMotion = (Math.PI * 2) / body.orbitPeriodDays;
    const angle = startRad + days * meanMotion;

    // Subtle visual Keplerian ellipse with Sun at one focus
    const e = body.eccentricity * 0.65;
    const a = body.orbitRadius;
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(angle));
    return {
      x: r * Math.cos(angle),
      y: r * Math.sin(angle),
      angle,
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: this.width / 2 + (wx - this.camX) * this.zoom,
      y: this.height / 2 + (wy - this.camY) * this.zoom * this.tilt,
    };
  }

  hitTest(sx, sy) {
    let closest = null;
    let bestDist = Infinity;
    for (const [id, info] of this.screenBodies.entries()) {
      const d = Math.hypot(sx - info.x, sy - info.y);
      const hitRadius = Math.max(16, info.r + 8);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        closest = info.body;
      }
    }
    return closest;
  }

  updateHover(sx, sy) {
    if (this.mode === 'universe') {
      const hit = this.universe.hitTest(sx, sy);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.universe.hoveredId) {
        this.universe.hoveredId = nextId;
        this.canvas.classList.toggle('is-hovering', Boolean(hit));
      }
      this.callbacks.onHoverCosmic?.(hit, sx, sy);
      return;
    }
    const hit = this.hitTest(sx, sy);
    const nextId = hit ? hit.id : null;
    if (nextId !== this.hoveredId) {
      this.hoveredId = nextId;
      this.canvas.classList.toggle('is-hovering', Boolean(hit));
    }
    this.callbacks.onHoverBody?.(hit, sx, sy);
  }

  start() {
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;

      this.update(dt);
      this.render(now / 1000);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.isPlaying) {
      this.simDays += dt * this.daysPerSecond;
    }

    // Smoothly track focused planet (released if user drags camera manually)
    if (this.trackingId && this.mode !== 'compare') {
      const body = CELESTIAL_BODIES.find((b) => b.id === this.trackingId);
      if (body) {
        const pos = this.getBodyWorldPos(body);
        // Slightly shift camera right when inspector is open on desktop
        const inspectorShift = this.width > 820 ? 130 / Math.max(0.5, this.zoom) : 0;
        this.targetCamX = pos.x + inspectorShift;
        this.targetCamY = pos.y;
      }
    }

    const lerp = 1 - Math.exp(-8.5 * dt);
    this.camX += (this.targetCamX - this.camX) * lerp;
    this.camY += (this.targetCamY - this.camY) * lerp;
    this.zoom += (this.targetZoom - this.zoom) * lerp;
    this.tilt += (this.targetTilt - this.tilt) * lerp;

    if (this.mode === 'universe') {
      const uState = this.universe.update(dt);
      if (uState.spanLabel !== this.lastCosmicSpan || uState.tier.id !== this.lastCosmicTierId) {
        this.lastCosmicSpan = uState.spanLabel;
        this.lastCosmicTierId = uState.tier.id;
        this.callbacks.onUniverseTick?.(uState);
      }
      return;
    }

    // Throttle DOM telemetry callbacks — only fire when displayed values change
    const currentDate = new Date(this.baseDateMs + this.simDays * 86400000);
    const isoDate = currentDate.toISOString().slice(0, 10);
    const zoomStr = `${this.zoom.toFixed(2)}×`;
    if (isoDate !== this.lastDateStr || zoomStr !== this.lastZoomStr) {
      this.lastDateStr = isoDate;
      this.lastZoomStr = zoomStr;
      this.callbacks.onTick?.({
        dateStr: isoDate,
        zoomStr,
      });
    }
  }

  render(timeSec) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space backdrop (cached gradient)
    ctx.fillStyle = this.bgGradient || '#040712';
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Milky Way nebula band
    if (this.nebulaCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      const scale = Math.max(this.width, this.height) / 860;
      ctx.drawImage(
        this.nebulaCanvas,
        this.width / 2 - 512 * scale,
        this.height / 2 - 512 * scale,
        1024 * scale,
        1024 * scale
      );
      ctx.restore();
    }

    // 3. Twinkling starfield
    for (const s of this.stars) {
      const twinkle = 0.78 + 0.22 * Math.sin(timeSec * s.twinkleSpeed + s.twinklePhase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.color;
      const sx = ((s.x * this.width - this.camX * 0.04) % this.width + this.width) % this.width;
      const sy = ((s.y * this.height - this.camY * 0.04) % this.height + this.height) % this.height;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    this.screenBodies.clear();

    if (this.mode === 'universe') {
      this.universe.render(ctx, this.width, this.height, timeSec);
    } else if (this.mode === 'compare') {
      this.renderScaleCompare(ctx, timeSec);
    } else {
      this.renderOrrery(ctx, timeSec);
    }

    ctx.restore();
  }

  renderOrrery(ctx, timeSec) {
    // 4. Orbital paths (using precomputed Float32Array vertices)
    if (this.showOrbits) {
      const halfW = this.width / 2;
      const halfH = this.height / 2;
      const z = this.zoom;
      const zt = z * this.tilt;
      const cx = this.camX;
      const cy = this.camY;

      for (const body of CELESTIAL_BODIES) {
        const pts = this.orbitPaths.get(body.id);
        if (!pts) continue;
        const isHighlighted = body.id === this.selectedId || body.id === this.hoveredId;

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) {
          const sx = halfW + (pts[i] - cx) * z;
          const sy = halfH + (pts[i + 1] - cy) * zt;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        if (body.isDwarf) {
          ctx.setLineDash([4, 6]);
        }
        ctx.strokeStyle = isHighlighted
          ? 'rgba(125, 185, 255, 0.72)'
          : 'rgba(180, 200, 235, 0.16)';
        ctx.lineWidth = isHighlighted ? 1.6 : 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Asteroid & Kuiper Belts
    if (this.showBelts) {
      this.renderBelt(ctx, this.asteroids, 0.06, timeSec, false);
      this.renderBelt(ctx, this.kuiper, 0.02, timeSec, true);
    }

    // 6. Compute positions & sort back-to-front by screen Y for depth ordering
    const renderItems = CELESTIAL_BODIES.map((body) => {
      const world = this.getBodyWorldPos(body);
      const screen = this.worldToScreen(world.x, world.y);
      const r = Math.max(
        body.id === 'sun' ? 14 : 3,
        body.visualRadius * Math.pow(this.zoom, 0.85)
      );
      return { body, world, screen, r };
    });

    renderItems.sort((a, b) => a.screen.y - b.screen.y);

    // 7. Render bodies, rings, moons, and labels
    for (const item of renderItems) {
      const { body, screen, r } = item;
      this.screenBodies.set(body.id, { x: screen.x, y: screen.y, r, body });

      if (body.id === 'sun') {
        this.drawSun(ctx, screen.x, screen.y, r, timeSec);
      } else {
        const sunScreen = this.worldToScreen(0, 0);
        const lightAngle = Math.atan2(sunScreen.y - screen.y, sunScreen.x - screen.x);

        // Selection ring
        if (body.id === this.selectedId || body.id === this.hoveredId) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, r + 9, 0, Math.PI * 2);
          ctx.strokeStyle =
            body.id === this.selectedId ? 'rgba(96, 165, 250, 0.85)' : 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.restore();
        }

        // Back half of rings
        if (body.hasRings) {
          this.drawRings(ctx, body, screen.x, screen.y, r, 'back');
        }

        // Planet sphere with procedural texture + Sun-facing lighting
        this.drawPlanet(ctx, body, screen.x, screen.y, r, lightAngle, timeSec);

        // Front half of rings
        if (body.hasRings) {
          this.drawRings(ctx, body, screen.x, screen.y, r, 'front');
        }

        // Moons (shown when zoomed reasonably close or focused)
        if (body.moons.length > 0 && (this.zoom > 0.9 || body.id === this.selectedId)) {
          this.drawMoons(ctx, body, screen.x, screen.y);
        }
      }

      if (this.showLabels) {
        this.drawLabel(ctx, body, screen.x, screen.y, r);
      }
    }
  }

  renderBelt(ctx, particles, timeFactor, timeSec, icy) {
    // Only 1 sin/cos pair per belt instead of 1,170 pairs/frame
    const rot = this.simDays * (icy ? 0.0005 : 0.0018) + timeSec * timeFactor * 0.04;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const z = this.zoom;
    const zt = z * this.tilt;
    const cx = this.camX;
    const cy = this.camY;
    const scaleSize = Math.min(1.4, z);

    const styles = icy
      ? ['rgba(165, 200, 235, 0.18)', 'rgba(186, 218, 245, 0.30)']
      : [
          'rgba(148, 138, 128, 0.28)',
          'rgba(176, 165, 152, 0.42)',
          'rgba(202, 190, 174, 0.52)',
        ];

    for (let b = 0; b < styles.length; b++) {
      ctx.fillStyle = styles[b];
      ctx.beginPath();
      for (const p of particles) {
        if (p.bucket !== b) continue;
        const wx = p.bx * cosR - p.by * sinR;
        const wy = p.bx * sinR + p.by * cosR;
        const sx = halfW + (wx - cx) * z;
        const sy = halfH + (wy - cy) * zt;
        if (sx < -4 || sx > this.width + 4 || sy < -4 || sy > this.height + 4) continue;
        const s = Math.max(0.75, p.size * scaleSize);
        ctx.rect(sx, sy, s, s);
      }
      ctx.fill();
    }
  }

  renderScaleCompare(ctx, timeSec) {
    const planets = CELESTIAL_BODIES.filter((b) => b.id !== 'sun');
    const sun = CELESTIAL_BODIES[0];

    // Reserve right-side margin when inspector drawer is open on desktop
    const inspectorOpenPad = this.selectedId && this.width > 820 ? 390 : 32;
    const leftEdge = 112;
    const availW = Math.max(320, this.width - leftEdge - inspectorOpenPad);
    const centerY = this.height * 0.5;

    // Compute proportional half-widths (including Saturn/Uranus rings) so planets NEVER overlap
    const minHalfW = 24;
    const gap = 14;
    const baseScale = 0.00118;
    const sumRingExtent = (scale) =>
      planets.reduce((acc, b) => {
        const r = Math.max(3, (b.metrics.diameterKm / 2) * scale);
        const visualHalf = b.hasRings ? r * b.ringOuter * 0.92 : r;
        return acc + Math.max(minHalfW, visualHalf) * 2;
      }, 0) + gap * (planets.length - 1);

    let pxPerKm = baseScale;
    const neededAtBase = sumRingExtent(baseScale);
    if (neededAtBase > availW) {
      // Binary-search largest scale where every planet + ring + gap fits cleanly inside availW
      let lo = 0.00018;
      let hi = baseScale;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2;
        if (sumRingExtent(mid) <= availW) lo = mid;
        else hi = mid;
      }
      pxPerKm = lo;
    }

    // Draw curved Sun limb on the left edge
    const sunR = Math.max(240, (sun.metrics.diameterKm / 2) * pxPerKm * 0.58);
    const sunCenterX = -sunR + 72;
    this.drawSun(ctx, sunCenterX, centerY, sunR, timeSec);
    this.screenBodies.set(sun.id, { x: 42, y: centerY, r: 44, body: sun });

    ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
    ctx.font = '600 12px Inter, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Sun (scaled limb)', 16, centerY - 12);

    // Subtle baseline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(96, centerY);
    ctx.lineTo(this.width - inspectorOpenPad, centerY);
    ctx.stroke();

    // Center the planet row horizontally within available space
    const totalRowW = sumRingExtent(pxPerKm);
    let cursorX = leftEdge + Math.max(0, (availW - totalRowW) / 2);

    planets.forEach((body, idx) => {
      const r = Math.max(3, (body.metrics.diameterKm / 2) * pxPerKm);
      const visualHalf = body.hasRings ? r * body.ringOuter * 0.92 : r;
      const slotHalf = Math.max(minHalfW, visualHalf);
      const x = cursorX + slotHalf;
      cursorX += slotHalf * 2 + gap;

      this.screenBodies.set(body.id, { x, y: centerY, r: Math.max(12, r), body });

      if (body.id === this.selectedId || body.id === this.hoveredId) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, centerY, Math.max(14, r + 9), 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.78)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();
      }

      if (body.hasRings) this.drawRings(ctx, body, x, centerY, r, 'back');
      this.drawPlanet(ctx, body, x, centerY, r, Math.PI, timeSec);
      if (body.hasRings) this.drawRings(ctx, body, x, centerY, r, 'front');

      // Stagger labels slightly on small worlds so adjacent names & diameters never collide
      const stagger = r < 14 && idx % 2 === 1 ? 26 : 0;
      const labelY = centerY + Math.max(24, r + 22) + stagger;
      ctx.fillStyle = body.id === this.selectedId ? '#93c5fd' : 'rgba(244, 247, 251, 0.9)';
      ctx.font = '600 11px Inter, "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(body.name, x, labelY);

      ctx.fillStyle = 'rgba(166, 178, 201, 0.78)';
      ctx.font = '500 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(`${body.metrics.diameterKm.toLocaleString()} km`, x, labelY + 13);
    });
  }

  drawSun(ctx, x, y, r, timeSec) {
    const pulse = 1 + 0.045 * Math.sin(timeSec * 1.8);

    // Outer corona
    const corona = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.6 * pulse);
    corona.addColorStop(0, 'rgba(255, 200, 90, 0.55)');
    corona.addColorStop(0.28, 'rgba(255, 130, 35, 0.24)');
    corona.addColorStop(0.6, 'rgba(255, 90, 15, 0.06)');
    corona.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.6 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Photosphere core
    const core = ctx.createRadialGradient(x - r * 0.18, y - r * 0.18, r * 0.1, x, y, r);
    core.addColorStop(0, '#fffbe6');
    core.addColorStop(0.35, '#ffdc6b');
    core.addColorStop(0.75, '#ff922b');
    core.addColorStop(1, '#d9480f');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Selection halo
    if (this.selectedId === 'sun' || this.hoveredId === 'sun') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r + 9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawPlanet(ctx, body, x, y, r, lightAngle, timeSec) {
    ctx.save();

    // Subtle atmospheric glow for Earth, Venus, giants
    if (['earth', 'venus', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(body.id)) {
      const atmo = ctx.createRadialGradient(x, y, r * 0.78, x, y, r * 1.42);
      atmo.addColorStop(0, `${body.glowColor}44`);
      atmo.addColorStop(1, `${body.glowColor}00`);
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clip to planet sphere
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    // Base fill
    ctx.fillStyle = body.color;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    // Procedural surface details
    const spin = (timeSec * 0.12) % 1;
    if (body.id === 'earth') {
      // Oceans gradient
      const ocean = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
      ocean.addColorStop(0, '#3b82f6');
      ocean.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = ocean;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);

      // Continents
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.25 + spin * r * 0.15, y - r * 0.15, r * 0.34, r * 0.22, -0.3, 0, Math.PI * 2);
      ctx.ellipse(x + r * 0.28, y + r * 0.18, r * 0.28, r * 0.32, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Polar ice cap
      ctx.fillStyle = 'rgba(248, 250, 252, 0.86)';
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.9, r * 0.55, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (body.id === 'jupiter') {
      const bands = [
        { y: -0.78, h: 0.24, c: '#a47551' },
        { y: -0.48, h: 0.2, c: '#e8d2b0' },
        { y: -0.22, h: 0.22, c: '#c48356' },
        { y: 0.05, h: 0.22, c: '#efe0c6' },
        { y: 0.3, h: 0.22, c: '#b87148' },
        { y: 0.58, h: 0.28, c: '#d8be98' },
      ];
      for (const b of bands) {
        ctx.fillStyle = b.c;
        ctx.fillRect(x - r, y + b.y * r, r * 2, b.h * r);
      }
      // Great Red Spot
      ctx.fillStyle = '#c2410c';
      ctx.beginPath();
      ctx.ellipse(x + r * 0.22, y + r * 0.26, r * 0.28, r * 0.14, -0.05, 0, Math.PI * 2);
      ctx.fill();
    } else if (body.id === 'saturn') {
      const bands = [
        { y: -0.75, h: 0.35, c: '#c9b07f' },
        { y: -0.35, h: 0.25, c: '#f1dfb8' },
        { y: -0.05, h: 0.26, c: '#dec28d' },
        { y: 0.28, h: 0.35, c: '#c4aa79' },
      ];
      for (const b of bands) {
        ctx.fillStyle = b.c;
        ctx.fillRect(x - r, y + b.y * r, r * 2, b.h * r);
      }
    } else if (body.id === 'mars') {
      ctx.fillStyle = '#a83c24';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.15, y + r * 0.1, r * 0.45, r * 0.28, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.9, r * 0.42, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (body.id === 'venus') {
      ctx.fillStyle = 'rgba(255, 237, 198, 0.52)';
      ctx.beginPath();
      ctx.ellipse(x, y - r * 0.2, r * 1.1, r * 0.28, 0.18, 0, Math.PI * 2);
      ctx.ellipse(x, y + r * 0.28, r * 1.1, r * 0.22, -0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (body.id === 'neptune') {
      ctx.fillStyle = 'rgba(147, 197, 253, 0.32)';
      ctx.fillRect(x - r, y - r * 0.35, r * 2, r * 0.18);
      ctx.fillRect(x - r, y + r * 0.22, r * 2, r * 0.14);
    } else if (body.id === 'pluto') {
      ctx.fillStyle = 'rgba(241, 234, 224, 0.72)';
      ctx.beginPath();
      ctx.ellipse(x + r * 0.1, y + r * 0.08, r * 0.38, r * 0.32, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (body.id === 'mercury') {
      ctx.fillStyle = 'rgba(87, 83, 78, 0.55)';
      ctx.beginPath();
      ctx.arc(x - r * 0.28, y - r * 0.2, r * 0.22, 0, Math.PI * 2);
      ctx.arc(x + r * 0.26, y + r * 0.22, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic Sun-facing lighting & night terminator shading
    const lx = x + Math.cos(lightAngle) * r * 0.62;
    const ly = y + Math.sin(lightAngle) * r * 0.62;
    const shade = ctx.createRadialGradient(lx, ly, r * 0.15, x, y, r * 1.25);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    shade.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(1, 'rgba(2, 4, 12, 0.78)');
    ctx.fillStyle = shade;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    ctx.restore();
  }

  drawRings(ctx, body, x, y, r, half) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(body.id === 'uranus' ? -1.18 : -0.34);

    const inner = r * body.ringInner;
    const outer = r * body.ringOuter;
    const squash = body.id === 'uranus' ? 0.26 : 0.34;
    const startAngle = half === 'back' ? Math.PI : 0;
    const endAngle = half === 'back' ? Math.PI * 2 : Math.PI;

    ctx.scale(1, squash);

    if (body.faintRings) {
      ctx.beginPath();
      ctx.arc(0, 0, (inner + outer) / 2, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
      ctx.lineWidth = Math.max(1.2, (outer - inner) * 0.55);
      ctx.stroke();
    } else {
      // Outer A-ring
      ctx.beginPath();
      ctx.arc(0, 0, outer * 0.9, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(218, 198, 162, 0.56)';
      ctx.lineWidth = (outer - inner) * 0.34;
      ctx.stroke();

      // Main bright B-ring (with Cassini gap between A & B)
      ctx.beginPath();
      ctx.arc(0, 0, inner + (outer - inner) * 0.34, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(240, 224, 188, 0.76)';
      ctx.lineWidth = (outer - inner) * 0.44;
      ctx.stroke();
    }

    ctx.restore();
  }

  drawMoons(ctx, body, px, py) {
    for (const moon of body.moons) {
      const ang = this.simDays * 0.09 * moon.speed;
      const orbitR = moon.orbitRadius * Math.pow(this.zoom, 0.72);
      const mx = px + Math.cos(ang) * orbitR;
      const my = py + Math.sin(ang) * orbitR * Math.max(0.45, this.tilt);

      if (this.showOrbits && this.selectedId === body.id) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(px, py, orbitR, orbitR * Math.max(0.45, this.tilt), 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = moon.color;
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(1.2, moon.visualRadius * Math.pow(this.zoom, 0.45)), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLabel(ctx, body, x, y, r) {
    const isHighlighted = body.id === this.selectedId || body.id === this.hoveredId;
    ctx.font = isHighlighted
      ? '600 12px Inter, "Segoe UI", system-ui, sans-serif'
      : '500 11px Inter, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const ly = y + r + 15;
    // Fast crisp text shadow (avoids expensive per-label shadowBlur)
    ctx.fillStyle = 'rgba(2, 4, 12, 0.88)';
    ctx.fillText(body.name, x, ly + 1);
    ctx.fillStyle = isHighlighted ? '#f8fafc' : 'rgba(208, 220, 240, 0.82)';
    ctx.fillText(body.name, x, ly);
  }
}
