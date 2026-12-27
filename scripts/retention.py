"""Pacing check before rendering. usage: .venv/Scripts/python scripts/retention.py episodes/<name>
The limits are our own rules of thumb. YouTube reports the share of viewers still watching at 0:30 as "Intro".
A Short ("format": "short") gets tighter limits, because Shorts viewers decide whether to swipe within a second or two:
the hook ends within 3 seconds, no pause over 1.2 s, and script.md lists 10 or more hooks under "## Hooks"
(from Kreator Iyan, "Stop Uploading Daily Shorts", 4 Oct 2026; one creator's advice).
"""
import json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ep = Path(sys.argv[1]).resolve(); T = json.loads((ep / 'build/timing.json').read_text('utf-8')); E = json.loads((ep / 'episode.json').read_text('utf-8'))
S, D = T['scenes'], T['duration']; lines = [l for s in S for l in s['lines']]; words = sum(len(l['text'].split()) for l in lines); todo = []
wpm = words / (sum(l['end'] - l['start'] for l in lines) / 60)
def rule(ok, text): todo.append(text) if not ok else None
nums = lambda t: len(re.findall(r'\d[\d,.]*%?|₹|percent', t))
early = sum(nums(l['text']) for l in lines if l['start'] < 30)
short = E.get('format') == 'short'
if short:
    rule(D <= 180, f'{D:.0f}s is too long for a Short (YouTube allows up to 3 minutes)')
    rule(len(lines[0]['text'].split()) <= 10, 'first line is over 10 words: a Short needs its hook in one breath')
    rule(lines[0]['start'] <= .5, f"first words start at {lines[0]['start']:.1f}s: start within 0.5s in a Short")
    rule(lines[0]['end'] <= 3, f"the hook ends at {lines[0]['end']:.1f}s: finish it within 3 seconds")
    gaps = [(b['start'] - a['end'], b) for a, b in zip(lines, lines[1:])]
    for g, b in gaps: rule(g <= 1.2, f"{g:.1f}s of silence before \"{b['text'][:30]}...\": no dead second in a Short (keep pauses under 1.2s)")
    sc = ep / 'script.md'; hooks = re.search(r'^## Hooks\s*\n(.*?)(?=^## |\Z)', sc.read_text('utf-8'), re.M | re.S) if sc.exists() else None
    n_hooks = len(re.findall(r'^\s*(?:\d+[.)]|[-*])\s+\S', hooks.group(1), re.M)) if hooks else 0
    rule(n_hooks >= 10, f'script.md has {n_hooks} hook options under "## Hooks": write the script first, then 10 or more hooks, and pick one')
    for x in S: rule(x['end'] - x['start'] <= 8, f"scene {x['id']} lasts {x['end'] - x['start']:.0f}s: change the picture at least every 8s in a Short")
rule(early <= 2, f'{early} numbers in the first 30s: say the core claim first, keep 1 or 2 numbers there and move the rest later')
if not short: rule(len(lines[0]['text'].split()) <= 15, 'first line is over 15 words: make it one short, concrete sentence')
if not short: rule(lines[0]['start'] <= 1, f"first words start at {lines[0]['start']:.1f}s: start within 1s")
if not short: rule(sum(l['start'] < 30 for l in lines) >= 6, 'fewer than 6 spoken lines in the first 30s: tighten the opening')
if not short: rule(sum(s['start'] < 30 for s in S) >= 3, f"only {sum(s['start'] < 30 for s in S)} scenes start in the first 30s: aim for 3 or more")
if not short: rule(S[0]['end'] <= 15, f"first scene lasts {S[0]['end']:.0f}s: split it or add a visual change before 0:15")
for s in ([] if short else S[1:]): rule(s['end'] - s['start'] <= 20, f"scene {s['id']} at {int(s['start'])//60}:{int(s['start'])%60:02} lasts {s['end'] - s['start']:.0f}s: split it or add a new visual")
for l in lines: rule(len(l['text'].split()) <= 20, f"long line ({len(l['text'].split())} words): {l['text'][:60]}...")
lo, hi = (150, 210) if short else (140, 190)
rule(lo <= wpm <= hi, f'speaking pace is {wpm:.0f} words a minute: aim for {lo} to {hi}')
builtin = {'title', 'statement', 'counter', 'bars', 'list'}; own = sum(x['type'] not in builtin for x in E['scenes']) / len(E['scenes'])
rule(own >= .5, f'{own:.0%} of scenes are original drawings: the studio rule is at least 50%')
print(f'{D:.0f}s, {len(S)} scenes, {wpm:.0f} words a minute, {own:.0%} original drawings')
for x in todo: print('improve:', x)
print(f'{len(todo)} things to improve' if todo else 'pacing looks good')
