/**
 * FRAMECRAFT Core Deterministic Runtime Library (ESM)
 */
export function mulberry32(seed = 1337) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (a === b ? 0 : clamp((v - a) / (b - a), 0, 1));
export const remap = (inMin, inMax, outMin, outMax, v) => lerp(outMin, outMax, invLerp(inMin, inMax, v));
export const smoothstep = (edge0, edge1, x) => { const t = invLerp(edge0, edge1, x); return t * t * (3 - 2 * t); };
export const smootherstep = (edge0, edge1, x) => { const t = invLerp(edge0, edge1, x); return t * t * t * (t * (t * 6 - 15) + 10); };

export function cubicBezier(x1, y1, x2, y2) {
  const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleDerivX = (u) => (3 * (1 - 3 * x2 + 3 * x1) * u + 2 * (3 * x2 - 6 * x1)) * u + 3 * x1;
  return (x) => {
    const t = clamp(x, 0, 1);
    if (t === 0 || t === 1) return t;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(u) - t;
      const d = sampleDerivX(u);
      if (Math.abs(err) < 1e-6 || Math.abs(d) < 1e-6) break;
      u = clamp(u - err / d, 0, 1);
    }
    return sampleY(u);
  };
}

export const ease = {
  linear: (t) => clamp(t, 0, 1),
  swissSnap: cubicBezier(0.7, 0.0, 0.2, 1.0),
  appleEase: cubicBezier(0.22, 1.0, 0.36, 1.0),
  cubicOut: (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3),
  cubicInOut: (t) => { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  expoOut: (t) => { const x = clamp(t, 0, 1); return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); },
  expoInOut: (t) => { const x = clamp(t, 0, 1); if (x === 0 || x === 1) return x; return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2; },
  backOut: (t) => { const x = clamp(t, 0, 1); const c1 = 1.70158; const c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
};

export function springEval(t, { stiffness = 220, damping = 24, mass = 1 } = {}) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * w0 * t);
    return 1 - env * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
  }
  if (Math.abs(zeta - 1) < 1e-4) {
    const env = Math.exp(-w0 * t);
    return 1 - env * (1 + w0 * t);
  }
  const r1 = -w0 * (zeta - Math.sqrt(zeta * zeta - 1));
  const r2 = -w0 * (zeta + Math.sqrt(zeta * zeta - 1));
  const c1 = r2 / (r2 - r1);
  const c2 = -r1 / (r2 - r1);
  return 1 - (c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
}

export const beatToSec = (beat, bpm = 120) => (beat * 60) / bpm;
export const secToBeat = (sec, bpm = 120) => (sec * bpm) / 60;
export function segmentProgress(t, startSec, endSec, easingFn = ease.cubicOut) { return easingFn(invLerp(startSec, endSec, t)); }
export function staggerProgress(t, index, startSec, itemDur, staggerSec, easingFn = ease.cubicOut) { const s = startSec + index * staggerSec; return segmentProgress(t, s, s + itemDur, easingFn); }
export function hexToRgb(hex) { const clean = hex.replace('#', ''); const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean; const num = parseInt(full, 16); return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }; }
export function lerpColor(hexA, hexB, t) { const a = hexToRgb(hexA); const b = hexToRgb(hexB); const k = clamp(t, 0, 1); return `rgb(${Math.round(lerp(a.r, b.r, k))}, ${Math.round(lerp(a.g, b.g, k))}, ${Math.round(lerp(a.b, b.b, k))})`; }
