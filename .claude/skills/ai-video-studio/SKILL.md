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
If `approve_script_before_render` is true, show the script and wait for a yes before rendering the full video.

## 4. Voice, check, render
    .venv/Scripts/python scripts/voice.py episodes/<slug>
    .venv/Scripts/python scripts/retention.py episodes/<slug>
    node scripts/render.mjs episodes/<slug> --stills
    node scripts/render.mjs episodes/<slug>
Look at every still and fix overlaps, clipped text and wrong numbers before the full render. Then check frames from the MP4.
Own voice: one recording per scene at `episodes/<slug>/vo/<scene id>.wav` (or mp3); rerun all the commands. With `voice.mode` set to `own`, a missing recording is an error.

## 5. Deliver
Draw a thumbnail (`Studio.types.thumb` in `scenes.js`, then `node scripts/render.mjs episodes/<slug> --thumb`) and run `youtube-seo`. Give the MP4 path, length, `sources.md` and `upload.md`. List weakly sourced claims. Never upload, publish or push without the user's explicit yes.

## 6. After upload
When the user shares Studio numbers, run `youtube-analytics`. Its lessons feed the next step 1.
