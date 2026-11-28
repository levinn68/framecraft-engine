import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mulberry32, ease, springEval, beatToSec } from '../core/runtime/framecraft-lib.js';
import { CueTimeline } from '../core/runtime/audio-sync.js';
import { solve2BoneIK, applyHitStop } from '../core/runtime/stickman-rig.js';
import { staggerWordProgress } from '../core/runtime/kinetic-type.js';
import { interpolateRanking, formatCompactNumber } from '../core/runtime/data-viz.js';
import { scaffoldProject } from '../core/scaffold/init-project.mjs';
import { verifyProject } from '../core/qa/verify-build.mjs';
import { installForAgent, SUPPORTED_AGENTS } from '../tools/install-agent.mjs';
import { blendStyles } from '../core/styles/blender.mjs';
import { synthesizeSfx, SFX_PRESETS } from '../core/audio/sfx-synth.mjs';
import { checkTextTimings, requiredReadSeconds } from '../core/render/readcheck.mjs';
import { compileSrt } from '../core/render/srt.mjs';
import { handleMcpRequest } from '../core/mcp/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');

test('Catalog contains 302 unique styles across 24 categories & 8 engines, all with STYLE.md + style.json', () => {
  const catalog = JSON.parse(fs.readFileSync(path.join(ENGINE_ROOT, 'styles', 'catalog.json'), 'utf8'));
  assert.equal(catalog.version, '2.0.0');
  assert.equal(catalog.categories.length, 24);
  assert.equal(catalog.styles.length, 302);
  assert.equal(catalog.engines.length, 8);
  assert.equal(new Set(catalog.styles.map((s) => s.slug)).size, 302);
  for (const s of catalog.styles) {
    assert.ok(fs.existsSync(path.join(ENGINE_ROOT, 'styles', s.slug, 'style.json')));
    assert.ok(fs.existsSync(path.join(ENGINE_ROOT, 'styles', s.slug, 'STYLE.md')));
  }
});

test('Deterministic runtime math, stickman IK, kinetic-type, and data-viz', () => {
  assert.equal(mulberry32(1337)(), mulberry32(1337)());
  assert.equal(beatToSec(4, 120), 2);
  assert.ok(ease.swissSnap(0.5) > 0 && ease.swissSnap(0.5) < 1);
  assert.ok(springEval(0.5) > 0.5);
  assert.ok(Math.abs(solve2BoneIK(0, 0, 60, 0, 40, 40, 1).endX - 60) < 0.01);
  assert.equal(applyHitStop(1.04, 1.0, 0.1), 1.0);
  assert.equal(staggerWordProgress(0.5, 0.5, 0), 0);
  assert.equal(formatCompactNumber(1500000), '1.5M');
  assert.equal(interpolateRanking([{ id: 'a', label: 'A', value: 10 }, { id: 'b', label: 'B', value: 20 }], [{ id: 'a', label: 'A', value: 50 }, { id: 'b', label: 'B', value: 20 }], 1)[0].id, 'a');
});

test('CueTimeline, readcheck, and SRT compiler enforce >= 1.8s hold', () => {
  const tl = new CueTimeline({ bpm: 120 });
  tl.subtitle(0, 2.5, 'Valid subtitle cue');
  assert.ok(tl.toSRT().includes('Valid subtitle cue'));
  assert.throws(() => tl.subtitle(3.0, 3.8, 'Too short'), /below minimum hold/);
  assert.ok(requiredReadSeconds('Hello world') >= 1.8);
  assert.equal(checkTextTimings([{ id: 'h1', text: 'Clear title', t0: 0, t1: 3.5 }, { id: 'h2', text: 'Too brief', t0: 4, t1: 4.5 }]).ok, false);
  assert.equal(compileSrt([{ t0: 0, t1: 2.2, text: 'FrameCraft v2' }]).warnings.length, 0);
});

test('Style Blender mixes two styles into custom hybrid STYLE.md + style.json', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-blend-'));
  try {
    const res = blendStyles('swiss-kinetic-grid', 'glsl-chromatic-nebula', { name: 'swiss-nebula-test', ratio: 0.4, outDir: tmp });
    assert.ok(fs.existsSync(path.join(res.dir, 'STYLE.md')));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('Procedural WAV SFX synthesizer generates valid RIFF/WAVE PCM buffers', () => {
  for (const preset of SFX_PRESETS) {
    const buf = synthesizeSfx(preset, { seed: 99 });
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
  }
});

test('Built-in Universal MCP Server responds to initialize, tools/list, and tools/call', () => {
  assert.equal(handleMcpRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' }).result.serverInfo.version, '2.0.0');
  assert.ok(handleMcpRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' }).result.tools.length >= 7);
  const res = handleMcpRequest({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'framecraft_search_styles', arguments: { query: 'quantum' } } });
  assert.ok(JSON.parse(res.result.content[0].text).totalMatches >= 1);
});

test('Scaffolder and QA verifier pass valid projects and catch Math.random()', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-test-'));
  try {
    const { projectDir } = scaffoldProject({ name: 'demo-quantum-film', styleSlug: 'quantum-bloch-sphere', ratio: '9:16', targetBaseDir: tmp });
    assert.equal(verifyProject(projectDir).ok, true);
    fs.writeFileSync(path.join(projectDir, 'src', 'bad.js'), 'const x = Math.random();');
    assert.equal(verifyProject(projectDir).ok, false);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('Multi-agent installer deploys adapters for all 14 supported AI coding agents', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-agents-'));
  const fh = path.join(tmp, 'home'), fw = path.join(tmp, 'ws');
  fs.mkdirSync(fh, { recursive: true }); fs.mkdirSync(fw, { recursive: true });
  try {
    assert.equal(SUPPORTED_AGENTS.length, 14);
    installForAgent('all', { workspaceDir: fw, homeDir: fh });
    assert.ok(fs.existsSync(path.join(fw, '.mcp.json')));
    assert.ok(fs.existsSync(path.join(fw, '.roo', 'rules', 'framecraft.md')));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
