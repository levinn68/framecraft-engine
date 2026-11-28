#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
function parseSrtTimestamp(ts) {
  const m = ts.trim().match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000 : null;
}
export function verifyProject(projectDir) {
  const absDir = path.resolve(projectDir);
  const errors = [], warnings = [];
  if (!fs.existsSync(absDir)) return { ok: false, errors: [`Project directory does not exist: ${absDir}`], warnings };
  for (const rel of ['TREATMENT.md', 'brand.tokens.json', 'build.sh']) {
    if (!fs.existsSync(path.join(absDir, rel))) errors.push(`Missing required file: ${rel}`);
  }
  const tokensPath = path.join(absDir, 'brand.tokens.json');
  if (fs.existsSync(tokensPath)) {
    try {
      const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));
      if (!tokens.width || !tokens.height || !tokens.fps) errors.push('brand.tokens.json must define width, height, and fps.');
      if (!tokens.safeZones || typeof tokens.safeZones.top !== 'number') warnings.push('brand.tokens.json is missing explicit safeZones.');
    } catch (e) { errors.push(`Invalid JSON in brand.tokens.json: ${e.message}`); }
  }
  const srcDir = path.join(absDir, 'src');
  if (!fs.existsSync(srcDir)) errors.push('Missing src/ directory.');
  else {
    const srcFiles = fs.readdirSync(srcDir).filter((f) => /\.(js|mjs|ts|tsx|html)$/.test(f));
    if (srcFiles.length === 0) errors.push('src/ contains no renderable scene files.');
    for (const file of srcFiles) {
      const content = fs.readFileSync(path.join(srcDir, file), 'utf8');
      if (/\bMath\.random\s*\(/.test(content)) errors.push(`Non-deterministic Math.random() detected in src/${file}.`);
      if (/\bDate\.now\s*\(/.test(content)) errors.push(`Non-deterministic Date.now() detected in src/${file}.`);
    }
  }
  const srtPath = path.join(absDir, 'audio', 'subtitles.srt');
  if (fs.existsSync(srtPath)) {
    const blocks = fs.readFileSync(srtPath, 'utf8').trim().split(/\r?\n\r?\n/).filter(Boolean);
    for (const block of blocks) {
      const lines = block.split(/\r?\n/);
      if (lines.length >= 2 && lines[1].includes('-->')) {
        const [s, e] = lines[1].split('-->').map(parseSrtTimestamp);
        if (s === null || e === null) errors.push(`Malformed SRT timestamp: ${lines[1]}`);
        else if (e - s < 1.8) errors.push(`Subtitle #${lines[0]} hold (${(e - s).toFixed(2)}s) < 1.8s.`);
      }
    }
  }
  return { ok: errors.length === 0, errors, warnings };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target) { console.error('Usage: node core/qa/verify-build.mjs <project-dir>'); process.exit(1); }
  const res = verifyProject(target);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}
