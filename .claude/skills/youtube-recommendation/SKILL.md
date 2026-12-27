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

## Shorts pass
From Kreator Iyan, "Stop Uploading Daily Shorts", 4 Oct 2026, https://www.youtube.com/watch?v=rq1jsPjFtnY. One creator's experience (1.6M views), not YouTube guidance; treat the numbers as targets to test against our own results.
1. **Order of importance:** idea, then hook, then storytelling. If the one-line idea does not make a stranger curious, change the idea; editing will not save it.
2. **Script first, hooks second.** Write the whole script, then at least 10 different hooks for it in `script.md` under `## Hooks` (a question, a loss, a number, a scene, a contradiction...). Pick the one the video pays off fastest, so the hook never promises something the video does not deliver.
3. **First 3 seconds:** the hook is complete within 3 seconds, over motion. The feed is a highway; the hook is the speed breaker.
4. **No dead second:** one emotion carries the whole Short (fear to relief, curiosity to answer). Cut any line that only explains.
5. **Targets in Studio:** viewed vs swiped away 75% or more; average percentage viewed 85% or more. Below 50% viewed: the idea or hook failed. Good viewed but low average: the storytelling sagged (find the drop).
6. **Cadence:** 2 to 4 Shorts a week, made with care, rather than one a day. Leave at least 24 hours after a Short before the next one; if it is beating our usual views 2 to 3 times in its first day, wait another 24 hours (48 in all). This is the creator's rule; YouTube has not confirmed that new uploads take attention from older ones, and it costs nothing at our pace.

## Timing pass
After `voice.py`: `.venv/Scripts/python scripts/retention.py episodes/<slug>`. Fix or justify every "improve" line before rendering.

## Distribution plan (add to brief.md)
- 1 or 2 Shorts, each a complete idea with its own hook, linked to the long video. Space them at least 24 hours apart (see Shorts pass).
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
