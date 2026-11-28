export function clipRevealText(ctx, text, x, y, progress, { font = '700 72px "Space Grotesk", sans-serif', color = '#FFFFFF', lineHeight = 84, direction = 'up' } = {}) {
  const p = Math.max(0, Math.min(1, progress));
  ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  const metrics = ctx.measureText(text);
  ctx.beginPath(); ctx.rect(x - 8, y - lineHeight * 0.85, metrics.width + 24, lineHeight * 1.15); ctx.clip();
  ctx.fillText(text, x, y + (1 - p) * lineHeight * (direction === 'up' ? 1 : -1));
  ctx.restore();
}

export function staggerWordProgress(t, startSec, wordIndex, staggerSec = 0.065, wordDur = 0.28) {
  const ws = startSec + wordIndex * staggerSec;
  return Math.max(0, Math.min(1, (t - ws) / wordDur));
}
