#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const [, , projectArg, ...timeArgs] = process.argv;
if (!projectArg) { console.error('Usage: node core/render/still.mjs <project-dir> <t1> [t2 ...]'); process.exit(1); }
const projectDir = path.resolve(projectArg);
const times = (timeArgs.length ? timeArgs : ['0.5', '5.0', '10.0']).map(Number);
const entryHtml = path.join(projectDir, 'src', 'index.html');
const outDir = path.join(projectDir, 'output', 'stills');
if (!fs.existsSync(entryHtml)) { console.error(`Entry scene not found at ${entryHtml}.`); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });
async function run() {
  let playwright;
  try { playwright = await import('playwright'); } catch {
    console.log(JSON.stringify({ status: 'playwright_not_installed', entryHtml, requestedTimes: times }, null, 2));
    return;
  }
  const tokensPath = path.join(projectDir, 'brand.tokens.json');
  const tokens = fs.existsSync(tokensPath) ? JSON.parse(fs.readFileSync(tokensPath, 'utf8')) : { width: 1920, height: 1080 };
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage({ viewport: { width: tokens.width || 1920, height: tokens.height || 1080 } });
  await page.goto(`file://${entryHtml}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.FRAMECRAFT && window.FRAMECRAFT.READY === true, { timeout: 15000 });
  const captured = [];
  for (const t of times) {
    await page.evaluate((ts) => window.FRAMECRAFT.render(ts), t);
    const outPath = path.join(outDir, `still_${t.toFixed(2)}s.png`);
    await page.screenshot({ path: outPath });
    captured.push(outPath);
  }
  await browser.close();
  console.log(JSON.stringify({ status: 'ok', captured }, null, 2));
}
run().catch((err) => { console.error(err); process.exit(1); });
