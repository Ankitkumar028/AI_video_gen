# Who does what
Three subscriptions, one job each. The user moves the files by hand; nothing here logs in to ChatGPT or Gemini or automates them.

| | Job | Never |
|---|---|---|
| **Claude** (this project) | Topic research, facts and sources, script, hooks, voice, sound design, drawings with text, numbers, maps or charts, assembly, captions, SEO, analytics | Making photo-like pictures |
| **ChatGPT Go** | One text-free still image per clip scene; thumbnail background; a second opinion on hooks | Facts, numbers, sources, the final script |
| **Gemini** | Turning the approved stills into clips with natural sound; watching and listening to the finished video, which Claude cannot do | Text-to-video from a vague idea, written words in the picture, facts |

ChatGPT and Gemini write convincing but unsourced facts. Anything factual they suggest goes through `sources.md` first or is dropped.

## Standing rules from the user (27 Dec 2026)
- **Voice:** English episodes use edge-tts, `en-IN-PrabhatNeural` by default (female: `en-IN-NeerjaNeural` or `en-IN-NeerjaExpressiveNeural`). Never flat: give every scene or line a `mood`: `hook` (+10%, +4Hz), `serious` for warnings and facts (-5%, -3Hz), `calm` for storytelling (0, 0). Split high-impact sentences into separate lines and put a `pause` before the second. `voice.py` saves `vo/01_vo.mp3`, `02_vo.mp3`... Hindi episodes use `"voice": {"name": "hi-IN-MadhurNeural", "lang": "hi"}` with the same moods; Kokoro `hm_omega` (installed and checked here) is the alternative, but moods do not change it, so set `speed` and `pitch` per line.
- **Sound effects:** they come from the Gemini clips. Write every sound a clip scene needs in its `clip.sound`, timed to the action ("phone buzzes twice, then a deep thud"). Files in `sfx/` are added when a scene's `hits` or `cut` names them. `voice.py` mixes both and ducks them under the voice with ffmpeg. Generated effects are off (`synth_fx`); only the soft drone or music bed is made in code. `handoff.py` writes the cue sheet and lists sounds that have no source.
- **Make it audible on a phone:** set `"air": 0.8` and `"music_gain": 0.3` in `style` (the drone alone is under 200 Hz, which phone speakers cannot play). Gemini clips are often 10 seconds with quiet effects: set each clip's `start` so its sound lands in a pause between lines, and its `gain` between 1 and 4. If the sound is all bass (a buzz, a thud), add `"bright": true` to the clip.
- **Tie graphics to the words:** start a change with `s.p(line)` or `s.starts[line]`, not a guessed time, and split a line where the picture should change.
- **One number per scene:** the clip `id` is the scene's two-digit position, so `01_vo.mp3`, `01_frame.png` and `01_clip.mp4` belong together.
- **Save Claude's session limit:** short replies, code first. No broad web research unless asked. That does not make a claim checked: use the sources the user or `sources.md` gives, and tell the user in one line which claims have no source. Gemini's word is not a source.

## Limits (official pages read 27 Dec 2026; recheck if something stops working)
- **Gemini:** no fixed number of videos a day. Usage refreshes every 5 hours up to a weekly limit, shared by everything done in the app, and video costs the most. AI Plus has 2 times the free allowance, Pro 4 times: https://support.google.com/gemini/answer/16275805
- **Gemini clips:** 3 to 10 seconds (15 on Ultra); the shape follows the uploaded image; sound can be generated; clips can be changed or extended by chat: https://support.google.com/gemini/answer/16126339
- **ChatGPT Go:** unlimited everyday text chat, "extended" image generation with no published number: https://help.openai.com/en/articles/11989085-what-is-chatgpt-go

So: stills are settled in ChatGPT before any clip is made, clips are few, and the hook clip is made first.

## Clip or drawing?
- **Clip:** people, hands, places, objects, weather, mood. Spend them in this order: the hook, the turning point, then the ending.
- **Drawing:** anything with words, numbers, phone screens, maps, charts, steps or evidence. AI video garbles text, and a made-up screen or document looks like fake proof.
- Budget is in `studio.config.json` under `clips`: 4 in a Short, 8 in a long video. Fewer is fine. At least half the scenes stay original drawings.
- Never show the real victim, accused, officials or any recognisable person, real brands, or footage that could pass for evidence of the real event. Show hands, backs, silhouettes, rooms and objects.

## Order of work
1. Claude: topic, facts, script, hooks, as in the main skill. Optional: give the user a short prompt that asks ChatGPT for 10 more hooks and the weakest line in the script; use only what survives the facts.
2. Claude: `episode.json` with `visual_style` (one or two sentences on light, colour, lens and mood, different for every episode) and a `clip` on the chosen scenes:

       "clip": {"id": "01", "priority": 1, "frame": "what the still shows", "motion": "camera and subject movement only", "sound": "natural sounds", "dim": 0.2}
   `"type": "clip"` shows the clip alone, with an optional big `text`. Any other type can also have a `clip` and draws on top of it. Optional: `start` (seconds to skip), `gain` (its sound level, 0 for silent), `label`. `thumb_art` on the episode asks for a thumbnail background; `thumb*` drawings show it with `K.photo()`.
3. Claude: voice first, then the work orders, so every clip is asked for at the length its scene needs. A scene with a clip must be 10 seconds or shorter.

       .venv/Scripts/python scripts/voice.py episodes/<slug>
       .venv/Scripts/python scripts/handoff.py episodes/<slug>
   Show the user the script and `handoff.md` together. Wait for a yes to the script before they spend anything.
4. User: all images in one ChatGPT chat, then all clips in Gemini, saved in `episodes/<slug>/media/` as `01_frame.png` and `01_clip.mp4`.
5. Claude, on "the clips are in": look at every image and at frames from each clip. Reject extra fingers, garbled writing, changed faces, logos, or anything the facts do not support. Then run `voice.py` again (it fits the clips and mixes their sound), stills, and the full render.
   A missing clip never blocks a video: its still is used with a camera move. Without the still either, replace the scene with a drawing.
6. User: section 5 of `handoff.md` in Gemini. Claude fixes the sound, pronunciation and pacing problems it confirms, and ignores factual opinions.

## Honesty
- Clip scenes carry an on-screen "AI-generated scene" label (Hindi in Hindi videos). Keep it on.
- A realistic scene that did not happen must be disclosed: set "AI use" to **Yes** at upload and say so in the description. YouTube says this alone does not limit reach or earnings: https://support.google.com/youtube/answer/14328491
- Do not crop out or cover a watermark.
