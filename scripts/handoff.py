"""Paste-ready work orders for ChatGPT (images) and Gemini (clips, final review), and a list of what is still missing.
usage: .venv/Scripts/python scripts/handoff.py episodes/<name>     (after voice.py, so clip lengths match the narration)
Reads "clip" on each scene, and "visual_style" and "thumb_art" in episode.json. Writes episodes/<name>/handoff.md.
"""
import json, re, sys
from pathlib import Path
from clips import find
import sfx
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
ep = Path(sys.argv[1]).resolve(); E = json.loads((ep / 'episode.json').read_text('utf-8')); C = json.loads((ROOT / 'studio.config.json').read_text('utf-8'))['clips']
tf = ep / 'build/timing.json'
if not tf.exists(): sys.exit('Run voice.py first: clip lengths come from the narration')
T = {s['id']: s for s in json.loads(tf.read_text('utf-8'))['scenes']}
short = E.get('format') == 'short'; shape = 'vertical 9:16' if short else 'landscape 16:9'; lo, hi = C['seconds']; cap = C['max_short' if short else 'max_long']
jobs, fail, warn = [], [], []
for n, s in enumerate(E['scenes'], 1):
    c = s.get('clip')
    if not c: continue
    if s['id'] not in T: sys.exit(f"{s['id']} is not in build/timing.json: run voice.py again")
    need = T[s['id']]['end'] - T[s['id']]['start']
    for k in ('id', 'frame', 'motion'):
        if not c.get(k): fail.append(f"{s['id']}: clip needs \"{k}\"")
    if c.get('id') and c['id'] != f'{n:02}': fail.append(f"{s['id']}: this is scene {n}, so its clip id must be \"{n:02}\" (files, voice and cues share one number)")
    if need > hi: fail.append(f"{s['id']}: the scene lasts {need:.1f}s but a Gemini clip is {hi}s at most: split the scene")
    if re.search(r'\b(text|caption|title|logo|sign|subtitle)s? (saying|reading|that says)\b', c.get('frame', '') + c.get('motion', ''), re.I): warn.append(f"{s['id']}: asks for written words; draw them in code instead")
    jobs.append((s, c, need, max(lo, min(hi, int(need + 1)))))
ids = [c.get('id') for _, c, _, _ in jobs]
if len(set(ids)) < len(ids): fail.append('two scenes use the same clip id')
if jobs and not E.get('visual_style'): fail.append('episode.json needs "visual_style": one or two sentences on light, colour, lens and mood, shared by every image')
if len(jobs) > cap: warn.append(f'{len(jobs)} clips; the budget is {cap}. Turn the least important into drawings')
for x in fail: print('FAIL', x)
for x in warn: print('check', x)
if fail: sys.exit(1)

SOUNDS = {'boom': 'deep bass hit', 'ping': 'phone notification', 'debit': 'falling two-note bank alert', 'riser': 'rising tension', 'ring': 'phone ringing', 'whoosh': 'whoosh', 'tick': 'clock tick', 'type': 'typing', 'glitch': 'digital glitch'}
CUTS = {'whip': 'whoosh', 'zoom': 'whoosh', 'glitch': 'digital glitch', 'flash': 'deep bass hit'}
A = json.loads((ROOT / 'studio.config.json').read_text('utf-8'))['audio']; SYNTH = E.get('style', {}).get('synth_fx', A.get('synth_fx', False))
EV = sfx.events(E['scenes'], [T.get(s['id'], {'start': 0, 'end': 0, 'lines': []}) for s in E['scenes']], E.get('style', {}))
def cue(n, s):
    st, out = E.get('style', {}), [s['cue']] if s.get('cue') else []
    if s.get('clip', {}).get('sound'): out.append('clip: ' + s['clip']['sound'])
    if not SYNTH: out += [f'{name} (sfx folder)' for i, _, name, _ in EV if i == n - 1 and sfx.local(name)]
    if st.get('score') == 'suspense' and not SYNTH: out.append('silence under the voice' if s.get('silence') else 'low drone')
    elif st.get('score') == 'suspense':
        if n > 1 and s.get('cut', st.get('cut')) in CUTS: out.append(CUTS[s.get('cut', st.get('cut'))] + ' on the cut')
        out += [SOUNDS[h.get('kind', 'boom')] for h in s.get('hits', []) if h.get('kind', 'boom') in SOUNDS]
        out += [w for k, w in (('pulse', 'heartbeat'), ('tick', 'ticking clock')) if s.get(k)]
        out.append('silence under the voice' if s.get('silence') else 'low drone')
    else: out.append('soft background music')
    m = T[s['id']]['start'] if s['id'] in T else 0
    return f"Scene {n:02} ({int(m) // 60}:{int(m) % 60:02}): " + ' + '.join(dict.fromkeys(out))
need = sorted({name for _, _, name, _ in EV if not sfx.local(name)}) if not SYNTH else []
if need: print('not in sfx/, so heard only if a clip has it:', ', '.join(need))
cues = '\n'.join(cue(n, s) for n, s in enumerate(E['scenes'], 1))
rules = f'{shape}. Keep the main subject in the middle, away from the edges and the bottom third. No words, letters, numbers, logos, brand marks or readable screens anywhere. No real or recognisable people.'
box = lambda t: f'```text\n{t}\n```\n'
have = lambda c, k: 'done' if find(ep, c['id'], k) else 'to do'
o = [f"# Work orders: {E['title']}\n", 'Made by `scripts/handoff.py`. Save every file in this episode\'s `media` folder with exactly the name shown.\n',
     '| # | Scene | Needs | Image | Clip |\n|---|---|---|---|---|']
o += [f"| {c['id']} | {s['id']} | {need:.1f}s | {have(c, 'frame')} | {have(c, 'clip')} |" for s, c, need, _ in jobs]
o += ['\n## 1. ChatGPT: all the images, in one chat', 'Paste this first:\n',
      box(f"You are making {len(jobs)} still images for one short film. Every image must look like the same film.\nLook: {E['visual_style']}\nRules for every image: {rules}\nI will send one image description at a time. Make exactly one image for each, and keep people, places and objects consistent with the earlier ones.")]
for s, c, _, _ in jobs: o += [f"**Scene_{c['id']}** ({s['id']}), save as `{c['id']}_frame.png`\n", box(f"Scene_{c['id']}, {shape}: {c['frame']}")]
if E.get('thumb_art'): o += [f"**Thumbnail background**, save as `thumb_frame.png` ({'done' if find(ep, 'thumb', 'frame') else 'to do'})\n", box(f"One more image, {shape}, for the thumbnail: {E['thumb_art']}\nOne big subject, strong contrast, readable at phone size. Leave plain space at the top for a title that will be added later.")]
o += ['Fix anything wrong here, before Gemini: a wrong image is cheap to redo, a wrong clip is not.\n', '## 2. Gemini: animate the approved images, one new chat per clip', 'In this order, so the most important clips are made first if you run out of usage.\n']
for s, c, _, ask in sorted(jobs, key=lambda j: (j[1].get('priority', 9), ids.index(j[1]['id']))):
    o += [f"**Scene_{c['id']}** ({s['id']}): attach `{c['id']}_frame.png`, save as `{c['id']}_clip.mp4`\n",
          box(f"Scene_{c['id']}: animate this image into one continuous {ask}-second {shape} video. Start on the image exactly as it is and keep its look, light and subject.\nMotion: {c['motion']}\nSound: {c.get('sound', 'quiet natural room sound')}. No speech and no music.\nDo not add any words, captions or logos. No cuts.")]
o += ['If a clip is nearly right, ask for one change in the same chat ("same clip, slower camera"). If it is still wrong after two tries, skip it: the still image will be used with a camera move.\n',
      '## 3. Back to Claude', f'Say "the clips are in" for `{ep.name}`. A scene without a clip uses its image.\n',
      '## 4. Audio cue sheet', 'What should be heard in each scene. The final check below already includes it.\n', box(cues),
      '## 5. Gemini: final check of the finished video', f'Upload `out/{ep.name}.mp4` and paste the answer back to Claude:\n',
      box('Watch and listen to this whole video as a strict editor. Do not praise it. List only problems, each with its time (m:ss):\n1. Words the narrator mispronounces, or that are hard to hear.\n2. Places where the voice sounds flat, rushed or badly paused.\n3. Sounds that are too loud, too quiet or out of place.\n4. Moments where the picture does not match the words, or looks odd.\n5. The first second at which you would have swiped away, and why.\nDo not check or comment on the facts.\n\nPlanned sounds; say if one is missing or at the wrong moment:\n' + cues)]
if not jobs: o = o[:2] + o[o.index('## 4. Audio cue sheet'):]  # drawings only: just the cue sheet and the final check
(ep / 'media').mkdir(exist_ok=True); (ep / 'handoff.md').write_text('\n'.join(o), 'utf-8')
print(f"{len(jobs)} clips (budget {cap}), {sum(have(c, 'frame') == 'done' for _, c, _, _ in jobs)} images and {sum(have(c, 'clip') == 'done' for _, c, _, _ in jobs)} clips delivered\nwrote {ep / 'handoff.md'}")
