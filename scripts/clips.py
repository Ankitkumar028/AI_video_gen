"""Fits outside pictures and clips into an episode. Called by voice.py; nothing to run by hand.
A scene asks for one with "clip": {"id": "01", "frame": "...", "motion": "...", "sound": "...", "start": 0, "gain": 0.35, "dim": 0.2}.
Files go in episodes/<name>/media/: 01_frame.png (still image) and 01_clip.mp4 (the same image, animated).
- Clip present: it is trimmed to the scene, or slowed (to 75% at most) and then held on its last frame if it is too short.
- Only the still present: the still is used, moved by the scene's "cam". So a scene never has to wait for video.
"""
import re, shutil, subprocess
from pathlib import Path
import numpy as np, imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
IMG, VID = ('png', 'jpg', 'jpeg', 'webp'), ('mp4', 'mov', 'webm')

def find(ep, cid, kind):
    for e in (VID if kind == 'clip' else IMG):
        p = Path(ep) / 'media' / f'{cid}_{kind}.{e}'
        if p.exists(): return p

def probe(p):  # (seconds, has sound)
    err = subprocess.run([FF, '-hide_banner', '-i', str(p)], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err)
    if not m: raise SystemExit(f'{p.name}: not a readable video')
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]), 'Audio:' in err

def fit(have, need):  # playback speed that fills the scene without looking like slow motion
    return 1.0 if have >= need else max(.75, have / need)

def prepare(ep, build, src, scenes, size, fps):
    """Writes build/clips/<scene id>/00001.jpg... and returns {scene id: number of frames}."""
    root = build / 'clips'; shutil.rmtree(root, ignore_errors=True); out = {}; W, H = size
    cover = f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}'
    for d, ts in zip(src, scenes):
        c = d.get('clip')
        if not c: continue
        clip, still = find(ep, c['id'], 'clip'), find(ep, c['id'], 'frame')
        if not clip and not still: print(f"  {d['id']}: media/{c['id']}_clip.mp4 not there yet", flush=True); continue
        need = ts['end'] - ts['start']; folder = root / d['id']; folder.mkdir(parents=True)
        if clip:
            start = c.get('start', 0); have = probe(clip)[0] - start
            if have <= 0: raise SystemExit(f'{clip.name}: "start" is past the end of the clip')
            speed = fit(have, need); note = f'{have:.1f}s clip for a {need:.1f}s scene' + (f', played at {speed:.0%}' if speed < 1 else '')
            if have / speed < need - .05: note += f', last frame held for {need - have / speed:.1f}s'
            cmd = ['-ss', str(start), '-i', str(clip), '-vf', f'setpts=(PTS-STARTPTS)/{speed},fps={fps},{cover}', '-t', f'{need:.3f}']
        else: note, cmd = 'still image (no clip yet)', ['-i', str(still), '-vf', cover, '-frames:v', '1']
        subprocess.run([FF, '-y', '-loglevel', 'error', *cmd, '-an', '-q:v', '2', str(folder / '%05d.jpg')], check=True)
        out[d['id']] = len(list(folder.glob('*.jpg'))); print(f"  {d['id']}: {note}", flush=True)
    return out

def sound(ep, src, scenes, N, sr, gain):
    """The clips' own sound, placed under their scenes. sfx.duck() lowers it while someone speaks."""
    out = np.zeros(N)
    for d, ts in zip(src, scenes):
        c = d.get('clip'); clip = c and find(ep, c['id'], 'clip'); g = c.get('gain', gain) if c else 0
        if not clip or not g: continue
        dur, has = probe(clip)
        if not has: continue
        start = c.get('start', 0); need = ts['end'] - ts['start']; speed = fit(dur - start, need)
        raw = subprocess.run([FF, '-loglevel', 'error', '-ss', str(start), '-i', str(clip), '-vn', '-af', f'atempo={speed:.4f}' + (',volume=14dB,asoftclip=type=tanh,highpass=f=220,highpass=f=220,volume=-6dB' if c.get('bright') else ''), '-t', f'{need:.3f}', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32).astype(float); i = int(ts['start'] * sr); a = a[:N - i]
        if len(a) < 2: continue
        k = min(int(.08 * sr), len(a) // 2); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k)  # no clicks at the cuts
        out[i:i + len(a)] += a * g
    return out
