"""Microsoft neural voices through edge-tts (needs internet, no key). voice.py uses it for any voice whose name ends in "Neural".
The mood of a line sets its rate and pitch: "mood": "hook" | "serious" | "calm" on a line or a scene. Unmarked: the first scene is hook, the rest calm.
Audio is kept in build/tts, so a rerun with the same words is quick, works offline and keeps exactly the same timing.
"""
import asyncio, hashlib, subprocess
import numpy as np, imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
MOODS = {'hook': (10, 4), 'serious': (-5, -3), 'calm': (0, 0)}  # rate %, pitch Hz

def is_edge(name): return name.endswith('Neural')

def mood(scene, line, first):
    m = line.get('mood', scene.get('mood', 'hook' if first else 'calm'))
    if m not in MOODS: raise SystemExit(f"{scene['id']}: mood \"{m}\" is not one of {', '.join(MOODS)}")
    return m

def job(folder, text, voice, m, speed):
    rate, pitch = MOODS[m]; rate = round((speed * (1 + rate / 100) - 1) * 100)
    key = hashlib.sha1(f'{voice}|{rate}|{pitch}|{text}'.encode()).hexdigest()[:16]
    return folder / f'{key}.mp3', text, voice, f'{rate:+d}%', f'{pitch:+d}Hz'

def fetch(jobs):
    """Downloads whatever is not in the cache, four at a time."""
    import edge_tts
    todo = {j[0]: j for j in jobs if not j[0].exists()}.values()
    async def one(j, gate):
        path, text, voice, rate, pitch = j; part = path.with_suffix('.part')
        async with gate:
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(part)); part.replace(path); return
                except Exception as e:
                    if attempt == 2: raise SystemExit(f'edge-tts failed for "{text[:40]}...": {e}. Check the internet connection and run again; finished lines are kept.')
                    await asyncio.sleep(1 + attempt)
    async def go():
        gate = asyncio.Semaphore(4); await asyncio.gather(*(one(j, gate) for j in todo))
    if todo: next(iter(todo))[0].parent.mkdir(parents=True, exist_ok=True); asyncio.run(go())

def read(path, sr):
    """The line without the silence edge-tts adds around it, so pauses are exactly the ones we set."""
    raw = subprocess.run([FF, '-loglevel', 'error', '-i', str(path), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).copy(); loud = np.flatnonzero(np.abs(a) > .008)
    if not len(loud): raise SystemExit(f'{path.name}: edge-tts returned silence')
    return a[max(0, loud[0] - int(.02 * sr)):loud[-1] + int(.06 * sr)]

def export(a, sr, path):
    path.parent.mkdir(exist_ok=True)
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '128k', str(path)], input=a.astype(np.float32).tobytes(), check=True)
