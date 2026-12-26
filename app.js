import { CELESTIAL_BODIES, BODY_BY_ID } from './data.js';
import { SolarSystemEngine } from './simulation.js';
import { COSMIC_TIERS, COSMIC_LANDMARKS, COSMIC_BY_ID } from './universe-data.js';

// DOM references
const canvas = document.getElementById('solar-canvas');
const simDateEl = document.getElementById('sim-date');
const focusLabelEl = document.getElementById('focus-label');
const zoomLabelEl = document.getElementById('zoom-label');
const scaleBanner = document.getElementById('scale-banner');

const tooltipEl = document.getElementById('planet-tooltip');
const tooltipNameEl = document.getElementById('tooltip-name');
const tooltipMetaEl = document.getElementById('tooltip-meta');

const inspectorEl = document.getElementById('inspector');
const inspTypeEl = document.getElementById('insp-type');
const inspNameEl = document.getElementById('insp-name');
const inspTaglineEl = document.getElementById('insp-tagline');
const inspBodyEl = document.getElementById('insp-body');
const inspCloseBtn = document.getElementById('insp-close');
const prevBodyBtn = document.getElementById('prev-body-btn');
const nextBodyBtn = document.getElementById('next-body-btn');

const planetNavEl = document.getElementById('planet-nav');
const cosmicNavEl = document.getElementById('cosmic-nav');
const solarControlsEl = document.getElementById('solar-controls');
const cosmicControlsEl = document.getElementById('cosmic-controls');
const cosmicSlider = document.getElementById('cosmic-slider');
const cosmicReadout = document.getElementById('cosmic-readout');
const cosmicSolarBtn = document.getElementById('cosmic-solar-btn');
const cosmicEdgeBtn = document.getElementById('cosmic-edge-btn');
const inspectorTabsEl = document.querySelector('.inspector-tabs');

const playPauseBtn = document.getElementById('play-pause-btn');
const playIconEl = document.getElementById('play-icon');
const playLabelEl = document.getElementById('play-label');
const speedSlider = document.getElementById('speed-slider');
const speedReadout = document.getElementById('speed-readout');

const toggleOrbitsBtn = document.getElementById('toggle-orbits-btn');
const toggleLabelsBtn = document.getElementById('toggle-labels-btn');
const toggleBeltsBtn = document.getElementById('toggle-belts-btn');
const resetCamBtn = document.getElementById('reset-cam-btn');

const shortcutsBtn = document.getElementById('shortcuts-btn');
const shortcutsDialog = document.getElementById('shortcuts-dialog');
const closeShortcutsBtn = document.getElementById('close-shortcuts-btn');

let activeBodyId = null;
let activeCosmicId = null;
let activeTab = 'overview';

// Speed slider curve (exponential from 0.25 d/s to 365 d/s)
function sliderToSpeed(val) {
  const t = Number(val) / 100;
  return 0.25 * Math.pow(365 / 0.25, t);
}

function formatSpeed(daysPerSec) {
  if (daysPerSec < 1) return `${(daysPerSec * 24).toFixed(0)} h/s`;
  if (daysPerSec < 60) return `${daysPerSec.toFixed(daysPerSec < 10 ? 1 : 0)} d/s`;
  return `${(daysPerSec / 30).toFixed(1)} mo/s`;
}

// Initialize Engine
const engine = new SolarSystemEngine(canvas, {
  onSelectBody: (id) => openInspector(id),
  onFocusReleased: () => {
    focusLabelEl.textContent = 'Free Camera';
  },
  onHoverBody: (body, x, y) => {
    if (!body) {
      tooltipEl.classList.remove('is-visible');
      tooltipEl.setAttribute('aria-hidden', 'true');
      return;
    }
    tooltipNameEl.textContent = body.name;
    tooltipMetaEl.textContent = `${body.metrics.distanceLabel} · ${body.metrics.diameterLabel}`;
    tooltipEl.style.left = `${Math.min(window.innerWidth - 220, x)}px`;
    tooltipEl.style.top = `${Math.min(window.innerHeight - 64, y)}px`;
    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');
  },
  onTick: ({ dateStr, zoomStr }) => {
    simDateEl.textContent = dateStr;
    zoomLabelEl.textContent = zoomStr;
  },
  onSelectCosmic: (id) => openCosmicInspector(id),
  onHoverCosmic: (item, x, y) => {
    if (!item) {
      tooltipEl.classList.remove('is-visible');
      tooltipEl.setAttribute('aria-hidden', 'true');
      return;
    }
    tooltipNameEl.textContent = item.name;
    tooltipMetaEl.textContent = `${item.type} · ${item.metrics.distance}`;
    tooltipEl.style.left = `${Math.min(window.innerWidth - 240, x)}px`;
    tooltipEl.style.top = `${Math.min(window.innerHeight - 64, y)}px`;
    tooltipEl.classList.add('is-visible');
    tooltipEl.setAttribute('aria-hidden', 'false');
  },
  onUniverseTick: ({ logScale, spanLabel, tier }) => {
    focusLabelEl.textContent = tier.name;
    zoomLabelEl.textContent = spanLabel;
    cosmicReadout.textContent = spanLabel;
    if (document.activeElement !== cosmicSlider) {
      cosmicSlider.value = String(Math.round(logScale * 100));
    }
    for (const chip of cosmicNavEl.querySelectorAll('.planet-chip')) {
      chip.classList.toggle('is-active', chip.dataset.tier === tier.id);
    }
  },
});

// Sync initial play button state (respects reduced motion)
function syncPlayUI() {
  playPauseBtn.classList.toggle('is-active', engine.isPlaying);
  playIconEl.textContent = engine.isPlaying ? '❚❚' : '▶';
  playLabelEl.textContent = engine.isPlaying ? 'Pause' : 'Play';
}
syncPlayUI();

// Build bottom planet quick-jump navigation chips
for (const body of CELESTIAL_BODIES) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'planet-chip';
  btn.dataset.id = body.id;
  btn.innerHTML = `<span class="chip-dot" style="background:${body.color};color:${body.glowColor};"></span><span>${body.name}</span>`;
  btn.addEventListener('click', () => openInspector(body.id));
  planetNavEl.appendChild(btn);
}

function updateActiveChips() {
  for (const chip of planetNavEl.querySelectorAll('.planet-chip')) {
    chip.classList.toggle('is-active', chip.dataset.id === activeBodyId);
  }
}

function openInspector(id) {
  const body = BODY_BY_ID[id];
  if (!body) return;

  activeCosmicId = null;
  engine.universe.selectedId = null;
  activeBodyId = id;
  inspectorTabsEl.classList.remove('is-hidden');
  engine.selectBody(id);
  focusLabelEl.textContent = body.name;

  inspTypeEl.textContent = body.type;
  inspNameEl.textContent = body.name;
  inspTaglineEl.textContent = body.tagline;

  inspectorEl.classList.add('is-open');
  inspectorEl.setAttribute('aria-hidden', 'false');
  updateActiveChips();
  renderInspectorTab();
}

function openCosmicInspector(id) {
  const item = COSMIC_BY_ID[id];
  if (!item) return;

  activeBodyId = null;
  activeCosmicId = id;
  engine.universe.selectedId = id;
  inspectorTabsEl.classList.add('is-hidden');
  updateActiveChips();

  inspTypeEl.textContent = item.type;
  inspNameEl.textContent = item.name;
  inspTaglineEl.textContent = item.tagline;

  const factsHtml = item.facts.map((f) => `<li class="fact-item">${f}</li>`).join('');
  inspBodyEl.innerHTML = `
    <p class="inspector-desc">${item.description}</p>
    <div class="metric-grid">
      <div class="metric-card">
        <div class="metric-label">Distance</div>
        <div class="metric-value">${item.metrics.distance}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Scale / Size</div>
        <div class="metric-value">${item.metrics.size}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Age / Epoch</div>
        <div class="metric-value">${item.metrics.age}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Motion / Count</div>
        <div class="metric-value">${item.metrics.speed}</div>
      </div>
    </div>
    <div class="section-heading">Cosmic Highlights</div>
    <ul class="fact-list">${factsHtml}</ul>
  `;

  inspectorEl.classList.add('is-open');
  inspectorEl.setAttribute('aria-hidden', 'false');
}

function closeInspector() {
  const wasCosmic = Boolean(activeCosmicId);
  activeBodyId = null;
  activeCosmicId = null;
  engine.universe.selectedId = null;
  inspectorEl.classList.remove('is-open');
  inspectorEl.setAttribute('aria-hidden', 'true');
  inspectorTabsEl.classList.remove('is-hidden');
  updateActiveChips();
  if (!wasCosmic && engine.mode !== 'universe') {
    focusLabelEl.textContent = 'Solar System';
    engine.resetView();
  }
}

function renderInspectorTab() {
  const body = BODY_BY_ID[activeBodyId];
  if (!body) return;

  for (const tab of document.querySelectorAll('.tab-btn')) {
    const isActive = tab.dataset.tab === activeTab;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  }

  if (activeTab === 'overview') {
    const factsHtml = body.facts.map((f) => `<li class="fact-item">${f}</li>`).join('');
    inspBodyEl.innerHTML = `
      <p class="inspector-desc">${body.description}</p>
      <div class="metric-grid">
        <div class="metric-card">
          <div class="metric-label">Distance from Sun</div>
          <div class="metric-value">${body.metrics.distanceLabel}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Diameter</div>
          <div class="metric-value">${body.metrics.diameterLabel}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Orbital Period</div>
          <div class="metric-value">${body.metrics.yearLength}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Mean Temp</div>
          <div class="metric-value">${body.metrics.tempC}</div>
        </div>
      </div>
      <div class="section-heading">Key Highlights</div>
      <ul class="fact-list">${factsHtml}</ul>
    `;
  } else if (activeTab === 'data') {
    const compHtml = body.composition
      .map(
        (c) => `
        <div class="comp-row">
          <div class="comp-header">
            <span class="comp-label">${c.label}</span>
            <span class="comp-pct">${c.pct}%</span>
          </div>
          <div class="comp-track">
            <div class="comp-fill" style="width:${c.pct}%;background:${c.color};"></div>
          </div>
        </div>
      `
      )
      .join('');

    inspBodyEl.innerHTML = `
      <div class="metric-grid">
        <div class="metric-card">
          <div class="metric-label">Mass</div>
          <div class="metric-value">${body.metrics.massLabel}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Surface Gravity</div>
          <div class="metric-value">${body.metrics.gravityMs2} m/s²</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Day Length</div>
          <div class="metric-value">${body.metrics.dayLength}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Axial Tilt</div>
          <div class="metric-value">${body.axialTiltDeg}°</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Eccentricity</div>
          <div class="metric-value">${body.eccentricity}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Known Moons</div>
          <div class="metric-value">${body.metrics.moonsCount}</div>
        </div>
      </div>
      <div class="section-heading">Atmosphere / Interior</div>
      <p class="inspector-desc" style="margin-bottom:12px;">${body.metrics.atmosphere}</p>
      ${compHtml}
    `;
  } else if (activeTab === 'moons') {
    if (body.moons.length === 0) {
      inspBodyEl.innerHTML = `
        <p class="inspector-desc">
          ${body.name} has <strong>${body.metrics.moonsCount}</strong> known natural satellites.
        </p>
        <div class="fact-item">
          Inner worlds closer to the Sun experience stronger solar gravity, making it harder to capture or retain moons over billions of years.
        </div>
      `;
    } else {
      const moonsHtml = body.moons
        .map(
          (m) => `
          <div class="moon-card">
            <div class="moon-dot" style="background:${m.color};"></div>
            <div>
              <div class="moon-name">${m.name}</div>
              <div class="moon-meta">${m.diameterKm} Ø · ${m.distanceKm} from ${body.name}</div>
              <p class="moon-note">${m.note}</p>
            </div>
          </div>
        `
        )
        .join('');
      inspBodyEl.innerHTML = `
        <p class="inspector-desc" style="margin-bottom:12px;">
          Showing major featured moons out of <strong>${body.metrics.moonsCount}</strong> known satellites orbiting ${body.name}.
        </p>
        ${moonsHtml}
      `;
    }
  }
}

// Inspector Events
inspCloseBtn.addEventListener('click', closeInspector);

for (const tab of document.querySelectorAll('.tab-btn')) {
  tab.addEventListener('click', () => {
    activeTab = tab.dataset.tab;
    renderInspectorTab();
  });
}

function stepBody(delta) {
  if (activeCosmicId) {
    const idx = COSMIC_LANDMARKS.findIndex((c) => c.id === activeCosmicId);
    const next = COSMIC_LANDMARKS[(idx + delta + COSMIC_LANDMARKS.length) % COSMIC_LANDMARKS.length];
    engine.universe.setTargetLogScale((next.minLog + next.maxLog) / 2);
    openCosmicInspector(next.id);
    return;
  }
  const idx = CELESTIAL_BODIES.findIndex((b) => b.id === activeBodyId);
  const nextIdx = (idx + delta + CELESTIAL_BODIES.length) % CELESTIAL_BODIES.length;
  openInspector(CELESTIAL_BODIES[nextIdx].id);
}

prevBodyBtn.addEventListener('click', () => stepBody(-1));
nextBodyBtn.addEventListener('click', () => stepBody(1));

// Build cosmic scale tier quick-jump chips
for (const tier of COSMIC_TIERS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'planet-chip';
  btn.dataset.tier = tier.id;
  btn.innerHTML = `<span>${tier.shortLabel}</span>`;
  btn.title = `${tier.name} (${tier.spanLabel})`;
  btn.addEventListener('click', () => {
    engine.universe.setTargetLogScale(tier.logScale);
  });
  cosmicNavEl.appendChild(btn);
}

// View Mode Switch
function applyViewMode(mode) {
  for (const b of document.querySelectorAll('.mode-btn')) {
    b.classList.toggle('is-active', b.dataset.mode === mode);
  }
  const isUniverse = mode === 'universe';
  engine.setMode(mode);

  scaleBanner.textContent = isUniverse
    ? 'Scroll or drag the Scale slider to zoom from the Solar System (10 AU) to the Observable Universe (93 Gly) · Click landmarks to inspect'
    : 'True relative diameters · Sun shown at left edge (109× wider than Earth) · Click any world to inspect';
  scaleBanner.classList.toggle('is-visible', mode === 'compare' || isUniverse);

  planetNavEl.classList.toggle('is-hidden', isUniverse);
  solarControlsEl.classList.toggle('is-hidden', isUniverse);
  cosmicNavEl.classList.toggle('is-hidden', !isUniverse);
  cosmicControlsEl.classList.toggle('is-hidden', !isUniverse);

  if (isUniverse) {
    closeInspector();
    focusLabelEl.textContent = 'Milky Way';
  } else {
    activeCosmicId = null;
    engine.universe.selectedId = null;
    focusLabelEl.textContent = activeBodyId ? BODY_BY_ID[activeBodyId]?.name || 'Solar System' : 'Solar System';
  }
}

for (const btn of document.querySelectorAll('.mode-btn')) {
  btn.addEventListener('click', () => applyViewMode(btn.dataset.mode));
}

// Cosmic Controls
cosmicSlider.addEventListener('input', () => {
  engine.universe.setTargetLogScale(Number(cosmicSlider.value) / 100);
});

cosmicSolarBtn.addEventListener('click', () => applyViewMode('perspective'));
cosmicEdgeBtn.addEventListener('click', () => {
  engine.universe.setTargetLogScale(11.02);
  openCosmicInspector('cmb');
});

// Controls Bar
playPauseBtn.addEventListener('click', () => {
  engine.isPlaying = !engine.isPlaying;
  syncPlayUI();
});

const initialSpeed = sliderToSpeed(speedSlider.value);
engine.daysPerSecond = initialSpeed;
speedReadout.textContent = formatSpeed(initialSpeed);

speedSlider.addEventListener('input', () => {
  const speed = sliderToSpeed(speedSlider.value);
  engine.daysPerSecond = speed;
  speedReadout.textContent = formatSpeed(speed);
});

toggleOrbitsBtn.addEventListener('click', () => {
  engine.showOrbits = !engine.showOrbits;
  toggleOrbitsBtn.classList.toggle('is-active', engine.showOrbits);
});

toggleLabelsBtn.addEventListener('click', () => {
  engine.showLabels = !engine.showLabels;
  toggleLabelsBtn.classList.toggle('is-active', engine.showLabels);
});

toggleBeltsBtn.addEventListener('click', () => {
  engine.showBelts = !engine.showBelts;
  toggleBeltsBtn.classList.toggle('is-active', engine.showBelts);
});

resetCamBtn.addEventListener('click', () => {
  closeInspector();
});

// Shortcuts Dialog (native <dialog>)
shortcutsBtn.addEventListener('click', () => {
  shortcutsDialog.showModal();
});
closeShortcutsBtn.addEventListener('click', () => shortcutsDialog.close());
shortcutsDialog.addEventListener('click', (e) => {
  if (e.target === shortcutsDialog) shortcutsDialog.close();
});

// Global Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  if (e.key === ' ') {
    // Allow Space to activate focused buttons normally without double-toggling Play/Pause
    if (e.target.tagName === 'BUTTON') return;
    e.preventDefault();
    engine.isPlaying = !engine.isPlaying;
    syncPlayUI();
  } else if (e.key === 'o' || e.key === 'O') {
    toggleOrbitsBtn.click();
  } else if (e.key === 'l' || e.key === 'L') {
    toggleLabelsBtn.click();
  } else if (e.key === 'r' || e.key === 'R') {
    closeInspector();
  } else if (e.key === 'u' || e.key === 'U') {
    applyViewMode(engine.mode === 'universe' ? 'perspective' : 'universe');
  } else if (e.key === 'Escape') {
    if (shortcutsDialog.open) shortcutsDialog.close();
    else if (activeBodyId || activeCosmicId) closeInspector();
  } else if (e.key === '?') {
    if (shortcutsDialog.open) shortcutsDialog.close();
    else shortcutsDialog.showModal();
  } else if (e.key >= '0' && e.key <= '9' && engine.mode !== 'universe') {
    const idx = Number(e.key);
    if (CELESTIAL_BODIES[idx]) openInspector(CELESTIAL_BODIES[idx].id);
  }
});
