"""Narration, timing and soundtrack for one episode.
usage: .venv/Scripts/python scripts/voice.py episodes/<name>
Each spoken line is voiced separately, so timings are exact and need no transcription.
To use your own voice, save one recording per scene as episodes/<name>/vo/<scene id>.wav (or .mp3).
Those scenes use your recording; line timings inside them are estimated from text length.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf, imageio_ffmpeg
from master import master

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
cfg = json.loads((ROOT / 'studio.config.json').read_text('utf-8'))
V, A = cfg['voice'], cfg['audio']
ep = Path(sys.argv[1]).resolve()
data = json.loads((ep / 'episode.json').read_text('utf-8'))
build = ep / 'build'; build.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
_k = None

def speak(text):
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(str(ROOT / 'models/kokoro-v1.0.onnx'), str(ROOT / 'models/voices-v1.0.bin'))
    a, sr = _k.create(text, voice=V['name'], speed=V['speed'], lang=V['lang'])
    assert sr == SR
    return np.asarray(a, np.float32).ravel()

def own(sid):
    for ext in ('wav', 'mp3', 'm4a'):
        p = ep / 'vo' / f'{sid}.{ext}'
        if p.exists():
            raw = subprocess.run([FF, '-loglevel', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            return np.frombuffer(raw, np.float32)
    if V['mode'] == 'own': sys.exit(f'Missing recording: vo/{sid}.wav')

chunks, scenes, t = [], [], 0.0
def add(a):
    global t
    chunks.append(a); t += len(a) / SR
def gap(s): add(np.zeros(int(s * SR), np.float32))

for s in data['scenes']:
    start, lines, rec = t, [], own(s['id'])
    gap(s.get('lead', 0.25))
    if rec is not None:
        n = [len(l['text']) for l in s['lines']]; t0, d = t, len(rec) / SR; done = 0
        for l, c in zip(s['lines'], n):
            lines.append({'text': l['text'], 'start': t0 + d * done / sum(n), 'end': t0 + d * (done + c) / sum(n)}); done += c
        add(rec)
    else:
        for l in s['lines']:
            a = speak(l.get('say', l['text'])); b = t; add(a)
            lines.append({'text': l['text'], 'start': b, 'end': t}); gap(V['line_gap'])
    gap(s.get('hold', V['scene_gap']))
    scenes.append({'id': s['id'], 'start': start, 'end': t, 'lines': lines})
    print(f"{s['id']:<14}{start:7.2f} - {t:7.2f}  {'own voice' if rec is not None else V['name']}", flush=True)

vo = np.concatenate(chunks); N = len(vo); mix = vo.copy()
if A['music']:  # original soft bed: slow minor chords, a low pulse, a whoosh on every scene change
    x = np.arange(N) / SR; bed = np.zeros(N); L = 8.0
    chords = [(110, 164.8, 220, 261.6), (87.3, 130.8, 220, 261.6), (98, 146.8, 196, 246.9), (82.4, 123.5, 196, 246.9)]
    for i in range(int(N / SR / L) + 1):
        a, b = int(i * L * SR), min(N, int((i + 1) * L * SR + SR))
        if a >= N: break
        u = x[a:b] - i * L; env = np.clip(u / 1.5, 0, 1) * np.clip((L + 1 - u) / 1.5, 0, 1)
        for f in chords[i % 4]: bed[a:b] += env * (np.sin(2*np.pi*f*u) + .4*np.sin(2*np.pi*f*1.004*u)) / 5
    beat = x % 1.0; bed += .5 * np.sin(2*np.pi*55*beat) * np.exp(-beat * 7)
    rng = np.random.default_rng(7); w = int(.45 * SR)
    noise = np.convolve(rng.standard_normal(w), np.ones(12) / 12, 'same') * np.hanning(w) * 1.6
    for s in scenes[1:]:
        a = max(0, int(s['start'] * SR) - w // 2); e = min(N, a + w); bed[a:e] += noise[:e - a]
    level = np.sqrt(np.convolve(vo**2, np.ones(2400) / 2400, 'same')) if N < 2_000_000 else np.sqrt(np.maximum(0, np.cumsum(vo.astype(np.float64)**2) - np.roll(np.cumsum(vo.astype(np.float64)**2), 2400)) / 2400)
    duck = 1 - .45 * np.clip(level / .05, 0, 1)
    fade = np.clip(x / 1, 0, 1) * np.clip((N / SR - x) / 2, 0, 1)
    mix = vo + (bed * duck * fade * A['music_gain']).astype(np.float32)
mix = mix / max(1.0, float(np.abs(mix).max()) / .97)
sf.write(build / 'raw.wav', mix, SR)
master(build, A['lufs'])
(build / 'timing.json').write_text(json.dumps({'duration': N / SR, 'ffmpeg': FF, 'scenes': scenes}, indent=1, ensure_ascii=False), 'utf-8')

def stamp(s): ms = round(s * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
srt = [l for s in scenes for l in s['lines']]
(build / 'captions.srt').write_text('\n'.join(f"{i}\n{stamp(l['start'])} --> {stamp(l['end'])}\n{l['text']}\n" for i, l in enumerate(srt, 1)), 'utf-8')
print(f'total {N / SR:.1f}s')
