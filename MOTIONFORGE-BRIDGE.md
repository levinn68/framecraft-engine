# MOTIONFORGE ↔ FRAMECRAFT Interop Bridge (`MOTIONFORGE-BRIDGE.md`)

**MOTIONFORGE** (`motionforge-prompts`) handles creative research, visual direction, and structured prompt engineering.
**FRAMECRAFT** (`framecraft-engine`) executes that creative direction into deterministic, frame-accurate motion graphics code across 302 styles and 8 engines.

Ingest any `brief.motionforge.json` by validating `style.framecraftSlug`, running `node bin/framecraft.mjs init <projectSlug> --style <framecraftSlug> --ratio <aspectRatio> --fps <fps>`, copying palette/format tokens into `brand.tokens.json`, and mapping `beats[]` into `TREATMENT.md`.
