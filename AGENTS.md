# FRAMECRAFT (`framecraft-engine`) v2.0.0 — Universal Agent Operating Contract

This repository is a **universal, multi-agent, code-driven motion graphics and short-film studio** containing **302 styles across 24 categories and 8 rendering engines**.

Any AI coding agent (Claude Code, Gemini CLI / Antigravity, OpenAI Codex CLI, Cursor, Windsurf, GitHub Copilot, Cline, Roo Code, OpenCode, Aider, Continue, Trae, Kiro, or DRIVE MCP-connected agents) follows this exact operating contract.

## Quick Routing Table

| User Request | Primary Reference |
|---|---|
| Produce a film, motion graphic, shader VFX, or animated explainer | **Workflow** below + `styles/README.md` + `DIRECTOR.md` |
| Browse or choose among the 302 styles | Run `node bin/framecraft.mjs list` or open `docs/index.html` |
| Directing: story, treatment, pacing, camera grammar, audio mix, QA | [`DIRECTOR.md`](DIRECTOR.md) |
| Engineering: 8-engine pipeline, `window.FRAMECRAFT.render(t)`, Remotion, Three.js, GLSL, GSAP, SVG-Lottie, p5, FFmpeg | [`TECHNIQUE.md`](TECHNIQUE.md) |
| Fork, blend (`framecraft blend`), or build a custom style | [`MY-STYLES.md`](MY-STYLES.md) |
| Import a creative brief / storyboard from `motionforge-prompts` | [`MOTIONFORGE-BRIDGE.md`](MOTIONFORGE-BRIDGE.md) |
| CLI, MCP Server & runtime API reference | [`core/README.md`](core/README.md) |

**Ownership Guarantee:** Every film, motion graphic, or commercial asset generated outside `styles/` belongs 100% to the user — zero watermarks, zero forced credits.

## Universal Multi-Agent Rules (No Vendor Lock-In)
1. **Never assume vendor-specific UI tools.** Ask concise numbered questions in the user's language when needed.
2. **Always respond in the user's language** and default on-screen typography, voiceover, and subtitles to that language.
3. **Check custom styles first** (`~/.framecraft/my-styles/README.md`) before `styles/catalog.json`.
4. **Never mutate library files for a user's film.** Always scaffold projects via `node bin/framecraft.mjs init`.

## Core Production Workflow (6 Gates)
1. **Gate 1 — Brief & Environment Check:** Run `node bin/framecraft.mjs doctor` and gather missing topic anchors, ratio (`16:9`/`9:16`/`1:1`/`4:5`/`4k`), duration, and audio preferences in a single round.
2. **Gate 2 — Style Lock & Treatment First:** Read `styles/<slug>/STYLE.md` and write `TREATMENT.md` with 3 candidate structures (`DIRECTOR.md §4`) before writing scene code.
3. **Gate 3 — Style Frame Proof:** Render 1–3 stills (`node core/render/still.mjs`) and verify contrast, safe zones, and color discipline.
4. **Gate 4 — Multi-Engine Production:** Build deterministic code across any of the 8 engines (`canvas2d`, `remotion`, `threejs`, `glsl`, `gsap`, `ffmpeg`, `svg-lottie`, `p5-generative`). Generate WAV foley via `node bin/framecraft.mjs sfx`.
5. **Gate 5 — Automated QA Gate:** Run `node bin/framecraft.mjs verify <project-dir>` and `node bin/framecraft.mjs readcheck <texts.json>`.
6. **Gate 6 — Delivery:** Deliver `TREATMENT.md`, `brand.tokens.json`, `src/`, `audio/`, `build.sh`, and `-14 LUFS` mastered `output/final.mp4`.
