"""Timing and soundtrack for an episode whose characters speak inside the Gemini clips (no narrator). Use instead of voice.py.
usage: .venv/Scripts/python scripts/talking.py episodes/<name>
Every scene needs a "clip" (see scripts/clips.py) and "seconds"; every line needs "at": [start, end], in seconds of the clip file.
The clip's own sound is kept as it is, only evened out in loudness. Then run scripts/render.mjs as usual.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from master import master
import clips
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent; SR = 48000
cfg = json.loads((ROOT / 'studio.config.json').read_text('utf-8')); ep = Path(sys.argv[1]).resolve()
E = json.loads((ep / 'episode.json').read_text('utf-8')); build = ep / 'build'; build.mkdir(exist_ok=True)
t, scenes, parts = 0.0, [], []
for s in E['scenes']:
    c = s['clip']; f = clips.find(ep, c['id'], 'clip') or sys.exit(f"media/{c['id']}_clip.mp4 is missing"); a, d = c.get('start', 0), s['seconds']; have, has = clips.probe(f)
    if a + d > have + .05: sys.exit(f"{s['id']}: wants {a + d:.2f}s but {f.name} is {have:.2f}s long")
    if not has: sys.exit(f'{f.name} has no sound')
    raw = subprocess.run([clips.FF, '-loglevel', 'error', '-ss', str(a), '-i', str(f), '-t', str(d), '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.zeros((round(d * SR), 2), np.float32); y = np.frombuffer(raw, np.float32).reshape(-1, 2)[:len(x)]; x[:len(y)] = y
    k = int(.03 * SR); x[:k] *= np.linspace(0, 1, k)[:, None]; x[-k:] *= np.linspace(1, 0, k)[:, None]; parts.append(x)  # no clicks at the cuts
    lines = [{'text': l['text'], 'start': t + l['at'][0] - a, 'end': t + l['at'][1] - a} for l in s['lines']]
    if any(p['end'] > q['start'] for p, q in zip(lines, lines[1:])) or lines[0]['start'] < t or lines[-1]['end'] > t + d: sys.exit(f"{s['id']}: line times overlap or fall outside the scene")
    scenes.append({'id': s['id'], 'start': t, 'end': t + d, 'lines': lines}); t += d
sf.write(build / 'raw.wav', np.concatenate(parts), SR); master(build, cfg['audio']['lufs'])
size = (1080, 1920) if E.get('format') == 'short' else (cfg['video']['width'], cfg['video']['height'])
used = clips.prepare(ep, build, E['scenes'], scenes, size, cfg['video']['fps'])
(build / 'timing.json').write_text(json.dumps({'duration': t, 'ffmpeg': clips.FF, 'scenes': scenes, 'clips': used}, indent=1, ensure_ascii=False), 'utf-8')
def stamp(s): ms = round(s * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(build / 'captions.srt').write_text('\n'.join(f"{i}\n{stamp(l['start'])} --> {stamp(l['end'])}\n{l['text']}\n" for i, l in enumerate([l for s in scenes for l in s['lines']], 1)), 'utf-8')
print(f'total {t:.1f}s')
