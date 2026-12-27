---
name: ai-video-studio
description: Makes videos for the @ankitkumar_yv YouTube channel - brainstorms current tech and AI topics, checks facts, writes the script, voices it, draws scenes in code and renders the MP4. Use when asked to brainstorm video topics, make a video, write a video script, or render an episode in this project.
---
# AI Video Studio

Four expert skills feed this one. Files connect them; load each skill when its step comes up.

| Step | Skill | Reads | Writes |
|---|---|---|---|
| 1 Topic | `youtube-demand-supply` | `analytics/learnings.md` | `research/<date>.json`, `brief.md` |
| 3 Script | `youtube-recommendation` (script pass) | `brief.md`, `sources.md` | notes in `brief.md` |
| 4 Before render | `youtube-recommendation` (timing pass) | `build/timing.json` | fixes to the script |
| 5 Upload kit | `youtube-seo` | `brief.md`, script, timing | `seo.json`, `upload.md` |
| 6 After upload | `youtube-analytics` | the user's Studio numbers | `analytics/` |

ChatGPT Go makes still images and Gemini turns them into short clips; Claude does everything else. Roles, limits and file names are in `references/team.md`: read it before step 3. A video can also be made with drawings only.

Settings live in `studio.config.json` (language, voice, colours, rules). Read it first and obey it. Run commands from the project root. If `.venv` or `models` is missing, ask before running `scripts/setup.ps1` (about 500 MB of downloads).

## 1. Topic
Run `youtube-demand-supply`. Offer 4 to 6 scored ideas, recommend one, and wait for a choice. Never recommend a topic without its supply check. Save the shortlist (no competitor data) to `topics/<date>.md`.

## 2. Facts
Create `episodes/<slug>/sources.md` first: one row per claim, with link, date, and whether the page was read or only seen in search results. Follow `references/trust.md`.

## 3. Script and scenes
Follow `references/script.md` and the script pass of `youtube-recommendation`. Write `episodes/<slug>/episode.json`; copy the shape from `episodes/ram-crisis`.
- A scene has `id`, `type`, `lines` (`text` is the caption, optional `say` spells out numbers and acronyms for the voice), and optional `source`, `lead`, `hold`.
- Built-in types: `title` (title, sub), `statement` (parts), `counter` (to, prefix, suffix, label), `bars` (title, bars, and `max`: 100 for percentages), `list` (title, items). `line` on an item is the index of the spoken line that reveals it.
- At least half the scenes must be drawings made for this episode in `episodes/<slug>/scenes.js` (`Studio.types.name = (K, s) => {}`). Never copy another episode's custom scenes: YouTube does not monetise template-made videos.
- Keep drawings above y=900; captions sit at 918-992 and sources at 1040.
- **Short** (vertical 9:16, 1080x1920): add `"format": "short"` to `episode.json`. Draw only inside `K.safe` (x 60-900, y 220-1500), because YouTube's title, channel name and buttons cover the bottom and right; built-in types already do. Captions sit at y 1348-1444 and sources at the top. `K.W`, `K.H` and `K.vertical` give the shape. While drawing, `"show_safe_area": true` outlines the box in pink; remove it before the final render. Keep a Short under 60 seconds unless the idea needs more (the limit is 3 minutes), change the picture at least every 8 seconds, and make the last line lead back into the first so it loops.
- **Style and suspense (from 7 Dec 2026; every new episode).** Videos that all used the same panel-and-wipe look got little reach, so each episode now sets `"style"` (see the header of `engine/stage.js`; `episodes/bijli-13-short` is the first example):
  - Pick a `look` (`noir`, `paper`, `neon`, `toxic`) that suits the story, and do not use the same look twice in a row. Vary each scene's `cut` (`cut`, `flash`, `whip`, `zoom`, `glitch`, `black`) and `cam` (`push`, `pull`, `drift`, `tilt`, `still`); put `hits` (boom, glitch, ping, debit, riser, ring) on reveals: they shake the picture, and sound only if `sfx/` has that file (see `references/team.md`).
  - Story shape: open inside the danger with motion in frame 1, raise the stakes, reveal how it works, then hand the viewer one simple fix, so the fear ends in control. Use only real, sourced cases; never invent a threat or a quote.
  - Voice: `"style": {"score": "suspense"}` and the per-line `speed`, `pause`, `voice` and `"fx": "phone"` options in `scripts/voice.py` (slow and low on tension, quicker on the fix; a second voice for the other person in the story). Per scene: `bed`, `silence`, `pulse`, `tick`.
- **Clips.** Choose the few scenes that gain most from real-looking footage (the hook first) and give them a `clip`, following `references/team.md`. Words, numbers, screens, maps and charts stay drawings.
- **Hooks after the script.** Write the full script first, then at least 10 hooks under `## Hooks` in `script.md`, and put the chosen one first. `retention.py` checks this for Shorts.
If `approve_script_before_render` is true, show the script and wait for a yes before rendering the full video.

## 4. Voice, check, render
    .venv/Scripts/python scripts/voice.py episodes/<slug>
    .venv/Scripts/python scripts/retention.py episodes/<slug>
    node scripts/render.mjs episodes/<slug> --stills
    node scripts/render.mjs episodes/<slug>
The first AI-voiced run needs internet for edge-tts; later runs reuse `build/tts`.
With clips: after `voice.py`, run `scripts/handoff.py episodes/<slug>`, give the user `handoff.md`, and wait for the files. Then run `voice.py` again and continue.
Look at every still and fix overlaps, clipped text and wrong numbers before the full render. Then check frames from the MP4.
Own voice (wav, mp3 or m4a), then rerun all the commands:
- One take of the whole script at `episodes/<slug>/vo/full.m4a`, pausing about half a second between lines. `voice.py` finds the pauses and matches them to the lines; it prints `check line N` where a line's length does not fit its text. Then look at stills where those lines start.
- Or one recording per scene at `episodes/<slug>/vo/<scene id>.m4a`.
With `voice.mode` set to `own`, a missing recording is an error.

## 5. Deliver
Draw 2 or 3 thumbnails with different ideas (`Studio.types.thumb`, `thumbB`, `thumbC` in `scenes.js`, then `node scripts/render.mjs episodes/<slug> --thumb`) and run `youtube-seo`. A Short's cover is 9:16 (the same `thumb*` types render 1080x1920). Only Partner Program channels can upload one, in YouTube Studio (https://support.google.com/youtube/answer/72431); others pick a frame in the app, so make the first frame readable on its own too. A Short's `seo.json` needs no chapters. Give the MP4 path, length, `sources.md` and `upload.md`. For a Short, say when to post it: at least 24 hours after the last Short in `analytics/uploads.md`, 48 if that one is beating our usual views (ask the user if the log is out of date). Plan 2 to 4 Shorts a week, not one a day. If the video has clips, say that "AI use" must be set to Yes, and point to Gemini's final check in `handoff.md`. List weakly sourced claims. Never upload, publish or push without the user's explicit yes.

## 6. After upload
When the user shares Studio numbers, run `youtube-analytics`. Its lessons feed the next step 1.
