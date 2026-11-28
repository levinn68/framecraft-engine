import { mulberry32 } from './framecraft-lib.js';
export class Camera2D {
  constructor({ x = 0, y = 0, zoom = 1, rotation = 0 } = {}) {
    this.x = x; this.y = y; this.zoom = zoom; this.rotation = rotation;
    this._shakeX = 0; this._shakeY = 0; this._shakeRot = 0;
  }
  reset() { this.x = 0; this.y = 0; this.zoom = 1; this.rotation = 0; this._shakeX = 0; this._shakeY = 0; this._shakeRot = 0; return this; }
  addImpactShake(t, impactSec, { amplitude = 10, duration = 0.28, seed = 42 } = {}) {
    const dt = t - impactSec;
    if (dt < 0 || dt > duration) return this;
    const decay = Math.exp(-8 * (dt / duration));
    const rng = mulberry32(seed + Math.floor(dt * 60) * 97);
    this._shakeX += (rng() * 2 - 1) * amplitude * decay;
    this._shakeY += (rng() * 2 - 1) * amplitude * decay;
    this._shakeRot += (rng() * 2 - 1) * 0.008 * decay;
    return this;
  }
  apply(ctx, width, height) {
    ctx.translate(width / 2 + this._shakeX, height / 2 + this._shakeY);
    ctx.rotate(this.rotation + this._shakeRot);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-width / 2 - this.x, -height / 2 - this.y);
  }
}
