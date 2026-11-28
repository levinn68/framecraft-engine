#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '../..');
const CATALOG_PATH = path.join(ENGINE_ROOT, 'styles', 'catalog.json');
function hexToRgb(hex) { const c = hex.replace('#', ''); const n = parseInt(c.length === 3 ? c.split('').map((x) => x + x).join('') : c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function mixHex(a, b, r = 0.5) { const [r1, g1, b1] = hexToRgb(a), [r2, g2, b2] = hexToRgb(b); return rgbToHex(r1 + (r2 - r1) * r, g1 + (g2 - g1) * r, b1 + (b2 - b1) * r); }

export function blendStyles(slugA, slugB, { name, ratio = 0.5, outDir = path.join(os.homedir(), '.framecraft', 'my-styles') } = {}) {
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const styleA = catalog.styles.find((s) => s.slug === slugA);
  const styleB = catalog.styles.find((s) => s.slug === slugB);
  if (!styleA) throw new Error(`Unknown base style A: "${slugA}"`);
  if (!styleB) throw new Error(`Unknown base style B: "${slugB}"`);
  const blendSlug = (name || `${styleA.slug.split('-')[0]}-${styleB.slug.split('-')[0]}-blend`).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  const palette = { background: mixHex(styleA.palette.background, styleB.palette.background, ratio), surface: mixHex(styleA.palette.surface, styleB.palette.surface, ratio), ink: ratio < 0.5 ? styleA.palette.ink : styleB.palette.ink, muted: mixHex(styleA.palette.muted, styleB.palette.muted, ratio), accent: ratio <= 0.5 ? styleA.palette.accent : styleB.palette.accent, secondary_accent: ratio <= 0.5 ? styleB.palette.accent : styleA.palette.accent };
  const blended = { slug: blendSlug, name_en: `${styleA.name_en} × ${styleB.name_en}`, name_id: `${styleA.name_id} × ${styleB.name_id}`, custom: true, parents: [styleA.slug, styleB.slug], blend_ratio: ratio, engine: styleA.engine, secondary_engine: styleB.engine, fps: Math.max(styleA.fps, styleB.fps), bpm: Math.round((styleA.bpm + styleB.bpm) / 2), aspect_ratios: [...new Set([...styleA.aspect_ratios, ...styleB.aspect_ratios])], palette, typography: styleA.typography || styleB.typography, sound_profile: `Hybrid of ${styleA.name_en} & ${styleB.name_en}`, native_moves: [...new Set([...(styleA.native_moves || []), ...(styleB.native_moves || [])])].slice(0, 5), tags: [...new Set(['custom-blend', styleA.engine, styleB.engine])], summary: `Hybrid custom style combining ${styleA.name_en} with ${styleB.name_en}.` };
  const targetDir = path.resolve(outDir, blendSlug);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'style.json'), JSON.stringify(blended, null, 2) + '\n');
  fs.writeFileSync(path.join(targetDir, 'STYLE.md'), `# ${blended.name_en}\n\n> ${blended.summary}\n\n- Parents: \`${styleA.slug}\` + \`${styleB.slug}\`\n- Engine: \`${blended.engine}\` / \`${blended.secondary_engine}\`\n- Palette: \`${palette.background}\`, \`${palette.surface}\`, \`${palette.ink}\`, \`${palette.accent}\`\n`);
  return { dir: targetDir, style: blended };
}
