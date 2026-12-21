# Helios Observatory — Interactive Solar System

An interactive, zero-dependency Solar System website built with HTML5 Canvas 2D, modern CSS, and ES modules.

## Features
- **Perspective & Top-Down Orrery**: Smoothly animated Keplerian elliptical orbits for the Sun, all 8 planets, Pluto, the Asteroid Belt, and the Kuiper Belt.
- **Scale Compare Mode**: View all planets side by side in true relative diameter scale against the limb of the Sun, with automatic ring-aware spacing.
- **Interactive Planet Inspector**: Click any celestial body (or use the bottom dock) to inspect Overview highlights, physical & atmospheric Data, and major featured Moons.
- **Procedural Planet Rendering**: Sun-facing day/night terminator shading, Saturn & Uranus rings with front/back occlusion, Earth continents/ice caps, Jupiter's Great Red Spot, and twinkling starfield.
- **Controls & Shortcuts**: Play/Pause (`Space`), Speed slider, Orbits (`O`), Labels (`L`), Belts toggle, Drag to pan, Scroll/Pinch to zoom, Reset View (`R`), Shortcuts help (`?`), and quick-select keys (`0`–`9`).

## Run Locally
Serve the folder with any static HTTP server (needed for ES modules):

```bash
python -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173).

## Deploy on GitHub Pages
1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** → `main` → `/ (root)` and click **Save**.
