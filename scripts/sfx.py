"""Scene sound effects from the user's own files in sfx/ (sfx/boom.wav, sfx/whoosh.mp3...). The file name is the name used in a scene's "hits".
Cuts ask for whoosh, glitch or boom; "pulse" loops heartbeat and "tick" loops clock. A sound without a file is simply not played:
scene sound comes first of all from the Gemini clips. duck() lowers clips and effects under the voice with ffmpeg.
"""
import subprocess
from pathlib import Path
import numpy as np, soundfile as sf, imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
DIR = Path(__file__).resolve().parent.parent / 'sfx'
CUTS = {'whip': 'whoosh', 'zoom': 'whoosh', 'glitch': 'glitch', 'flash': 'boom'}
LOOPS = {'pulse': 'heartbeat', 'tick': 'clock'}

def local(name):
    for e in ('wav', 'mp3', 'm4a', 'ogg', 'flac'):
        if (DIR / f'{name}.{e}').exists(): return DIR / f'{name}.{e}'

def events(src, scenes, style):
    """[(scene index, seconds, name, loop length or 0)] for everything the scenes ask for."""
    out = []
    for i, (d, ts) in enumerate(zip(src, scenes)):
        cut = CUTS.get(d.get('cut', style.get('cut')))
        if i and cut: out.append((i, ts['start'], cut, 0))
        for h in d.get('hits', []):
            base = ts['lines'][h['line']]['start'] if 'line' in h and h['line'] < len(ts['lines']) else ts['start']
            if h.get('kind') != 'flash': out.append((i, base + h.get('at', 0), h.get('kind', 'boom'), 0))
        out += [(i, ts['start'], name, ts['end'] - ts['start']) for k, name in LOOPS.items() if d.get(k)]
    return out

def track(N, sr, src, scenes, style, gain):
    out, cache, missing = np.zeros(N), {}, set()
    for _, t, name, loop in events(src, scenes, style):
        p = local(name)
        if not p: missing.add(name); continue
        if name not in cache:
            raw = subprocess.run([FF, '-loglevel', 'error', '-i', str(p), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            a = np.frombuffer(raw, np.float32).astype(float); cache[name] = a / max(1e-6, np.abs(a).max())  # every file at the same peak
        a = cache[name]
        if loop: a = np.tile(a, int(loop * sr) // len(a) + 1)[:int(loop * sr)]
        i = int(t * sr) - (len(a) if name == 'riser' else 0)  # a riser ends on its moment
        if i < 0: a, i = a[-i:], 0
        a = a[:max(0, N - i)]; out[i:i + len(a)] += a * gain * (.5 if loop else 1)
    if missing: print(f"  no file in sfx/ for: {', '.join(sorted(missing))} (not played)", flush=True)
    return out

def duck(stem, vo, sr, build):
    a, b = build / 'fx.wav', build / 'vo.wav'; sf.write(a, stem.astype(np.float32), sr, subtype='FLOAT'); sf.write(b, vo, sr, subtype='FLOAT')
    raw = subprocess.run([FF, '-loglevel', 'error', '-i', str(a), '-i', str(b), '-filter_complex', '[0:a][1:a]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=350',
                          '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    out = np.zeros(len(vo), np.float32); x = np.frombuffer(raw, np.float32)[:len(vo)]; out[:len(x)] = x
    return out
