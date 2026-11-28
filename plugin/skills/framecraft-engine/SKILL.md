---
name: framecraft-engine
description: Universal multi-agent code-driven motion graphics, 2D/3D animation, GLSL shader VFX, Remotion, Three.js, GSAP, and short-film studio with 302 visual styles across 24 categories and 8 engines.
---
# FRAMECRAFT Engine v2.0.0

Direct, engineer, and render studio-grade motion graphics, 2D/3D animations, GLSL shaders, VFX, and short films entirely in deterministic code — compatible with 14+ AI coding agents and any MCP client.

1. Run `npm run build:all` (if `styles/catalog.json` is not yet hydrated) and `node bin/framecraft.mjs doctor`.
2. Browse 302 styles via `node bin/framecraft.mjs list` or `search`, or blend two styles via `node bin/framecraft.mjs blend <styleA> <styleB>`.
3. Scaffold outside `styles/` via `node bin/framecraft.mjs init <name> --style <slug> --ratio <ratio>`, write `TREATMENT.md` first, render deterministically, synthesize WAV foley via `node bin/framecraft.mjs sfx`, and validate via `node bin/framecraft.mjs verify <project>`.
