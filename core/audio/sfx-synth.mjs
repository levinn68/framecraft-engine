#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SAMPLE_RATE = 44100;
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function encodeWav(samples, sampleRate = SAMPLE_RATE) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return buf;
}
export const SFX_PRESETS = ['click', 'snap', 'whoosh', 'thump', 'ding', 'riser', 'glitch', 'laser', 'paper', 'hit'];
export function synthesizeSfx(preset, { duration, seed = 42, gain = 0.85 } = {}) {
  const rng = mulberry32(seed);
  const durs = { click: 0.06, snap: 0.09, whoosh: 0.45, thump: 0.28, ding: 0.65, riser: 1.2, glitch: 0.22, laser: 0.32, paper: 0.25, hit: 0.35 };
  if (!durs[preset]) throw new Error(`Unknown SFX preset "${preset}".`);
  const n = Math.max(1, Math.floor((duration || durs[preset]) * SAMPLE_RATE)), out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE, u = i / n, noise = rng() * 2 - 1; let v = 0;
    if (preset === 'click') v = (Math.sin(2 * Math.PI * 1900 * t) * 0.6 + noise * 0.4) * Math.exp(-t * 95);
    else if (preset === 'snap') v = (Math.sin(2 * Math.PI * (900 - 450 * u) * t) * 0.55 + noise * 0.45) * Math.exp(-t * 55);
    else if (preset === 'whoosh') { lp += (0.02 + 0.22 * Math.sin(Math.PI * u)) * (noise - lp); v = lp * 2.2 * (Math.sin(Math.PI * u) ** 1.6); }
    else if (preset === 'thump') v = Math.sin(2 * Math.PI * (140 * Math.exp(-t * 14) + 38) * t) * Math.exp(-t * 12);
    else if (preset === 'ding') v = (Math.sin(2 * Math.PI * 880 * t) * 0.65 + Math.sin(2 * Math.PI * 1760 * t) * 0.25) * Math.exp(-t * 5.2);
    else if (preset === 'riser') v = (Math.sin(2 * Math.PI * (120 + 980 * u * u) * t) * 0.55 + noise * 0.25 * u) * (u ** 1.8);
    else if (preset === 'glitch') v = ((Math.round(Math.sin(2 * Math.PI * (300 + (i % 7) * 210) * t) * 4) / 4) * 0.7 + noise * 0.3) * (1 - u);
    else if (preset === 'laser') v = Math.sin(2 * Math.PI * (1800 * Math.exp(-t * 11) + 140) * t) * Math.exp(-t * 9);
    else if (preset === 'paper') { lp += 0.18 * (noise - lp); v = (noise - lp) * 1.4 * Math.sin(Math.PI * u) * Math.exp(-t * 4); }
    else if (preset === 'hit') v = Math.tanh((Math.sin(2 * Math.PI * (180 * Math.exp(-t * 18) + 42) * t) * Math.exp(-t * 9) + noise * Math.exp(-t * 42) * 0.6) * 1.5);
    out[i] = v * gain;
  }
  return encodeWav(out, SAMPLE_RATE);
}
export function writeSfxFile(preset, outPath, opts = {}) {
  const wav = synthesizeSfx(preset, opts);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, wav);
  return { outPath: path.resolve(outPath), bytes: wav.length, preset };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [preset, outPath] = process.argv.slice(2);
  if (!preset || !outPath) { console.error(`Usage: node core/audio/sfx-synth.mjs <${SFX_PRESETS.join('|')}> <out.wav>`); process.exit(1); }
  const res = writeSfxFile(preset, outPath);
  console.log(`Generated ${res.preset} WAV (${res.bytes} bytes) -> ${res.outPath}`);
}
