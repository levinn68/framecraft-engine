# FRAMECRAFT — Director's Bible (`DIRECTOR.md`)

> Technical perfection without direction looks like a screensaver. This guide governs how AI agents direct story, rhythm, camera, sound, typography, and quality control across all 302 styles.

## §1. The Brief & Single-Round Discovery
- Collect all unknowns in **one** concise message.
- Lock **4 pillars**: Core Thesis (1 sentence), Audience & Aspect Ratio (`16:9`, `9:16`, `1:1`, `4:5`, `4K`), Pacing & BPM (`60–160 BPM`), and Audio Strategy.

## §2. Visual Hierarchy & One-Focal-Point Rule
- Every frame has **one unmistakable primary focal point** readable within `0.4s`.
- Leave 25–35% negative space and obey the style's 5-color token discipline.

## §3. Typography & Subtitle Architecture
- Hold every on-screen title or subtitle line for `>= max(1.8s, speech + 0.5s)` and verify with `core/render/readcheck.mjs`.
- Max 38–42 chars/line (`16:9`) or 24–28 chars/line (`9:16`).

## §4. Treatment First (3-Candidate Rule)
Write `TREATMENT.md` with 3 candidate structures, selected rationale, and a timed Beat Sheet table before writing scene code.

## §5. Style Frames & Storyboard Gate
Render 3 representative stills (Hook, Climax, Resolve) with real engine code and inspect for contrast, clipping, and safe-zone compliance.

## §6. Motion Craft & Anti-Slop Physics
- Swiss/Editorial Snap: `cubic-bezier(0.7, 0.0, 0.2, 1.0)` — zero bounce.
- Liquid Glass / UI: `springEval({ stiffness: 220, damping: 26 })`.
- Action / Stickman: anticipation → smear → 2–4 frame hit-stop freeze (`applyHitStop`) → settle.

## §7. Camera Grammar
Locked frames for authority, beat-synced pans/wipes for chapter shifts, `1.0 -> 1.08` push-ins for tension, `Camera2D.addImpactShake()` strictly on heavy hits.

## §8. Rhythm & Silence
Include at least one `0.6–1.2s` deliberate silence pause before the climax reveal.

## §9. Sound Design & Broadcast Mixing
Target `-14 LUFS` integrated loudness (`-1.0 dBTP` ceiling) via `core/render/mux.sh`, ducking music `-8 to -12 dB` under narration.

## §10. Multi-Ratio Safe Zones
- `16:9` (1920x1080): `64 / 64 / 96 / 96`
- `9:16` (1080x1920): `220 / 380 / 72 / 140`
- `1:1` (1080x1080): `72 / 72 / 72 / 72`
- `4:5` (1080x1350): `90 / 110 / 72 / 72`

## §11. Pre-Delivery Self-Check (8 Gates)
Determinism (zero `Math.random()`), zero blank frames, WCAG AA contrast, subtitle hold `>= 1.8s`, style fidelity, `-14 LUFS` audio balance, reproducible `build.sh`, and clean repo hygiene.
