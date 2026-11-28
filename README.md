# FRAMECRAFT Engine v2.0.0 (`framecraft-engine`)

**The Universal Multi-Agent Code-Driven Film, Motion Graphics, 2D/3D, Shader & VFX Studio.**

**302 curated visual & motion styles** across **24 categories**, **8 rendering engines**, and **14+ AI coding agents** — complete with a **built-in Universal MCP Server**, **Style Blender / Remix Engine**, **Zero-Dependency Procedural WAV SFX Synthesizer**, **Broadcast -14 LUFS Mastering**, and an **Interactive GitHub Pages Workbench Gallery**.

**100% MIT Licensed** — free for personal, open-source, agency, and commercial production with zero watermarks.

---

## Why FRAMECRAFT v2.0.0?

Inspired by the code-driven filmmaking movement pioneered by [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (99 styles in 15 stations, focused on Claude Code), **FRAMECRAFT v2.0.0** expands the paradigm into a **truly universal, multi-agent, multi-engine studio** scaled 3x+ in breadth and tooling:

| Dimension | Lemo-Opuscar | FRAMECRAFT Engine v2.0.0 |
|---|---|---|
| **Visual Style Library** | 99 styles · 15 stations | **302 styles · 24 stations** (100% have dedicated `styles/<slug>/STYLE.md` + `style.json`) |
| **AI Agent Support** | Claude Code primary | **14+ AI Agents** (`claude`, `gemini`, `codex`, `cursor`, `windsurf`, `copilot`, `cline`, `roocode`, `opencode`, `aider`, `continue`, `trae`, `kiro`, `drive-mcp`) |
| **Built-in MCP Server** | None | **Native JSON-RPC 2.0 MCP Server** (`node core/mcp/server.mjs`, 7 tools, zero dependencies) |
| **Rendering Engines** | Canvas 2D, WebGL/Three.js | **8 Engines**: `canvas2d`, `remotion`, `threejs`, `glsl`, `gsap`, `ffmpeg`, `svg-lottie`, `p5-generative` |
| **Style Remix / Blending** | Manual fork | **Automated Style Blender** (`framecraft blend <styleA> <styleB>`) |
| **Procedural Audio SFX** | Python `sfx.py` | **Zero-Dep Node.js WAV Foley Synth** (`framecraft sfx <preset> <out.wav>`) + Two-Pass `-14 LUFS` `mux.sh` |
| **Aspect Ratios** | 16:9 default | **Native Multi-Ratio Safe Zones**: `16:9`, `9:16` (Reels/Shorts/TikTok), `1:1`, `4:5`, `4K` |
| **Interactive Gallery** | GitHub Pages | **Zero-CDN Interactive Workbench** (`docs/index.html`) with live canvas previews & EN/ID prompt copy |
| **License** | Code MIT / Docs CC BY-NC 4.0 | **100% MIT** (code + specs + commercial client work) |

---

## Quick Start

### 1. Clone, Hydrate & Verify Environment

```bash
git clone https://github.com/levinn68/framecraft-engine.git
cd framecraft-engine
npm run build:all
node bin/framecraft.mjs doctor
npm test
```

### 2. Install for Any AI Coding Agent (One Command)

```bash
# Install for a single agent
node bin/framecraft.mjs install --agent claude
node bin/framecraft.mjs install --agent gemini
node bin/framecraft.mjs install --agent cursor
node bin/framecraft.mjs install --agent codex
node bin/framecraft.mjs install --agent windsurf
node bin/framecraft.mjs install --agent copilot
node bin/framecraft.mjs install --agent cline
node bin/framecraft.mjs install --agent roocode
node bin/framecraft.mjs install --agent opencode
node bin/framecraft.mjs install --agent drive-mcp

# Or deploy universal adapters for ALL 14 supported agents at once
node bin/framecraft.mjs install --all
```

### 3. Connect via Built-in Universal MCP Server

Add FrameCraft Engine to any MCP-compatible client (Claude Code, Cursor, Windsurf, Gemini CLI, Codex, DRIVE MCP):

```json
{
  "mcpServers": {
    "framecraft-engine": {
      "command": "node",
      "args": ["/path/to/framecraft-engine/core/mcp/server.mjs"]
    }
  }
}
```

### 4. Browse 302 Styles, Blend Custom Styles & Scaffold a Film

```bash
# List all 302 styles across 24 categories
node bin/framecraft.mjs list

# Search by keyword, engine, or category
node bin/framecraft.mjs search "liquid glass"
node bin/framecraft.mjs search --engine remotion
node bin/framecraft.mjs search --category 19

# Inspect full 12-section STYLE.md specification
node bin/framecraft.mjs info liquid-glass-keynote

# Blend ANY two styles into a brand-new hybrid custom style
node bin/framecraft.mjs blend swiss-kinetic-grid glsl-chromatic-nebula --name swiss-nebula --ratio 0.45

# Generate deterministic 44.1kHz WAV foley cues
node bin/framecraft.mjs sfx whoosh audio/whoosh.wav

# Scaffold a production project (always outside styles/)
node bin/framecraft.mjs init my-launch-film --style linear-precision-launch --ratio 16:9 --fps 60

# Run automated QA verification (determinism, safe zones, subtitle >= 1.8s)
node bin/framecraft.mjs verify projects/my-launch-film
```

---

## The 24 Style Stations (302 Styles)

| # | Station (EN / ID) | Styles | Primary Engines |
|---|---|---|---|
| 01 | **Edit & Documentary** / Editorial & Dokumenter | 14 | `ffmpeg`, `canvas2d`, `remotion`, `gsap` |
| 02 | **Painting & Illustration** / Lukisan & Ilustrasi | 12 | `canvas2d`, `glsl` |
| 03 | **Sketch & Board** / Sketsa & Papan Tulis | 12 | `canvas2d`, `svg-lottie`, `gsap` |
| 04 | **Traditional Crafts** / Kerajinan Tradisional | 12 | `canvas2d`, `threejs`, `glsl`, `svg-lottie` |
| 05 | **Print & Printmaking** / Cetak & Grafis | 12 | `canvas2d`, `glsl` |
| 06 | **Graphic & Type** / Grafis & Tipografi | 14 | `canvas2d`, `gsap`, `remotion`, `svg-lottie` |
| 07 | **Line Diagrams & CAD** / Diagram Garis & CAD | 12 | `canvas2d`, `svg-lottie`, `gsap` |
| 08 | **Cartoons & Anime** / Kartun & Anime | 12 | `canvas2d`, `svg-lottie`, `remotion`, `gsap` |
| 09 | **Games & Pixel Worlds** / Gim & Dunia Piksel | 12 | `canvas2d`, `threejs`, `remotion`, `glsl` |
| 10 | **Film, Tape & Analog** / Film, Pita & Analog | 12 | `glsl`, `canvas2d`, `ffmpeg`, `gsap` |
| 11 | **Screens & Interfaces** / Layar & Antarmuka | 14 | `remotion`, `gsap`, `canvas2d` |
| 12 | **Light, Neon & Signal** / Cahaya, Neon & Sinyal | 12 | `glsl`, `threejs`, `p5-generative`, `canvas2d` |
| 13 | **3D, PBR & Miniature** / 3D, PBR & Miniatur | 14 | `threejs` |
| 14 | **Instruments & Evidence** / Instrumen & Bukti | 12 | `canvas2d`, `threejs` |
| 15 | **Data, Maps & Simulation** / Data, Peta & Simulasi | 12 | `canvas2d`, `svg-lottie`, `p5-generative`, `threejs` |
| 16 | **Shaders, VFX & Procedural** / Shader & VFX | 14 | `glsl`, `threejs` |
| 17 | **Kinetic Brand & SaaS Launch** / Brand & Peluncuran SaaS | 14 | `remotion`, `threejs`, `glsl`, `gsap`, `canvas2d` |
| 18 | **Stickman, Martial Arts & Rig Action** / Aksi Stickman & Rig | 14 | `canvas2d`, `remotion`, `svg-lottie` |
| 19 | **AI, Neural & Quantum Science** / AI, Neural & Sains Kuantum | 12 | `canvas2d`, `threejs`, `glsl`, `remotion`, `p5-generative` |
| 20 | **Music Video, Audio-Reactive & Stage** / Video Musik & Panggung | 12 | `canvas2d`, `remotion`, `glsl`, `svg-lottie` |
| 21 | **Luxury, Fashion & Editorial Commercial** / Mewah & Fesyen | 12 | `threejs`, `gsap`, `remotion`, `glsl`, `canvas2d` |
| 22 | **Vertical Viral, Reels & Short-Form** / Vertikal Viral & Reels | 12 | `remotion`, `gsap`, `svg-lottie` |
| 23 | **Architecture, Spatial XR & Liquid Glass** / Arsitektur & XR | 12 | `threejs`, `gsap`, `remotion` |
| 24 | **Culinary, Nature, Travel & Lifestyle** / Kuliner, Alam & Wisata | 12 | `canvas2d`, `gsap`, `svg-lottie`, `remotion` |

Browse the full indexed catalog in [`styles/README.md`](styles/README.md) or open the interactive **Workbench Gallery** at [levinn68.github.io/framecraft-engine](https://levinn68.github.io/framecraft-engine/) (`docs/index.html`).
