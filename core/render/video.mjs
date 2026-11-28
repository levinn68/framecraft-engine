#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2);
const projectArg = args[0];
if (!projectArg) { console.error('Usage: node core/render/video.mjs <project-dir> [--out output/final.mp4] [--crf 18]'); process.exit(1); }
const outIdx = args.indexOf('--out');
const crfIdx = args.indexOf('--crf');
const projectDir = path.resolve(projectArg);
const outRel = outIdx !== -1 ? args[outIdx + 1] : 'output/final.mp4';
const crf = crfIdx !== -1 ? args[crfIdx + 1] : '18';
const entryHtml = path.join(projectDir, 'src', 'index.html');
const framesDir = path.join(projectDir, '.cache', 'frames');
const outFile = path.resolve(projectDir, outRel);
if (!fs.existsSync(entryHtml)) { console.error(`Entry scene not found at ${entryHtml}.`); process.exit(1); }
async function run() {
  let playwright;
  try { playwright = await import('playwright'); } catch { console.error('Playwright required: npm i -D playwright'); process.exit(1); }
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage();
  await page.goto(`file://${entryHtml}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.FRAMECRAFT && window.FRAMECRAFT.READY === true, { timeout: 20000 });
  const meta = await page.evaluate(() => ({ dur: window.FRAMECRAFT.DUR, fps: window.FRAMECRAFT.FPS || 30, width: window.FRAMECRAFT.WIDTH || 1920, height: window.FRAMECRAFT.HEIGHT || 1080 }));
  await page.setViewportSize({ width: meta.width, height: meta.height });
  const totalFrames = Math.max(1, Math.round(meta.dur * meta.fps));
  for (let i = 0; i < totalFrames; i++) {
    await page.evaluate((ts) => window.FRAMECRAFT.render(ts), i / meta.fps);
    await page.screenshot({ path: path.join(framesDir, `frame_${String(i).padStart(6, '0')}.png`) });
  }
  await browser.close();
  execFileSync('ffmpeg', ['-y', '-framerate', String(meta.fps), '-i', path.join(framesDir, 'frame_%06d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile], { stdio: 'inherit' });
  console.log(`Rendered ${totalFrames} frames -> ${outFile}`);
}
run().catch((err) => { console.error(err); process.exit(1); });
