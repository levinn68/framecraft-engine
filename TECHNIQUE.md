# FRAMECRAFT — 8-Engine Technical Pipeline (`TECHNIQUE.md`)

> One universal deterministic contract across 8 rendering engines: `canvas2d`, `remotion`, `threejs`, `glsl`, `gsap`, `ffmpeg`, `svg-lottie`, and `p5-generative`.

## §1. The Universal Deterministic Frame Contract
Expose `window.FRAMECRAFT = { VERSION: "2.0.0", DUR, FPS, WIDTH, HEIGHT, READY, EV, TEXTS, render(t) }`. `render(t)` must compute all state purely from `t` with zero `Math.random()`, `Date.now()`, or delta-time drift.

## §2. Engine Matrix
- `canvas2d`: HTML5 Canvas 2D + `framecraft-lib.js`, `camera-2d.js`, `kinetic-type.js`, `stickman-rig.js`, `data-viz.js`
- `remotion`: React + TypeScript + Remotion (`useCurrentFrame`, `spring`, `interpolate`)
- `threejs`: Three.js WebGL2 PBR + ACESFilmicToneMapping (`preserveDrawingBuffer: true`)
- `glsl`: WebGL2 ES 3.00 Fragment Shaders (`u_time`, `u_resolution`, `u_beat`, `u_seed`)
- `gsap`: Paused master `gsap.timeline({ paused: true })` scrubbed via `tl.time(t, false)`
- `ffmpeg`: Filtergraphs, archival montage, and two-pass `-14 LUFS` `core/render/mux.sh`
- `svg-lottie`: Pure vector SVG / SMIL procedural motion
- `p5-generative`: Deterministic flow-fields, boids, and cellular automata

## §3. Runtime & Audio Tools
- `core/runtime/`: `framecraft-lib.js`, `camera-2d.js`, `shader-fx.js`, `audio-sync.js`, `stickman-rig.js`, `kinetic-type.js`, `data-viz.js`
- `core/audio/sfx-synth.mjs`: Zero-dependency deterministic 44.1kHz WAV foley synthesizer
- `core/render/`: `still.mjs`, `video.mjs`, `readcheck.mjs`, `srt.mjs`, `mux.sh`
- `core/mcp/server.mjs`: Built-in Universal JSON-RPC 2.0 MCP Server
