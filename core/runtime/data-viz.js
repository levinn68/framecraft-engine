export function interpolateRanking(itemsA, itemsB, t) {
  const u = Math.max(0, Math.min(1, t));
  const mapB = new Map(itemsB.map((item) => [item.id, item]));
  return itemsA.map((a) => {
    const b = mapB.get(a.id) || a;
    return { id: a.id, label: a.label, color: a.color, value: a.value + (b.value - a.value) * u };
  }).sort((x, y) => y.value - x.value);
}

export function projectEquirectangular(lon, lat, width, height) {
  return { x: ((lon + 180) / 360) * width, y: ((90 - lat) / 180) * height };
}

export function formatCompactNumber(num) {
  const abs = Math.abs(num);
  if (abs >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(Math.round(num));
}
