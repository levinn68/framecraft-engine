#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
function fmtTs(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(rem).padStart(3, '0')}`;
}
export function compileSrt(cues, { minHoldSec = 1.8 } = {}) {
  const warnings = [];
  const blocks = cues.map((cue, idx) => {
    const dur = cue.t1 - cue.t0;
    if (dur < minHoldSec) warnings.push(`Cue #${idx + 1} duration ${dur.toFixed(2)}s < ${minHoldSec}s.`);
    return `${idx + 1}\n${fmtTs(cue.t0)} --> ${fmtTs(cue.t1)}\n${cue.text.trim()}\n`;
  });
  return { srt: blocks.join('\n'), warnings };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [inJson, outSrt] = process.argv.slice(2);
  if (!inJson || !outSrt) { console.error('Usage: node core/render/srt.mjs <cues.json> <out.srt>'); process.exit(1); }
  const cues = JSON.parse(fs.readFileSync(inJson, 'utf8'));
  const { srt, warnings } = compileSrt(cues);
  fs.mkdirSync(path.dirname(path.resolve(outSrt)), { recursive: true });
  fs.writeFileSync(outSrt, srt);
  for (const w of warnings) console.warn(`WARN: ${w}`);
  console.log(`Wrote ${cues.length} cues -> ${outSrt}`);
}
