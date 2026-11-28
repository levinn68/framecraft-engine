export function formatSrtTime(sec) {
  const clamped = Math.max(0, sec);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(ms, 3)}`;
}

export class CueTimeline {
  constructor({ bpm = 120, minSubtitleHoldSec = 1.8 } = {}) {
    this.bpm = bpm; this.minSubtitleHoldSec = minSubtitleHoldSec;
    this.events = []; this.subtitles = [];
  }
  sfx(t, name, { gain = 0.85, pan = 0, note = '' } = {}) {
    this.events.push({ t: Number(t.toFixed(4)), type: 'sfx', sfx: name, gain, pan, note });
    return this;
  }
  subtitle(startSec, endSec, text) {
    const duration = endSec - startSec;
    if (duration < this.minSubtitleHoldSec) throw new Error(`Subtitle "${text}" duration (${duration.toFixed(2)}s) is below minimum hold (${this.minSubtitleHoldSec}s)`);
    this.subtitles.push({ startSec, endSec, text: text.trim() });
    return this;
  }
  toEventsJSON() { return JSON.stringify({ bpm: this.bpm, events: [...this.events].sort((a, b) => a.t - b.t) }, null, 2); }
  toSRT() { return [...this.subtitles].sort((a, b) => a.startSec - b.startSec).map((sub, idx) => `${idx + 1}\n${formatSrtTime(sub.startSec)} --> ${formatSrtTime(sub.endSec)}\n${sub.text}\n`).join('\n'); }
}
