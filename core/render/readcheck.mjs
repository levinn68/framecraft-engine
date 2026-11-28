#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g;
export function requiredReadSeconds(text, { latinCps = 15, cjkCps = 4.5, pad = 1.5, minSec = 1.8 } = {}) {
  const clean = String(text || '').replace(/\s+/g, '');
  const cjkCount = (clean.match(CJK_RE) || []).length;
  return Math.max(minSec, Number(((cjkCount / cjkCps) + ((clean.length - cjkCount) / latinCps) + pad).toFixed(2)));
}
export function checkTextTimings(items, opts = {}) {
  const failures = [];
  const results = [];
  for (const item of items) {
    if (item.pass) { results.push({ id: item.id, text: item.text, status: 'pass (exempt)' }); continue; }
    const visibleSec = Number((item.t1 - item.t0).toFixed(2));
    const neededSec = requiredReadSeconds(item.text, opts);
    const ok = visibleSec >= neededSec;
    results.push({ id: item.id, text: item.text, visibleSec, neededSec, ok });
    if (!ok) failures.push(`Text "${item.id}" ("${item.text}") shown for ${visibleSec}s, needs >= ${neededSec}s`);
  }
  return { ok: failures.length === 0, results, failures };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [inJson] = process.argv.slice(2);
  if (!inJson) { console.error('Usage: node core/render/readcheck.mjs <texts-timeline.json>'); process.exit(1); }
  const report = checkTextTimings(JSON.parse(fs.readFileSync(inJson, 'utf8')));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}
