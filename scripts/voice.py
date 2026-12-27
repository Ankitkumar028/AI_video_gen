"""Narration, timing and soundtrack for one episode.
usage: .venv/Scripts/python scripts/voice.py episodes/<name>
Each spoken line is voiced separately, so timings are exact and need no transcription.
Own voice, either way (wav, mp3 or m4a):
- one recording of the whole script: episodes/<name>/vo/full.m4a. Pause about half a second between lines;
  the pauses are found and used as line boundaries, so check the printed timings.
- one recording per scene: episodes/<name>/vo/<scene id>.m4a. Line timings inside it are estimated from text length.
AI voice speed and pauses can be set per episode with "speed", "line_gap" and "lead" in episode.json (a Short reads faster, with shorter pauses).
An episode can use another AI voice with "voice": {"name": "hm_omega", "lang": "hi"} in episode.json (Hindi voices: hf_alpha, hf_beta, hm_omega, hm_psi).
A voice whose name ends in "Neural" (en-IN-PrabhatNeural, the default) is read by edge-tts, with rate and pitch set by "mood" (see scripts/edge.py);
other names use the local Kokoro model. Every AI-voiced scene is also saved as episodes/<name>/vo/01_vo.mp3, 02_vo.mp3...
Voice modulation (AI voice):
- episode "voice": {"pitch": 0.94} lowers the narrator without slowing it; "room": true adds a little echo.
- per line: "speed" (slow, low lines for tension; quicker for relief), "pause" (silence in seconds before the line, e.g. before a reveal),
  "voice" (a second speaker, e.g. the scammer), "fx": "phone" (sounds like a phone call).
Scene sounds come from the Gemini clips and the user's sfx/ folder (scripts/sfx.py), lowered under the voice by ffmpeg.
"synth_fx": true in "style" uses the generated effects of scripts/sound.py instead.
Sound design: "style": {"score": "suspense"} replaces the soft bed with a low drone. Per scene: "bed" (0-1 drone level), "silence": true,
"pulse": true (heartbeat), "tick": true (clock), and "hits" (see engine/stage.js) for booms, pings, bank-debit tones, risers, phone rings and more.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf, imageio_ffmpeg
from master import master
import clips, edge, sfx

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
cfg = json.loads((ROOT / 'studio.config.json').read_text('utf-8'))
V, A = cfg['voice'], cfg['audio']
ep = Path(sys.argv[1]).resolve()
data = json.loads((ep / 'episode.json').read_text('utf-8'))
V = {**V, **data.get('voice', {})}  # an episode may use its own AI voice, e.g. {"name": "hm_omega", "lang": "hi"}
build = ep / 'build'; build.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
_k = None

def speak(text, l=None):
    global _k
    l = l or {}
    if 'job' in l: return ffx(edge.read(l['job'][0], SR), line_fx(l))
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(str(ROOT / 'models/kokoro-v1.0.onnx'), str(ROOT / 'models/voices-v1.0.bin'))
    a, sr = _k.create(text, voice=l.get('voice', V['name']), speed=l.get('speed', data.get('speed', V['speed'])), lang=l.get('lang', V['lang']))
    assert sr == SR
    return ffx(np.asarray(a, np.float32).ravel(), line_fx(l))

def ffx(a, chain):
    if not chain: return a
    r = subprocess.run([FF, '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', chain, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'],
                       input=a.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()

def line_fx(l):
    c, p = [], l.get('pitch', None if 'voice' in l else V.get('pitch'))  # the narrator's pitch, unless a second speaker
    if p and p != 1: c.append(f'asetrate={int(SR * p)},aresample={SR},atempo={1 / p:.4f}')
    if l.get('fx') == 'phone': c += ['highpass=f=320', 'lowpass=f=3300', 'acompressor=threshold=0.08:ratio=6:makeup=4']
    elif V.get('room'): c.append('aecho=0.8:0.6:45|90:0.14|0.08')
    return ','.join(c)

def load(name):
    for ext in ('wav', 'mp3', 'm4a'):
        p = ep / 'vo' / f'{name}.{ext}'
        if p.exists():
            raw = subprocess.run([FF, '-loglevel', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            return np.frombuffer(raw, np.float32).copy()

def own(sid):
    a = load(sid)
    if a is None and V['mode'] == 'own': sys.exit(f'Missing recording: vo/{sid}.m4a (or vo/full.m4a for the whole script)')
    return a

def split_full(a, texts):
    """Line (start, end) seconds in one recording. Picks pauses so each line's length best matches its share of the text,
    preferring longer pauses; a pause inside a sentence (after "Ruko.") is then not mistaken for the end of a line."""
    n, hop = len(texts), int(.02 * SR); e = np.sqrt(np.convolve(a**2, np.ones(hop) / hop, 'same')[::hop] + 1e-12)
    loud = e > max(np.percentile(e, 95) * .06, 1e-4); idx = np.flatnonzero(loud)
    if len(idx) == 0: sys.exit('vo/full: no speech found')
    first, last = idx[0], idx[-1] + 1; runs, i = [], first
    while i < last:
        if not loud[i]:
            j = i
            while j < last and not loud[j]: j += 1
            if j - i >= 6: runs.append((i, j))  # 0.12 s or longer
            i = j
        else: i += 1
    if len(runs) < n - 1:
        print(f'WARNING: found {len(runs) + 1} spoken parts for {n} lines; leave a clear pause between lines and record again', flush=True)
        w = np.cumsum([0] + [len(t) for t in texts]) / sum(len(t) for t in texts)
        return [((first + (last - first) * w[k]) * .02, (first + (last - first) * w[k + 1]) * .02) for k in range(n)]
    share = np.array([len(t) + 8 for t in texts], float); share /= share.sum()
    speech = last - first - sum(j - i for i, j in runs)
    m, INF = len(runs), float('inf')
    def seg(k, a0, b0):  # cost of line k spanning from frame a0 to b0
        exp = share[k] * speech; return ((b0 - a0 - exp) / exp) ** 2
    starts = [first] + [j for _, j in runs]; ends = [i for i, _ in runs] + [last]
    # best[k][r]: lines 0..k placed, line k ends at pause r (r == m: end of recording)
    best = [[INF] * (m + 1) for _ in range(n)]; prev = [[-1] * (m + 1) for _ in range(n)]
    for r in range(m + 1): best[0][r] = seg(0, first, ends[r]) - (0 if r == m else .02 * (runs[r][1] - runs[r][0]))
    for k in range(1, n):
        for r in range(k, m + 1):
            for q in range(k - 1, r):
                c = best[k - 1][q] + seg(k, starts[q + 1], ends[r]) - (0 if r == m else .02 * (runs[r][1] - runs[r][0]))
                if c < best[k][r]: best[k][r], prev[k][r] = c, q
    cut, r = [], m
    for k in range(n - 1, -1, -1): cut.append(r); r = prev[k][r]
    cut = cut[::-1]; out, s0 = [], first
    for r in cut: out.append((s0 * .02, ends[r] * .02)); s0 = starts[r + 1] if r < m else last
    return out

FULL = load('full')

chunks, scenes, t, SRC = [], [], 0.0, data['scenes']
if FULL is not None:  # one recording: lines come from its pauses, scenes follow the script order
    all_lines = [l for s in data['scenes'] for l in s['lines']]; parts = split_full(FULL, [l['text'] for l in all_lines])
    while len(parts) < len(all_lines): parts.append(parts[-1])
    lead = .3; trim = max(0, int((parts[0][0] - lead) * SR)); FULL = FULL[trim:]; off = trim / SR
    rate = [(e - b) / max(1, len(l['text'])) for (b, e), l in zip(parts, all_lines)]; med = float(np.median(rate))
    k = 0
    for s in data['scenes']:
        lines = []
        for l in s['lines']:
            b, e = parts[k]; k += 1; lines.append({'text': l['text'], 'start': b - off, 'end': e - off})
            if not med / 2.2 < rate[k - 1] < med * 2.2: print(f'  check line {k}: its length does not match its text; a pause may be missing or extra', flush=True)
        scenes.append({'id': s['id'], 'start': lines[0]['start'] - .15 if scenes else 0.0, 'end': 0, 'lines': lines})
    for a, b in zip(scenes, scenes[1:]): a['end'] = b['start']
    tail = int(.8 * SR); chunks = [FULL, np.zeros(tail, np.float32)]; t = len(FULL) / SR + .8; scenes[-1]['end'] = t
    for s in scenes: print(f"{s['id']:<14}{s['start']:7.2f} - {s['end']:7.2f}  own voice (full)", flush=True)
    data['scenes'] = []  # nothing left for the per-scene loop below
def add(a):
    global t
    chunks.append(a); t += len(a) / SR
def gap(s): add(np.zeros(int(s * SR), np.float32))

todo = []
for n, s in enumerate(data['scenes']):  # fetch every edge-tts line first, together
    for l in s['lines']:
        name = l.get('voice', V['name'])
        if edge.is_edge(name) and load(s['id']) is None:
            l['job'] = edge.job(build / 'tts', l.get('say', l['text']), name, edge.mood(s, l, n == 0), l.get('speed', data.get('speed', V['speed']))); todo.append(l['job'])
if todo: edge.fetch(todo)
for n, s in enumerate(data['scenes'], 1):
    start, lines, rec = t, [], own(s['id'])
    gap(s.get('lead', data.get('lead', 0.25)))
    if rec is not None:
        size = [len(l['text']) for l in s['lines']]; t0, d = t, len(rec) / SR; done = 0
        for l, c in zip(s['lines'], size):
            lines.append({'text': l['text'], 'start': t0 + d * done / sum(size), 'end': t0 + d * (done + c) / sum(size)}); done += c
        add(rec)
    else:
        first = len(chunks)
        for l in s['lines']:
            if l.get('pause'): gap(l['pause'])
            a = speak(l.get('say', l['text']), l); b = t; add(a)
            lines.append({'text': l['text'], 'start': b, 'end': t}); gap(data.get('line_gap', V['line_gap']))
        edge.export(np.concatenate(chunks[first:]), SR, ep / 'vo' / f'{n:02}_vo.mp3')
    gap(s.get('hold', V['scene_gap']))
    scenes.append({'id': s['id'], 'start': start, 'end': t, 'lines': lines})
    print(f"{s['id']:<14}{start:7.2f} - {t:7.2f}  {'own voice' if rec is not None else V['name']}", flush=True)

vo = np.concatenate(chunks); N = len(vo); mix = vo.copy()
ST = data.get('style', {}); SYNTH = ST.get('synth_fx', A.get('synth_fx', False))
if A['music'] and ST.get('score') != 'suspense':  # original soft bed: slow minor chords, a low pulse, a whoosh on every scene change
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
if ST.get('score') == 'suspense' and data['scenes']:  # drone, heartbeat, ticks and effects from scripts/sound.py
    import sound
    CUTFX = {'whip': 'whoosh', 'zoom': 'whoosh', 'glitch': 'glitch', 'flash': 'boom'}
    hits = [(ts['start'] + .05, CUTFX[d.get('cut', ST.get('cut'))]) for k, (ts, d) in enumerate(zip(scenes, data['scenes'])) if k and d.get('cut', ST.get('cut')) in CUTFX]
    for ts, d in zip(scenes, data['scenes']):
        for h in d.get('hits', []):
            base = ts['lines'][h['line']]['start'] if 'line' in h and h['line'] < len(ts['lines']) else ts['start']
            hits.append((base + h.get('at', 0), h.get('kind', 'boom')))
    quiet = data['scenes'] if SYNTH else [{k: v for k, v in d.items() if k not in ('pulse', 'tick')} for d in data['scenes']]  # drone only
    mix = vo + sound.score(N, scenes, quiet, hits if SYNTH else [], ST, vo).astype(np.float32)
CL = cfg.get('clips', {})
stem = clips.sound(ep, SRC, scenes, N, SR, CL.get('gain', .35))  # sound that came with the Gemini clips
if not SYNTH: stem = stem + sfx.track(N, SR, SRC, scenes, ST, A.get('sfx_gain', .4))
if stem.any(): mix = mix + sfx.duck(stem, vo, SR, build)
mix = mix / max(1.0, float(np.abs(mix).max()) / .97)
sf.write(build / 'raw.wav', mix, SR)
master(build, A['lufs'])
size = (1080, 1920) if data.get('format') == 'short' else (cfg['video']['width'], cfg['video']['height'])
used = clips.prepare(ep, build, SRC, scenes, size, cfg['video']['fps'])
(build / 'timing.json').write_text(json.dumps({'duration': N / SR, 'ffmpeg': FF, 'scenes': scenes, 'clips': used}, indent=1, ensure_ascii=False), 'utf-8')

def stamp(s): ms = round(s * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
srt = [l for s in scenes for l in s['lines']]
(build / 'captions.srt').write_text('\n'.join(f"{i}\n{stamp(l['start'])} --> {stamp(l['end'])}\n{l['text']}\n" for i, l in enumerate(srt, 1)), 'utf-8')
print(f'total {N / SR:.1f}s')
