---
name: youtube-analytics
description: Reviews a published video's YouTube Studio numbers, finds the weakest step (reach, clicks, opening, retention), and records lessons that the topic, SEO and recommendation skills use next time. Use when the user shares views, impressions, CTR, retention or asks why a video did well or badly.
---
# After publishing
1. For a Short, ask at about 24 and 48 hours for **viewed vs swiped away** and **average percentage viewed** (Studio > the Short > Engagement), plus views and traffic sources. These two decide reach in the feed. Targets from one creator (Kreator Iyan, "Stop Uploading Daily Shorts", 4 Oct 2026): 75% or more viewed, 85% or more average viewed. Under 50% viewed means the idea or hook failed; good viewed with a low average means the story sagged. Also record the publish time in `analytics/uploads.md`, so the next Short can wait 24 to 48 hours (see `youtube-recommendation`, Shorts pass). Spend the time on this review: it is how each video gets 1% better.
   For a long video, ask at about 48 hours, 7 days and 28 days: impressions, click-through rate, views, average view duration, percentage at 0:30, traffic sources, search terms, new subscribers. Never sign in or change the channel without the user's yes.
2. Save to `analytics/<slug>.md` with date and hours since publishing. This folder is private and not committed.
3. Find the first weak step, in this order:
   - **Few impressions:** too early, a narrow topic, or weak early response. Check topic and follow-ups.
   - **Impressions but few clicks:** title or thumbnail. YouTube says half of channels and videos sit between 2% and 10%, and that new videos or those under 100 views vary more: https://support.google.com/youtube/answer/7628154
   - **Clicks but a low 0:30 figure:** the opening does not match the click.
   - **A drop at one moment:** open the script at that time and name the cause.
   - **Good retention, few views:** make a follow-up for the same viewer, then test the title or thumbnail.
4. Compare with this channel's own videos by traffic source. Under a few hundred impressions, say "too early to judge" and change nothing.
   - **Sample size:** retention percentages that move in equal steps reveal the viewer count (steps of about 7.7% mean about 13 viewers). Under about 100 viewers, treat the retention curve as a hint only, and say so.
   - **Pasted analysis:** Studio's own explanations are useful but can overread small samples. Check every claim against the numbers.
5. Recommend one change, with the number that supports it.
6. Add dated lines to `analytics/learnings.md`: what happened, likely cause, confidence, what to do next time. One video is a hint, not a rule.
