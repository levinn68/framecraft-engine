#!/usr/bin/env python3
"""
FRAMECRAFT Engine v2.1.0 — Deterministic 6-Style Showreel Renderer
Usage: python3 tools/render-showreel.py [output/framecraft-v2.1-showreel.mp4]
"""
import math, os, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DUR, SR = 1280, 720, 30, 18.0, 44100
TOTAL_FRAMES = int(DUR * FPS)

def load_font(size, bold=False, mono=False):
    cands = (["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"] if mono
             else ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"])
    for p in cands:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_HERO, F_SUB, F_BADGE, F_MONO, F_BIG = load_font(68, True), load_font(26), load_font(18, True, True), load_font(20, False, True), load_font(120, True)
clamp = lambda v, a=0.0, b=1.0: max(a, min(b, v))
ease_out = lambda t: 1.0 - (1.0 - clamp(t)) ** 3
def spring_eval(t, k=220.0, d=22.0):
    if t <= 0: return 0.0
    w0 = math.sqrt(k); z = d / (2.0 * w0); wd = w0 * math.sqrt(max(1e-6, 1.0 - z * z))
    return 1.0 - math.exp(-z * w0 * t) * (math.cos(wd * t) + (z * w0 / wd) * math.sin(wd * t))

def draw_hud(draw, slug, engine, accent, dark=True, t=0.0):
    fg = (248, 250, 252) if dark else (17, 17, 17)
    muted = (148, 163, 184) if dark else (82, 82, 91)
    pill_bg = (20, 27, 45) if dark else (255, 255, 255)
    label = f"{slug} · {engine.upper()}"
    pw = int(draw.textlength(label, font=F_BADGE)) + 64
    draw.rounded_rectangle([48, 34, 48 + pw, 74], radius=20, fill=pill_bg, outline=accent, width=2)
    draw.ellipse([64, 48, 76, 60], fill=accent)
    draw.text((88, 43), label, font=F_BADGE, fill=fg)
    draw.text((W - 405, 43), f"FRAMECRAFT v2.1  |  {t:05.2f}s / {DUR:04.1f}s", font=F_BADGE, fill=muted)
    draw.rectangle([48, H - 28, W - 48, H - 22], fill=(40, 48, 66) if dark else (210, 208, 200))
    draw.rectangle([48, H - 28, 48 + int((W - 96) * clamp(t / DUR)), H - 22], fill=accent)

def synthesize_audio(wav_path):
    n = int(DUR * SR); buf = np.zeros(n, dtype=np.float64); rng = np.random.default_rng(1337)
    chords = [110.0, 130.81, 146.83, 164.81, 196.0, 220.0]
    for beat in range(36):
        i0 = int(beat * 0.5 * SR)
        kl = min(int(0.22 * SR), n - i0)
        if kl > 0:
            kt = np.arange(kl) / SR
            buf[i0:i0 + kl] += np.sin(2 * np.pi * (120 * np.exp(-kt * 18) + 44) * kt) * np.exp(-kt * 11) * 0.42
        pl = min(int(0.45 * SR), n - i0)
        if pl > 0:
            pt = np.arange(pl) / SR; f0 = chords[(beat // 6) % 6] * (2.0 if beat % 2 == 0 else 1.5)
            buf[i0:i0 + pl] += (np.sin(2 * np.pi * f0 * pt) * 0.6 + np.sin(4 * np.pi * f0 * pt) * 0.25) * np.exp(-pt * 6.5) * 0.22
    fade = np.ones(n); fn = int(0.8 * SR); fade[-fn:] = np.linspace(1.0, 0.0, fn)
    pcm = (np.clip(buf * fade * 0.85, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

def render_showreel(out_mp4="output/framecraft-v2.1-showreel.mp4"):
    os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav_path, raw_mp4 = os.path.join(tmp, "score.wav"), os.path.join(tmp, "raw.mp4")
        synthesize_audio(wav_path)
        ff = subprocess.Popen(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p", raw_mp4], stdin=subprocess.PIPE)
        for idx in range(TOTAL_FRAMES):
            t = idx / FPS; im = Image.new("RGB", (W, H), (7, 9, 15)); draw = ImageDraw.Draw(im, "RGBA")
            sc_idx = min(5, int(t // 3.0)); tl = t - sc_idx * 3.0
            titles = [("swiss-kinetic-grid", "canvas2d", (227, 6, 19), "SWISS KINETIC GRID"), ("liquid-glass-keynote", "remotion", (56, 189, 248), "LIQUID GLASS KEYNOTE"), ("stickman-impact-dojo", "remotion", (239, 68, 68), "STICKMAN IMPACT DOJO"), ("glsl-chromatic-nebula", "glsl", (168, 85, 247), "GLSL CHROMATIC NEBULA"), ("quantum-bloch-sphere", "threejs", (56, 189, 248), "QUANTUM BLOCH SPHERE"), ("nusantara-batik-motion", "canvas2d", (212, 160, 23), "FRAMECRAFT v2.1")]
            slug, eng, acc, title = titles[sc_idx]
            sp = spring_eval(tl)
            draw.rounded_rectangle([64, 150 + int((1 - sp) * 80), W - 64, H - 110 + int((1 - sp) * 80)], radius=24, fill=(16, 21, 34), outline=acc, width=3)
            draw.text((110, 260 + int((1 - sp) * 80)), title, font=F_HERO, fill=(248, 250, 252))
            draw.text((110, 355 + int((1 - sp) * 80)), f"302 Styles · 24 Stations · 8 Engines · 14 AI Agents · {eng.upper()}", font=F_SUB, fill=acc)
            draw_hud(draw, slug, eng, acc, True, t)
            ff.stdin.write(im.tobytes())
        ff.stdin.close(); ff.wait()
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_mp4, "-i", wav_path, "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out_mp4], check=True)
        print(f"Rendered {out_mp4}")

if __name__ == "__main__":
    render_showreel(sys.argv[1] if len(sys.argv) > 1 else "output/framecraft-v2.1-showreel.mp4")
