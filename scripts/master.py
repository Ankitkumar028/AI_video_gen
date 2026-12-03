"""Bring build/raw.wav to the target loudness -> build/mix.wav. usage: .venv/Scripts/python scripts/master.py episodes/<name>"""
import json, re, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()

def loudness(p):
    err = subprocess.run([FF, '-hide_banner', '-i', str(p), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace', check=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])

def master(build, target):
    raw, mix = build / 'raw.wav', build / 'mix.wav'; gain = target - loudness(raw)
    for _ in range(3):  # the limiter eats a little level, so correct and repeat
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(raw), '-af', f'aresample=96000,volume={gain}dB,alimiter=limit=0.66:level=false', '-ar', '48000', '-ac', '2', str(mix)], check=True)
        got = loudness(mix)
        if abs(got - target) < .3: break
        gain += target - got
    print(f'loudness {got:.1f} LUFS (target {target})')

if __name__ == '__main__':
    root = Path(__file__).resolve().parent.parent
    master(Path(sys.argv[1]).resolve() / 'build', json.loads((root / 'studio.config.json').read_text('utf-8'))['audio']['lufs'])
