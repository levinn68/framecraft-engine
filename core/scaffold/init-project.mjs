#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '../..');
const RATIO_PRESETS = {
  '16:9': { width: 1920, height: 1080, safeZones: { top: 64, bottom: 64, left: 96, right: 96 } },
  '9:16': { width: 1080, height: 1920, safeZones: { top: 220, bottom: 380, left: 72, right: 140 } },
  '1:1': { width: 1080, height: 1080, safeZones: { top: 72, bottom: 72, left: 72, right: 72 } },
  '4:5': { width: 1080, height: 1350, safeZones: { top: 90, bottom: 110, left: 72, right: 72 } },
  '4k': { width: 3840, height: 2160, safeZones: { top: 128, bottom: 128, left: 192, right: 192 } }
};
export function scaffoldProject({ name, styleSlug = 'swiss-kinetic-grid', ratio = '16:9', fps, duration = 30, targetBaseDir = path.join(ENGINE_ROOT, 'projects') }) {
  if (!name || !/^[a-z0-9-]+$/.test(name)) throw new Error('Project name must be lowercase alphanumeric with hyphens only.');
  const catalog = JSON.parse(fs.readFileSync(path.join(ENGINE_ROOT, 'styles', 'catalog.json'), 'utf8'));
  const style = catalog.styles.find((s) => s.slug === styleSlug);
  if (!style) throw new Error(`Unknown style "${styleSlug}".`);
  const preset = RATIO_PRESETS[ratio] || RATIO_PRESETS['16:9'];
  const finalFps = Number(fps || style.fps || 30);
  const projectDir = path.resolve(targetBaseDir, name);
  fs.mkdirSync(path.join(projectDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'audio'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'output'), { recursive: true });
  const tokens = { projectName: name, styleSlug: style.slug, styleName: style.name_en, category: style.category_id, engine: style.engine, aspectRatio: ratio, width: preset.width, height: preset.height, fps: finalFps, durationSec: Number(duration), bpm: style.bpm || 120, palette: style.palette, typography: style.typography || { display: 'Space Grotesk, sans-serif', body: 'Inter, sans-serif', mono: 'JetBrains Mono, monospace' }, safeZones: preset.safeZones };
  fs.writeFileSync(path.join(projectDir, 'brand.tokens.json'), JSON.stringify(tokens, null, 2) + '\n');
  fs.writeFileSync(path.join(projectDir, 'TREATMENT.md'), `# TREATMENT — ${name}\n- Style: ${style.name_en} (${style.slug})\n- Engine: ${style.engine}\n- Format: ${ratio} (${preset.width}x${preset.height}) @ ${finalFps}fps · ${duration}s\n`);
  if (style.engine === 'remotion') fs.copyFileSync(path.join(ENGINE_ROOT, 'core/render/engines/remotion-template.tsx'), path.join(projectDir, 'src', 'Composition.tsx'));
  else if (style.engine === 'threejs') fs.copyFileSync(path.join(ENGINE_ROOT, 'core/render/engines/threejs-template.html'), path.join(projectDir, 'src', 'index.html'));
  else if (style.engine === 'glsl') fs.copyFileSync(path.join(ENGINE_ROOT, 'core/render/engines/shader-template.html'), path.join(projectDir, 'src', 'index.html'));
  else if (style.engine === 'gsap') fs.copyFileSync(path.join(ENGINE_ROOT, 'core/render/engines/gsap-template.html'), path.join(projectDir, 'src', 'index.html'));
  else fs.writeFileSync(path.join(projectDir, 'src', 'index.html'), `<!doctype html><html><body style="margin:0;background:${style.palette.background}"><canvas id="c" width="${preset.width}" height="${preset.height}"></canvas><script>const c=document.getElementById('c'),x=c.getContext('2d');window.FRAMECRAFT={VERSION:'2.0.0',DUR:${Number(duration)},FPS:${finalFps},WIDTH:${preset.width},HEIGHT:${preset.height},READY:true,EV:[],TEXTS:[],render(t){x.fillStyle='${style.palette.background}';x.fillRect(0,0,${preset.width},${preset.height});x.fillStyle='${style.palette.ink}';x.font='700 84px sans-serif';x.fillText('${style.name_en.replace(/'/g,"\\'")}',96,200);}};window.FRAMECRAFT.render(0);</script></body></html>\n`);
  fs.writeFileSync(path.join(projectDir, 'audio', 'events.json'), JSON.stringify({ bpm: tokens.bpm, events: [{ t: 0.5, type: 'sfx', sfx: 'snap', gain: 0.85 }] }, null, 2) + '\n');
  fs.writeFileSync(path.join(projectDir, 'audio', 'subtitles.srt'), `1\n00:00:00,500 --> 00:00:03,500\n${style.name_en} — Built with FRAMECRAFT.\n`);
  fs.writeFileSync(path.join(projectDir, 'build.sh'), `#!/usr/bin/env sh\nset -eu\nnode "${ENGINE_ROOT}/core/qa/verify-build.mjs" "$(cd "$(dirname "$0")" && pwd)"\n`);
  fs.chmodSync(path.join(projectDir, 'build.sh'), 0o755);
  return { projectDir, tokens };
}
