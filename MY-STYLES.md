# FRAMECRAFT — Custom Style, Blender & Brand Token Studio (`MY-STYLES.md`)

Users can fork, blend, or invent custom styles in `~/.framecraft/my-styles/` without ever modifying `styles/`.

## Instant Style Blending (v2.0.0)
```bash
node bin/framecraft.mjs blend swiss-kinetic-grid glsl-chromatic-nebula --name swiss-nebula --ratio 0.45
```
Generates a complete hybrid `style.json` + `STYLE.md` combining color tokens, motion curves, sound palettes, and rendering engines.

## Storage Layout
```text
~/.framecraft/my-styles/<custom-slug>/
├── style.json
├── STYLE.md
├── brand.tokens.json
└── demo/
```
