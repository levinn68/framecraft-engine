# FRAMECRAFT v2.1.0 — Live Demo Cinema & Showreel Studio (`demos/`)

Every demo in FRAMECRAFT is rendered **100% deterministically in code** — zero video AI models, zero stock footage, zero watermarks.

## Included Live 60fps Showreel (`demos/cinema.html`)
Open `demos/cinema.html` in any browser (or via GitHub Pages) to watch **6 flagship styles back-to-back at 60fps** with a built-in **Web Audio API 120 BPM procedural synthesizer** and **1-Click 60fps WebM Video Export**:

| # | Scene (`s`) | Style | Engine | Highlights |
|---|---|---|---|---|
| 01 | `0.0–3.0s` | **Swiss Kinetic Grid** | `canvas2d` | 12-column grid, beat-locked `#E30613` signal blocks, zero bounce |
| 02 | `3.0–6.0s` | **Liquid Glass Keynote** | `remotion` | Frosted translucent bento cards, critically damped springs, live KPI counters |
| 03 | `6.0–9.0s` | **Stickman Impact Dojo** | `remotion` | 2-bone IK martial arts clash, crimson slash arc, 3-frame hit-stop + camera shake |
| 04 | `9.0–12.0s` | **GLSL Chromatic Nebula** | `glsl` | Domain-warped chromatic plasma nebula & beat-reactive luminous core |
| 05 | `12.0–15.0s` | **Quantum Bloch Sphere 3D** | `threejs` | 3D qubit state vector projection with live `P(|0>)` / `P(|1>)` telemetry |
| 06 | `15.0–18.0s` | **Nusantara Batik Motion** | `canvas2d` | Procedural Indonesian Kawung mandala unfolding in sogan gold `#D4A017` |

## Render Offline MP4 (-14 LUFS Mastered)
```bash
npm run demo:render
# Outputs: output/framecraft-v2.1-showreel.mp4 (H.264 + AAC 192k, -14 LUFS)
```
