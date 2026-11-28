#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scaffoldProject } from '../core/scaffold/init-project.mjs';
import { verifyProject } from '../core/qa/verify-build.mjs';
import { installForAgent, SUPPORTED_AGENTS } from '../tools/install-agent.mjs';
import { blendStyles } from '../core/styles/blender.mjs';
import { writeSfxFile, SFX_PRESETS } from '../core/audio/sfx-synth.mjs';
import { checkTextTimings } from '../core/render/readcheck.mjs';
import { compileSrt } from '../core/render/srt.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ENGINE_ROOT, 'styles', 'catalog.json');
function loadCatalog() { return JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8')); }
function checkBin(cmd) { try { return { installed: true, version: execSync(`${cmd} --version`, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().split('\n')[0].trim() }; } catch { return { installed: false, version: null }; } }

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'doctor') {
  const c = loadCatalog();
  console.log(JSON.stringify({ engine: 'framecraft-engine', version: '2.0.0', styles: c.styles.length, categories: c.categories.length, engines: c.engines, supportedAgents: SUPPORTED_AGENTS, runtimes: { node: { installed: true, version: process.version }, ffmpeg: checkBin('ffmpeg'), python3: checkBin('python3'), git: checkBin('git') } }, null, 2));
} else if (cmd === 'list') {
  const c = loadCatalog();
  console.log(`FRAMECRAFT v2.0.0 — ${c.styles.length} styles · ${c.categories.length} categories · ${c.engines.length} engines\n`);
  for (const cat of c.categories) {
    const items = c.styles.filter((s) => s.category_id === cat.id);
    console.log(`[${cat.id}] ${cat.name_en} (${items.length}): ${items.map((s) => `${s.slug}[${s.engine}]`).join(', ')}`);
  }
} else if (cmd === 'search') {
  const c = loadCatalog();
  const ei = rest.indexOf('--engine'), ci = rest.indexOf('--category');
  const ef = ei !== -1 ? rest[ei + 1] : null, cf = ci !== -1 ? rest[ci + 1].padStart(2, '0') : null;
  const q = rest.filter((a, i) => !a.startsWith('--') && i !== ei + 1 && i !== ci + 1).join(' ').toLowerCase();
  let res = c.styles;
  if (ef) res = res.filter((s) => s.engine === ef);
  if (cf) res = res.filter((s) => s.category_id === cf);
  if (q) res = res.filter((s) => `${s.slug} ${s.name_en} ${s.name_id} ${s.summary}`.toLowerCase().includes(q));
  console.log(`Found ${res.length} style(s):`);
  for (const s of res.slice(0, 40)) console.log(`- ${s.slug} | ${s.name_en} (${s.name_id}) | ${s.engine} | ${s.fps}fps`);
} else if (cmd === 'info') {
  const c = loadCatalog(), s = c.styles.find((x) => x.slug === rest[0]);
  if (!s) { console.error(`Style "${rest[0]}" not found.`); process.exit(1); }
  console.log(JSON.stringify(s, null, 2));
} else if (cmd === 'init') {
  const gf = (f, d) => { const i = rest.indexOf(f); return i !== -1 ? rest[i + 1] : d; };
  const r = scaffoldProject({ name: rest[0], styleSlug: gf('--style', 'swiss-kinetic-grid'), ratio: gf('--ratio', '16:9'), fps: gf('--fps', undefined), duration: Number(gf('--duration', 30)), targetBaseDir: gf('--dir', path.join(ENGINE_ROOT, 'projects')) });
  console.log(`Scaffolded -> ${r.projectDir}`);
} else if (cmd === 'blend') {
  const gf = (f, d) => { const i = rest.indexOf(f); return i !== -1 ? rest[i + 1] : d; };
  const r = blendStyles(rest[0], rest[1], { name: gf('--name', undefined), ratio: Number(gf('--ratio', 0.5)), outDir: gf('--out', undefined) });
  console.log(`Blended "${r.style.slug}" -> ${r.dir}`);
} else if (cmd === 'sfx') {
  const r = writeSfxFile(rest[0], rest[1]);
  console.log(`Synthesized ${r.preset} (${r.bytes} bytes) -> ${r.outPath}`);
} else if (cmd === 'verify') {
  const r = verifyProject(rest[0]);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
} else if (cmd === 'readcheck') {
  const r = checkTextTimings(JSON.parse(fs.readFileSync(rest[0], 'utf8')));
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
} else if (cmd === 'srt') {
  const { srt } = compileSrt(JSON.parse(fs.readFileSync(rest[0], 'utf8')));
  fs.writeFileSync(rest[1], srt);
  console.log(`Wrote ${rest[1]}`);
} else if (cmd === 'install') {
  const all = rest.includes('--all'), ai = rest.indexOf('--agent'), ti = rest.indexOf('--target');
  const files = installForAgent(all ? 'all' : rest[ai + 1], { workspaceDir: ti !== -1 ? path.resolve(rest[ti + 1]) : process.cwd() });
  console.log(`Installed ${files.length} adapter(s).`);
} else if (cmd === 'mcp') {
  spawn(process.execPath, [path.join(ENGINE_ROOT, 'core', 'mcp', 'server.mjs')], { stdio: 'inherit' }).on('exit', (c) => process.exit(c ?? 0));
} else {
  console.log(`FRAMECRAFT CLI v2.0.0 — Commands: doctor | list | search | info | init | blend | sfx | verify | readcheck | srt | install | mcp`);
}
