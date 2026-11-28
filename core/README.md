# FRAMECRAFT Core Runtime & Tooling (`core/README.md`)

## Runtime Modules (`core/runtime/`)
- `framecraft-lib.js`: Seeded PRNG (`mulberry32`), easing functions (`ease.swissSnap`, `ease.expoOut`, etc.), closed-form spring solver (`springEval`), musical beat quantizer (`beatToSec`), and shot progress (`segmentProgress`).
- `camera-2d.js`: `Camera2D` matrix controller with pan, zoom, Dutch rotation, and decaying impact shake.
- `shader-fx.js`: WebGL2 `ShaderQuad` runner with standardized uniforms (`u_time`, `u_resolution`, `u_progress`, `u_beat`, `u_seed`).
- `audio-sync.js`: `CueTimeline` for emitting synchronized sound events (`events.json`) and generating validated `.srt` subtitles (`hold >= 1.8s`).
- `stickman-rig.js`: 2-bone IK skeletal solver, hit-stop freeze timing, and stickman rig renderer.
- `kinetic-type.js`: Deterministic clip-reveal and word-stagger typography helpers.
- `data-viz.js`: Bar-chart race rank interpolation and equirectangular geo projection.

## Renderers, Audio, Blender & MCP
- `core/render/still.mjs`, `video.mjs`, `readcheck.mjs`, `srt.mjs`, `mux.sh` (-14 LUFS two-pass mastering)
- `core/audio/sfx-synth.mjs`: Zero-dependency deterministic 44.1kHz WAV foley synthesizer
- `core/styles/blender.mjs`: Style Blender / Remix Engine
- `core/mcp/server.mjs`: Built-in Universal JSON-RPC 2.0 MCP Server
- `core/scaffold/init-project.mjs` & `core/qa/verify-build.mjs`
