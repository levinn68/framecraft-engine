#!/usr/bin/env python3
"""
FRAMECRAFT v2.2.0 — Per-Style & Batch 302-Style Offline MP4 Demo Renderer
Usage:
  python3 tools/render-all-demos.py --style nusantara-batik-motion
  python3 tools/render-all-demos.py --station 18
  python3 tools/render-all-demos.py --all
"""
import argparse, json, math, os, subprocess, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ENGINE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_PATH = os.path.join(ENGINE_ROOT, "styles", "catalog.json")
W, H, FPS, DUR, SR = 1280, 720, 30, 8.0, 44100

def hex_rgb(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def load_font(size, bold=False, mono=False):
    cands = (["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"] if mono
             else ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"])
    for p in cands:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_HERO, F_SUB, F_BADGE, F_MONO = load_font(56, True), load_font(24), load_font(18, True, True), load_font(20, False, True)
clamp = lambda v, a=0.0, b=1.0: max(a, min(b, v))
ease_out = lambda t: 1.0 - (1.0 - clamp(t)) ** 3

def synthesize_style_audio(wav_path, bpm, seed):
    n = int(DUR * SR); buf = np.zeros(n, dtype=np.float64)
    scale = [110.0, 130.81, 146.83, 164.81, 196.0, 220.0]
    beat_sec = 60.0 / max(60, bpm)
    for b in range(int(DUR / beat_sec) + 1):
        i0 = int(b * beat_sec * SR)
        if i0 >= n: break
        kl = min(int(0.2 * SR), n - i0); kt = np.arange(kl) / SR
        buf[i0:i0 + kl] += np.sin(2 * np.pi * (115 * np.exp(-kt * 16) + 42) * kt) * np.exp(-kt * 10) * 0.4
        pl = min(int(0.35 * SR), n - i0); pt = np.arange(pl) / SR
        f0 = scale[(b + seed) % len(scale)] * (2.0 if b % 2 == 0 else 1.5)
        buf[i0:i0 + pl] += (np.sin(2 * np.pi * f0 * pt) * 0.6 + np.sin(4 * np.pi * f0 * pt) * 0.2) * np.exp(-pt * 7.0) * 0.22
    fade = np.ones(n); fn = int(0.5 * SR); fade[-fn:] = np.linspace(1.0, 0.0, fn)
    pcm = (np.clip(buf * fade * 0.85, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

def render_style_mp4(style, out_mp4=None, poster_jpg=None):
    slug = style["slug"]; out_dir = os.path.join(ENGINE_ROOT, "styles", slug, "demo"); os.makedirs(out_dir, exist_ok=True)
    out_mp4 = out_mp4 or os.path.join(out_dir, "demo.mp4"); poster_jpg = poster_jpg or os.path.join(out_dir, "poster.jpg")
    bg, surf, ink, muted, acc = [hex_rgb(style["palette"][k]) for k in ("background", "surface", "ink", "muted", "accent")]
    cat, bpm, seed = int(style["category_id"]), int(style.get("bpm", 120)), sum(ord(c) * (i + 1) for i, c in enumerate(slug))
    with tempfile.TemporaryDirectory() as tmp:
        wav_path, raw_mp4 = os.path.join(tmp, "audio.wav"), os.path.join(tmp, "raw.mp4")
        synthesize_style_audio(wav_path, bpm, seed)
        ff = subprocess.Popen(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", raw_mp4], stdin=subprocess.PIPE)
        total = int(DUR * FPS)
        for idx in range(total):
            t = idx / FPS; prog = t / DUR; beat = (t * bpm) / 60.0; pulse = math.exp(-(beat - math.floor(beat)) * 5.0)
            im = Image.new("RGB", (W, H), bg); draw = ImageDraw.Draw(im, "RGBA")
            for x in range(64, W, 96): draw.line([(x, 0), (x, H)], fill=(*muted, 35), width=1)
            for y in range(64, H, 96): draw.line([(0, y), (W, y)], fill=(*muted, 35), width=1)
            cx, cy = int(W * 0.72), int(H * 0.5)
            if cat in (4, 24):
                for r in range(1, 6):
                    rad = int(r * 38 * (0.82 + 0.18 * ease_out(t / 1.2)))
                    for k in range(8):
                        a = t * 0.45 * (1 if r % 2 else -1) + k * math.pi / 4
                        px, py, rr = cx + int(math.cos(a) * rad * 0.6), cy + int(math.sin(a) * rad * 0.6), int(rad * 0.32)
                        draw.ellipse([px - rr, py - rr, px + rr, py + rr], outline=(*acc, 180) if r % 2 == 0 else (*ink, 95), width=3)
            elif cat in (12, 16, 20):
                for k in range(40):
                    a = (k / 40.0) * math.tau + t * 0.6; amp = int((60 + 115 * abs(math.sin(k * 0.5 + t * 4.5))) * (0.7 + 0.3 * pulse))
                    draw.line([(cx + int(math.cos(a) * 65), cy + int(math.sin(a) * 65)), (cx + int(math.cos(a) * (65 + amp)), cy + int(math.sin(a) * (65 + amp)))], fill=(*acc, 220) if k % 2 == 0 else (*ink, 140), width=5)
            elif cat in (7, 14, 19):
                R = 190; draw.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(*acc, 200), width=3); draw.ellipse([cx - R, cy - 60, cx + R, cy + 60], outline=(*muted, 140), width=2)
                ang = t * 1.6 + (seed % 7); vx, vy = cx + int(math.cos(ang) * R), cy + int(math.sin(ang) * R * 0.78)
                draw.line([(cx, cy), (vx, vy)], fill=acc, width=5); draw.ellipse([vx - 10, vy - 10, vx + 10, vy + 10], fill=acc)
            else:
                for b in range(4):
                    bp = ease_out(clamp((t - b * 0.25) / 0.55)); dy = int(math.sin(t * 2.2 + b) * 10); bw = int((460 - b * 55) * (0.45 + 0.55 * bp))
                    draw.rounded_rectangle([670, 155 + b * 112 + dy, 670 + bw, 239 + b * 112 + dy], radius=16, fill=acc if b == 0 else surf, outline=(*acc, 160), width=2)
            label = f"#{style['category_id']} · {slug} · {style['engine'].upper()}"; pw = int(draw.textlength(label, font=F_BADGE)) + 56
            draw.rounded_rectangle([54, 42, 54 + pw, 82], radius=20, fill=surf, outline=acc, width=2); draw.ellipse([70, 56, 82, 68], fill=acc); draw.text((94, 51), label, font=F_BADGE, fill=ink)
            draw.rectangle([54, 190, 146, 198], fill=acc); draw.text((54, 224), style["name_en"][:24], font=F_HERO, fill=ink); draw.text((54, 304), style["name_id"][:32], font=F_SUB, fill=acc)
            draw.text((54, 368), f"{style['fps']} FPS · {bpm} BPM · {', '.join(style['aspect_ratios'][:3])}", font=F_MONO, fill=muted)
            draw.text((54, 424), style["summary"][:46], font=F_SUB, fill=ink)
            for idx_p, col in enumerate([bg, surf, ink, muted, acc]): draw.rounded_rectangle([54 + idx_p * 42, 540, 84 + idx_p * 42, 570], radius=6, fill=col, outline=(*ink, 90), width=1)
            draw.rectangle([54, H - 30, W - 54, H - 24], fill=(*muted, 65)); draw.rectangle([54, H - 30, 54 + int((W - 108) * prog), H - 24], fill=acc)
            ff.stdin.write(im.tobytes())
            if idx == int(total * 0.45): im.save(poster_jpg, quality=88)
        ff.stdin.close(); ff.wait()
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_mp4, "-i", wav_path, "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out_mp4], check=True)
    return out_mp4, poster_jpg

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--style"); ap.add_argument("--station"); ap.add_argument("--all", action="store_true"); ap.add_argument("--out")
    args = ap.parse_args()
    with open(CATALOG_PATH) as f: catalog = json.load(f)
    targets = ([s for s in catalog["styles"] if s["slug"] == args.style] if args.style
               else [s for s in catalog["styles"] if s["category_id"] == args.station.zfill(2)] if args.station
               else catalog["styles"] if args.all else [])
    if not targets: ap.error("Specify --style <slug>, --station <01-24>, or --all")
    for i, s in enumerate(targets, 1):
        mp4, _ = render_style_mp4(s, out_mp4=args.out if len(targets) == 1 else None)
        print(f"[{i}/{len(targets)}] Rendered {s['slug']} -> {mp4}")

if __name__ == "__main__": main()
