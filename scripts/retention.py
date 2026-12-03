"""Pacing check before rendering. usage: .venv/Scripts/python scripts/retention.py episodes/<name>
The limits are our own rules of thumb. YouTube reports the share of viewers still watching at 0:30 as "Intro".
"""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ep = Path(sys.argv[1]).resolve(); T = json.loads((ep / 'build/timing.json').read_text('utf-8')); E = json.loads((ep / 'episode.json').read_text('utf-8'))
S, D = T['scenes'], T['duration']; lines = [l for s in S for l in s['lines']]; words = sum(len(l['text'].split()) for l in lines); todo = []
wpm = words / (sum(l['end'] - l['start'] for l in lines) / 60)
def rule(ok, text): todo.append(text) if not ok else None
rule(lines[0]['start'] <= 1, f"first words start at {lines[0]['start']:.1f}s: start within 1s")
rule(sum(l['start'] < 30 for l in lines) >= 6, 'fewer than 6 spoken lines in the first 30s: tighten the opening')
rule(sum(s['start'] < 30 for s in S) >= 3, f"only {sum(s['start'] < 30 for s in S)} scenes start in the first 30s: aim for 3 or more")
rule(S[0]['end'] <= 15, f"first scene lasts {S[0]['end']:.0f}s: split it or add a visual change before 0:15")
for s in S[1:]: rule(s['end'] - s['start'] <= 20, f"scene {s['id']} at {int(s['start'])//60}:{int(s['start'])%60:02} lasts {s['end'] - s['start']:.0f}s: split it or add a new visual")
for l in lines: rule(len(l['text'].split()) <= 20, f"long line ({len(l['text'].split())} words): {l['text'][:60]}...")
rule(140 <= wpm <= 190, f'speaking pace is {wpm:.0f} words a minute: aim for 140 to 190')
builtin = {'title', 'statement', 'counter', 'bars', 'list'}; own = sum(x['type'] not in builtin for x in E['scenes']) / len(E['scenes'])
rule(own >= .5, f'{own:.0%} of scenes are original drawings: the studio rule is at least 50%')
print(f'{D:.0f}s, {len(S)} scenes, {wpm:.0f} words a minute, {own:.0%} original drawings')
for x in todo: print('improve:', x)
print(f'{len(todo)} things to improve' if todo else 'pacing looks good')
