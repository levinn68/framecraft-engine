#!/usr/bin/env node
/**
 * FRAMECRAFT Universal MCP Server (`core/mcp/server.mjs`)
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { scaffoldProject } from '../scaffold/init-project.mjs';
import { verifyProject } from '../qa/verify-build.mjs';
import { blendStyles } from '../styles/blender.mjs';
import { writeSfxFile, SFX_PRESETS } from '../audio/sfx-synth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '../..');
const CATALOG_PATH = path.join(ENGINE_ROOT, 'styles', 'catalog.json');
function loadCatalog() { return JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8')); }

export const MCP_TOOLS = [
  { name: 'framecraft_list_categories', description: 'List all 24 FRAMECRAFT categories.', inputSchema: { type: 'object', properties: {} } },
  { name: 'framecraft_search_styles', description: 'Search the 302-style library by keyword, category_id, or engine.', inputSchema: { type: 'object', properties: { query: { type: 'string' }, category_id: { type: 'string' }, engine: { type: 'string' }, limit: { type: 'number' } } } },
  { name: 'framecraft_get_style', description: 'Get JSON metadata and 12-section STYLE.md for a slug.', inputSchema: { type: 'object', properties: { slug: { type: 'string' } }, required: ['slug'] } },
  { name: 'framecraft_blend_styles', description: 'Blend two styles into a custom hybrid STYLE.md + style.json.', inputSchema: { type: 'object', properties: { style_a: { type: 'string' }, style_b: { type: 'string' }, name: { type: 'string' }, ratio: { type: 'number' }, out_dir: { type: 'string' } }, required: ['style_a', 'style_b'] } },
  { name: 'framecraft_scaffold_project', description: 'Scaffold a deterministic film project folder.', inputSchema: { type: 'object', properties: { name: { type: 'string' }, style: { type: 'string' }, ratio: { type: 'string' }, fps: { type: 'number' }, duration: { type: 'number' }, target_dir: { type: 'string' } }, required: ['name'] } },
  { name: 'framecraft_verify_project', description: 'Run automated QA verification on a project directory.', inputSchema: { type: 'object', properties: { project_dir: { type: 'string' } }, required: ['project_dir'] } },
  { name: 'framecraft_generate_sfx', description: `Synthesize a deterministic WAV foley cue (${SFX_PRESETS.join(', ')}).`, inputSchema: { type: 'object', properties: { preset: { type: 'string', enum: SFX_PRESETS }, out_path: { type: 'string' }, seed: { type: 'number' } }, required: ['preset', 'out_path'] } }
];

export function handleMcpRequest(req) {
  const { id, method, params = {} } = req;
  if (method === 'initialize') return { jsonrpc: '2.0', id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'framecraft-engine', version: '2.0.0' } } };
  if (method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  if (method === 'tools/call') {
    const { name, arguments: args = {} } = params;
    try {
      let data;
      const catalog = loadCatalog();
      if (name === 'framecraft_list_categories') {
        data = { version: catalog.version, totalStyles: catalog.styles.length, engines: catalog.engines, categories: catalog.categories.map((c) => ({ ...c, count: catalog.styles.filter((s) => s.category_id === c.id).length })) };
      } else if (name === 'framecraft_search_styles') {
        const q = (args.query || '').toLowerCase();
        let items = catalog.styles;
        if (args.category_id) items = items.filter((s) => s.category_id === String(args.category_id).padStart(2, '0'));
        if (args.engine) items = items.filter((s) => s.engine === args.engine);
        if (q) items = items.filter((s) => `${s.slug} ${s.name_en} ${s.name_id} ${s.summary} ${(s.tags || []).join(' ')}`.toLowerCase().includes(q));
        data = { totalMatches: items.length, styles: items.slice(0, Number(args.limit || 20)) };
      } else if (name === 'framecraft_get_style') {
        const style = catalog.styles.find((s) => s.slug === args.slug);
        if (!style) throw new Error(`Style "${args.slug}" not found.`);
        const mdPath = path.join(ENGINE_ROOT, 'styles', style.slug, 'STYLE.md');
        data = { style, spec: fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8') : null };
      } else if (name === 'framecraft_blend_styles') {
        data = blendStyles(args.style_a, args.style_b, { name: args.name, ratio: args.ratio ?? 0.5, outDir: args.out_dir });
      } else if (name === 'framecraft_scaffold_project') {
        data = scaffoldProject({ name: args.name, styleSlug: args.style || 'swiss-kinetic-grid', ratio: args.ratio || '16:9', fps: args.fps, duration: args.duration || 30, targetBaseDir: args.target_dir });
      } else if (name === 'framecraft_verify_project') {
        data = verifyProject(args.project_dir);
      } else if (name === 'framecraft_generate_sfx') {
        data = writeSfxFile(args.preset, args.out_path, { seed: args.seed ?? 42 });
      } else throw new Error(`Unknown tool: ${name}`);
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] } };
    } catch (err) {
      return { jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: `Error: ${err.message}` }] } };
    }
  }
  if (method === 'notifications/initialized') return null;
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on('line', (line) => {
    if (!line.trim()) return;
    try { const res = handleMcpRequest(JSON.parse(line)); if (res) process.stdout.write(JSON.stringify(res) + '\n'); }
    catch (err) { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }) + '\n'); }
  });
}
