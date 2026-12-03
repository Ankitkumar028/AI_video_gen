"""Contact sheet of the check stills. usage: .venv/Scripts/python scripts/sheet.py episodes/<name>"""
import subprocess, sys, tempfile
from pathlib import Path
import imageio_ffmpeg
ep = Path(sys.argv[1]).resolve(); files = sorted((ep / 'build/stills').glob('*.jpg'))
with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False, encoding='utf-8') as f: f.writelines(f"file '{p.as_posix()}'\n" for p in files)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f.name, '-vf', f'scale=800:-1,tile=2x{(len(files) + 1) // 2}', '-frames:v', '1', str(ep / 'build/sheet.jpg')], check=True)
Path(f.name).unlink(); print(ep / 'build/sheet.jpg')
