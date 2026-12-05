---
name: youtube-recommendation
description: Improves a video's chance of being recommended on YouTube Home, Suggested and Shorts by matching title, thumbnail and opening, checking pacing and retention, and planning follow-ups and tests. Use for the YouTube algorithm, recommendations, retention, hooks, click-through rate, or AI search visibility.
---
# YouTube recommendation
Use twice: on the script before voicing, and on the timing before rendering. Nobody can guarantee recommendations; say so.

## What YouTube says (read 3 Dec 2026)
- Home is personalised, mainly from watch history. Suggested uses the video being watched as the main signal: https://support.google.com/youtube/answer/16089387
- Performance counts: whether people click or ignore it, average view duration and percentage, likes, surveys: https://support.google.com/youtube/answer/11914225
- AI-made videos can be recommended as broadly as others (16089387, above). Monetisation has separate originality rules: `../ai-video-studio/references/trust.md`.
- Publish time is not known to affect long-term performance. Breaks are not penalised. One weak video does not doom a channel, but repeatedly posting what viewers ignore can hurt: https://support.google.com/youtube/answer/16533387
- "Intro" is the share still watching at 0:30: https://support.google.com/youtube/answer/9314415
- Tests of up to 3 titles or thumbnails are won by watch time share, not clicks. Not for Shorts; desktop Studio and advanced features needed: https://support.google.com/youtube/answer/16391400

## Script pass
1. **One viewer.** Name them and the video they just watched. Ours should be the obvious next one.
2. **Click match.** Title, thumbnail and first line are about the same thing. The first 5 seconds confirm the click.
3. **First 30 seconds:** say the core claim within 10 seconds, in the viewer's terms (what changes for them and why). Then one concrete example. At most 1 or 2 numbers before the explanation; supporting statistics go after it. No logo, greeting or slow title card.
4. **Middle:** every 30 to 45 seconds answer one question and open another. Put a surprise near the midpoint.
5. **Forecasts and expert lists:** one line, then back to the viewer. A list of who-predicts-what loses people.
6. **End:** finish on the payoff, then point to one specific next video. No long goodbye.
7. **Originality:** at least one thing only this channel has: the user's price, test, screen recording or opinion. Ask for it.

## Timing pass
After `voice.py`: `.venv/Scripts/python scripts/retention.py episodes/<slug>`. Fix or justify every "improve" line before rendering.

## Distribution plan (add to brief.md)
- 1 or 2 Shorts, each a complete idea with its own hook, linked to the long video.
- A playlist, an end screen to the closest related video, and the next 2 topics for the same viewer.
- A pinned comment asking something easy and specific.
- A title/thumbnail test plan. Change one idea at a time.

## Packaging for Home (this channel's main traffic)
A small channel's first views mostly come from Home and Up Next, where nobody searched for the topic. The title and thumbnail must make a stranger feel "this is about me" without the topic name doing the work:
- Name the viewer's stake or a surprising consequence, not the subject ("Your next phone will cost more" beats "DRAM shortage explained").
- Thumbnail: one big object, at most 3 words, adding something the title does not say. Check it at phone size beside real Home thumbnails.
- Prepare 2 or 3 genuinely different thumbnail ideas, and use Test & Compare when the channel has access.

## AI search (our inference, not YouTube guidance)
Assistants and AI summaries work from text, so make it clean: answer the main question in one self-contained spoken sentence, define terms, name sources and dates aloud, upload corrected captions, use question-style chapter titles.

Never use clickbait, fake urgency, bought views, sub-for-sub or engagement bait.

## Evidence log
See `analytics/learnings.md` (private). Rules above that came from this channel's own results: core claim in 10 seconds, 1 or 2 early numbers, one-line forecasts, Home packaging (from "AI Ate Your Phone's RAM", 4 Dec 2026, CTR 1.05%).
