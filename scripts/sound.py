"""Original sound design, synthesised with numpy (no samples): a suspense drone, heartbeat, clock ticks and short effects.
Used by voice.py when episode.json has "style": {"score": "suspense"}."""
import numpy as np

SR = 24000
rng = np.random.default_rng(11)

def _t(sec): return np.arange(int(sec * SR)) / SR
def _lp(x, n): return np.convolve(x, np.ones(n) / n, 'same')  # rough low-pass
def _noise(sec): return rng.standard_normal(int(sec * SR))

def boom():  # sub drop with a dark noise burst
    x = _t(1.6); f = 62 * np.exp(-x * 2.4) + 30
    return .95 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.4) + .5 * _lp(_noise(1.6), 30) * np.exp(-x * 10)

def ping():  # phone notification: two bright notes
    out = np.zeros(int(.6 * SR))
    for i, f in enumerate((1318.5, 1760)):
        x = _t(.4); a = int(i * .09 * SR); tone = (np.sin(2 * np.pi * f * x) + .3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 11)
        out[a:a + len(x)] += tone[:len(out) - a]
    return .45 * out

def debit():  # money leaving: a falling two-note alert and a soft click
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate((987.8, 659.3)):
        x = _t(.35); a = int(i * .16 * SR); out[a:a + len(x)] += np.sin(2 * np.pi * f * x) * np.exp(-x * 7)
    out[:240] += _noise(.01) * np.linspace(1, 0, 240) * .6
    return .5 * out

def riser(sec=1.6):  # tension that ends exactly where it is placed
    x = _t(sec); u = x / sec; f = 180 + 900 * u ** 2
    return (.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * (_noise(sec) - _lp(_noise(sec), 4))) * u ** 2.2 * .6

def ring():  # an old-style phone ring: two bursts
    x = _t(2.0); gate = ((x % 1.0) < .4) | (((x % 1.0) > .55) & ((x % 1.0) < .95))
    return .28 * (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * gate * (1 + .5 * np.sign(np.sin(2 * np.pi * 20 * x))) / 1.5

def whoosh():
    w = int(.45 * SR); return np.convolve(rng.standard_normal(w), np.ones(12) / 12, 'same') * np.hanning(w) * 1.4

def tick():
    x = _t(.03); return .5 * np.sin(2 * np.pi * 2200 * x) * np.exp(-x * 220)

def typing():
    out = np.zeros(int(.7 * SR))
    for k in range(8):
        a = int((k * .08 + rng.uniform(0, .03)) * SR); c = tick()[:len(out) - a] * rng.uniform(.5, 1); out[a:a + len(c)] += c
    return out

def glitch():
    x = _noise(.3); x = np.round(x * 3) / 3; gate = (np.arange(len(x)) // 900) % 2
    return .35 * x * gate * np.linspace(1, .2, len(x))

FX = {'boom': boom, 'ping': ping, 'debit': debit, 'riser': riser, 'ring': ring, 'whoosh': whoosh, 'tick': tick, 'type': typing, 'glitch': glitch}

def drone(N):  # low fifth with slow movement, plus rumble
    x = np.arange(N) / SR; lfo = .65 + .35 * np.sin(2 * np.pi * x / 7.0)
    tone = sum(np.sin(2 * np.pi * f * x + p) for f, p in ((55, 0), (55.4, 1), (82.4, 2), (110.3, .5))) / 4
    dis = .25 * np.sin(2 * np.pi * 116.5 * x) * (.5 + .5 * np.sin(2 * np.pi * x / 11.0))  # a minor second that comes and goes
    return (tone + dis) * lfo + .25 * _lp(rng.standard_normal(N), 60)

def heartbeat(N, bpm=72):
    out = np.zeros(N); per = 60 / bpm; x = _t(.25); thump = np.sin(2 * np.pi * 48 * x) * np.exp(-x * 18)
    for b in np.arange(0, N / SR, per):
        for off, g in ((0, 1), (.26, .7)):
            a = int((b + off) * SR); c = thump[:max(0, N - a)] * g; out[a:a + len(c)] += c
    return out

def ticks(N):
    out = np.zeros(N); c = tick()
    for k, b in enumerate(np.arange(0, N / SR, .5)):
        a = int(b * SR); s = c[:max(0, N - a)] * (1 if k % 2 else .6); out[a:a + len(s)] += s
    return out

def score(N, scenes, src, hits, style, vo):
    """scenes: timing scenes; src: episode scenes; hits: [(time, kind)]. Returns the music+effects track, length N."""
    x = np.arange(N) / SR; bed = np.zeros(N); lvl = np.zeros(N); pul = np.zeros(N); tk = np.zeros(N)
    for ts, d in zip(scenes, src):
        a, b = int(ts['start'] * SR), min(N, int(ts['end'] * SR))
        lvl[a:b] = 0 if d.get('silence') else d.get('bed', style.get('bed', .8)); pul[a:b] = 1 if d.get('pulse') else 0; tk[a:b] = 1 if d.get('tick') else 0
    sm = lambda v: np.convolve(v, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
    dr = drone(N)
    if style.get('air'):  # phone speakers play almost nothing under 200 Hz: add the drone's overtones at 220-1200 Hz
        F = np.fft.rfft(np.tanh(5 * dr / (np.abs(dr).max() + 1e-9))); q = np.fft.rfftfreq(N, 1 / SR); F[(q < 220) | (q > 1200)] = 0
        a = np.fft.irfft(F, N); dr = dr + style['air'] * a * np.sqrt(np.mean(dr ** 2) / (np.mean(a ** 2) + 1e-12))
    bed = dr * sm(lvl) + .9 * heartbeat(N) * sm(pul) + .6 * ticks(N) * tk
    level = np.sqrt(np.convolve(vo ** 2, np.ones(2400) / 2400, 'same')); bed *= 1 - .4 * np.clip(level / .05, 0, 1)
    bed *= np.clip(x / .3, 0, 1) * np.clip((N / SR - x) / 1.5, 0, 1)
    fx = np.zeros(N)
    for t, kind in hits:
        if kind not in FX: continue  # visual-only hits such as "flash"
        s = FX[kind](); a = int(t * SR) - (len(s) if kind == 'riser' else 0)
        if kind == 'whoosh': a -= len(s) // 2
        a0 = max(0, a); s = s[a0 - a:][:N - a0]; fx[a0:a0 + len(s)] += s
    return bed * style.get('music_gain', .16) + fx * style.get('fx_gain', .55)
