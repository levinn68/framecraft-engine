# Changelog

## [2.0.0] - 2026-11-28
### Added
- **302 Visual & Motion Styles across 24 Categories** (3x+ expansion over Lemo-Opuscar's 99 styles), with 100% disk coverage (`302/302` individual `styles/<slug>/STYLE.md` + `style.json` packages via `npm run build:all`).
- **6 Brand-New Style Stations**: AI/Neural/Quantum Science (`19`), Music Video & Audio-Reactive (`20`), Luxury/Fashion Commercial (`21`), Vertical Viral Reels (`22`), Architecture/Spatial XR/Liquid Glass (`23`), Culinary/Nature/Travel (`24`).
- **2 New Rendering Engines** (8 total): `svg-lottie` and `p5-generative`, alongside `canvas2d`, `remotion`, `threejs`, `glsl`, `gsap`, and `ffmpeg`.
- **Built-in Universal MCP Server (`core/mcp/server.mjs`)**: Zero-dependency JSON-RPC 2.0 stdio server exposing 7 native tools for any MCP-compatible AI agent.
- **Style Blender / Remix Engine (`core/styles/blender.mjs`)**: Mixes palettes, motion curves, sound profiles, and engines of any two styles into a custom hybrid style.
- **Zero-Dependency Procedural WAV Foley Synthesizer (`core/audio/sfx-synth.mjs`)**: Generates deterministic 44.1kHz 16-bit PCM WAV cues (`click`, `snap`, `whoosh`, `thump`, `ding`, `riser`, `glitch`, `laser`, `paper`, `hit`).
- **Production QA & Mastering Parity**: `core/render/readcheck.mjs`, `core/render/srt.mjs`, and `core/render/mux.sh` (two-pass `-14 LUFS` / `-1.0 dBTP` mastering).
- **14 Universal AI Agent Adapters** + **Interactive GitHub Pages Workbench (`docs/index.html`)**.
