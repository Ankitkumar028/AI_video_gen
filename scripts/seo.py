"""Check episodes/<name>/seo.json and, if nothing fails, write a paste-ready upload.md.
usage: .venv/Scripts/python scripts/seo.py episodes/<name> [--write]
Chapters name a scene id; their times come from build/timing.json.
A Short ("format": "short" in episode.json) has no chapters, and only Partner Program channels can upload its cover, so those checks are skipped.
"""
import json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")

ep = Path(sys.argv[1]).resolve(); s = json.loads((ep / 'seo.json').read_text('utf-8')); bad, warn = [], []
short = json.loads((ep / 'episode.json').read_text('utf-8')).get('format') == 'short'
timing = ep / 'build/timing.json'; chapters = ''
if short: pass
elif timing.exists():
    T = json.loads(timing.read_text('utf-8')); at = {x['id']: x['start'] for x in T['scenes']}; times = []
    for c in s.get('chapters', []):
        if c['scene'] not in at: bad.append(f"chapter scene not found: {c['scene']}"); continue
        n = int(at[c['scene']]); times.append(n); chapters += f"{n // 60}:{n % 60:02} {c['title']}\n"
    if times and times[0] != 0: bad.append('first chapter must start at 0:00')
    if 0 < len(times) < 3: bad.append('YouTube needs at least 3 chapters')
    if any(b - a < 10 for a, b in zip(times, times[1:] + [T['duration']])): bad.append('every chapter must be in order and last 10 seconds or more')
else: warn.append('no build/timing.json yet: chapters left out (run voice.py first)')
desc = '\n\n'.join(x for x in (s['opening'].strip(), chapters.strip(), s.get('body', '').strip(), ' '.join(s.get('hashtags', []))) if x)

key = s['primary_keyword'].lower(); words = key.split()
has = lambda text: all(w in text.lower() for w in words)
for t in s['titles']:
    if len(t) > 100: bad.append(f'title over 100 characters ({len(t)}): {t}')
    elif len(t) > 60: warn.append(f'title may be cut off on phones ({len(t)} characters): {t}')
    if re.search(r'[<>]', t): bad.append(f'title contains < or >: {t}')
    if sum(len(w) > 3 and w.isupper() for w in re.findall(r'[A-Za-z]+', t)) > 1: warn.append(f'too many ALL CAPS words: {t}')
if not 1 <= len(s['titles']) <= 3: bad.append('give 1 to 3 titles (YouTube tests up to 3)')
if not has(s['titles'][0]): warn.append(f'main title does not contain the primary keyword "{key}"')
if not has(s['opening'][:200]): warn.append('primary keyword is missing from the first 200 characters of the description')
if len(desc) > 5000: bad.append(f'description is {len(desc)} characters (limit 5000)')
if re.search(r'[<>]', desc): bad.append('description contains < or >')
if re.search(r'(?im)^tags?:', desc): bad.append('tags belong in the tags box, not the description (YouTube treats excess tags there as spam)')
tags = ', '.join(s.get('tags', []))
if len(tags) > 500: bad.append(f'tags are {len(tags)} characters (limit 500)')
if len(s.get('hashtags', [])) > 3: warn.append('more than 3 hashtags: keep the best 3')
if short:
    if s.get('chapters'): warn.append('Shorts do not show chapters: remove them')
else:
    if len(s.get('thumbnail_text', '').split()) > 3: warn.append('thumbnail text is over 3 words: one big object plus 3 words or fewer reads best on a phone')
    thumbs = list((ep / 'out').glob('thumbnail*.jpg')) if (ep / 'out').exists() else []
    if len(thumbs) < 2: warn.append(f'{len(thumbs)} thumbnail(s) in out/: make 2 or 3 different ideas for Test & Compare')
if not s.get('promise'): bad.append('"promise" is empty: say what the title promises and where the video delivers it')
for x in bad: print('FAIL ', x)
for x in warn: print('check', x)
print(f"{len(bad)} failed, {len(warn)} to check; title {len(s['titles'][0])}/100, description {len(desc)}/5000, tags {len(tags)}/500")
if bad: sys.exit(1)
if '--write' in sys.argv:
    b = lambda x: f'```text\n{x}\n```\n'
    (ep / 'upload.md').write_text('# Upload kit\n\nFiles: ' + ('`out/` video; cover: upload `out/thumbnail*.jpg` in YouTube Studio if the channel is in the Partner Program, otherwise pick a frame in the YouTube app' if short else '`out/` video and thumbnail') + ', `build/captions.srt` (upload as "With timing").\n\n## Title (paste one only)\n' + '\n'.join(b(t) for t in s['titles'])
        + '\n## Description\n' + b(desc) + '\n## Tags box\n' + b(tags) + '\n## Settings\n' + '\n'.join(f'- {k}: {v}' for k, v in s.get('settings', {}).items())
        + '\n\n## Pinned comment\n' + b(s.get('pinned_comment', '')), 'utf-8', newline='\n'); print('wrote', ep / 'upload.md')
