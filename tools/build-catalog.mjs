#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
export function buildCatalogReadme() {
  const catalog = JSON.parse(fs.readFileSync(path.join(ENGINE_ROOT, 'styles', 'catalog.json'), 'utf8'));
  const lines = [`# FRAMECRAFT Style Index (${catalog.styles.length} Styles · ${catalog.categories.length} Categories)`, '', `Engines: ${catalog.engines.map((e) => `\`${e}\``).join(', ')}.`, ''];
  for (const cat of catalog.categories) {
    const items = catalog.styles.filter((s) => s.category_id === cat.id);
    lines.push(`## ${cat.id} · ${cat.name_en} / ${cat.name_id} (${items.length})`, '', `> ${cat.summary}`, '', '| Style (EN) | Gaya (ID) | Slug | Engine | FPS | Spec |', '|---|---|---|---|---|---|');
    for (const s of items) lines.push(`| ${s.name_en} | ${s.name_id} | \`${s.slug}\` | \`${s.engine}\` | ${s.fps} | [STYLE.md](${s.slug}/STYLE.md) |`);
    lines.push('');
  }
  const outPath = path.join(ENGINE_ROOT, 'styles', 'README.md');
  fs.writeFileSync(outPath, lines.join('\n'));
  return { outPath, styleCount: catalog.styles.length, categoryCount: catalog.categories.length };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = buildCatalogReadme();
  console.log(`Generated ${res.outPath} (${res.styleCount} styles).`);
}
