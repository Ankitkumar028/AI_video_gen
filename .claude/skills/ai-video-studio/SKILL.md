---
name: ai-video-studio
description: Makes videos for the @ankitkumar_yv YouTube channel - brainstorms current tech and AI topics, checks facts, writes the script, voices it, draws scenes in code and renders the MP4. Use when asked to brainstorm video topics, make a video, write a video script, or render an episode in this project.
---
# AI Video Studio

Settings live in `studio.config.json` (language, voice, colours, rules). Read it first and obey it. Run commands from the project root. If `.venv` or `models` is missing, ask before running `scripts/setup.ps1` (about 500 MB of downloads).

## 1. Topic
Follow `references/topics.md`. Offer 4 to 6 ideas, recommend one, and wait for a choice. Save the list to `topics/<date>.md`.

## 2. Facts
Create `episodes/<slug>/sources.md` first: one row per claim, with link, date, and whether the page was read or only seen in search results. Follow `references/trust.md`.

## 3. Script and scenes
Follow `references/script.md`. Write `episodes/<slug>/episode.json`; copy the shape from `episodes/ram-crisis`.
- A scene has `id`, `type`, `lines` (`text` is the caption, optional `say` spells out numbers and acronyms for the voice), and optional `source`, `lead`, `hold`.
- Built-in types: `title` (title, sub), `statement` (parts), `counter` (to, prefix, suffix, label), `bars` (title, bars, and `max`: 100 for percentages), `list` (title, items). `line` on an item is the index of the spoken line that reveals it.
- At least half the scenes must be drawings made for this episode in `episodes/<slug>/scenes.js` (`Studio.types.name = (K, s) => {}`). Never copy another episode's custom scenes: YouTube does not monetise template-made videos.
- Keep drawings above y=900; captions sit at 918-992 and sources at 1040.
If `approve_script_before_render` is true, show the script and wait for a yes before rendering the full video.

## 4. Voice, check, render
    .venv/Scripts/python scripts/voice.py episodes/<slug>
    node scripts/render.mjs episodes/<slug> --stills
    node scripts/render.mjs episodes/<slug>
Look at every still and fix overlaps, clipped text and wrong numbers before the full render. Then check frames from the MP4.
Own voice: one recording per scene at `episodes/<slug>/vo/<scene id>.wav` (or mp3); rerun all three commands. With `voice.mode` set to `own`, a missing recording is an error.

## 5. Deliver
Give the MP4 path, length, `sources.md`, and `upload.md` (3 titles, description, tags, 3 thumbnail ideas). List weakly sourced claims. Never upload, publish or push without the user's explicit yes.
