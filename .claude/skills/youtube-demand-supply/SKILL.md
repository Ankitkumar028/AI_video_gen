---
name: youtube-demand-supply
description: Researches whether a video topic is worth making for this channel by comparing viewer demand with existing supply on YouTube, by language and channel size. Use before choosing any topic, and for "what should I make next", "is this topic good", "how crowded is it", competitor or keyword demand questions.
---
# Demand vs supply
Output: `research/<date>.json` (private, not committed), a ranked table, and one recommendation. Read `studio.config.json` and, if it exists, `analytics/learnings.md` first.

## 1. Candidates
List 5 to 8 topics using `../ai-video-studio/references/topics.md`. Draw them from three sources (from Kreator Iyan's "Stop Uploading Daily Shorts", 4 Oct 2026):
- **Trending:** news and searches of the last few days.
- **Outliers:** a Short or video from a small channel in our niche (10K subscribers or fewer) with 3 times or more its channel's usual views, seen on the channel's own Shorts or Videos tab. Take the topic only; never copy the video, script or look.
- **Proven:** a topic that keeps working on small and big channels alike, over months.
Then the curiosity test: say the idea in one line to a stranger. If it does not raise a question they want answered, drop it. Treat the same topic in English and in Hindi/Hinglish as two candidates: demand and competition differ. For Hindi or Hinglish, ask the user before planning on their own voice: the stock Kokoro Hindi voices are graded C (https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Never assume they will record; if they won't, play them AI samples, or score the English version instead.

## 2. Evidence, best source first
1. **YouTube Studio (ask the user).** Studio > Analytics > Trends or Research (names vary by account): for each query, search volume (low/medium/high) and whether it is marked a content gap. Ask for a screenshot or pasted text. The levels are relative, not search counts.
2. **Web search:** news dates, Google Trends direction, and coverage in both languages.
3. **YouTube results:** ask the user to paste a results page, or at their request view a few ordinary pages. Include the Shorts shelf. Note 8 to 15 relevant videos per topic by hand: title, views, age in days, subscribers (open the channel; leave `null` if unseen), language, and `same_angle`.

Never run a scraper, bulk-collect pages or read YouTube's hidden page data, and do not feed YouTube Data API results into the scorer. As summarised on 3 Dec 2026, YouTube's API policies prohibit scraping, cross-channel aggregation and derived metrics: https://developers.google.com/youtube/terms/developer-policies (recheck before adding any API use).

## 3. Score
    {"topics": [{"topic": "...", "language": "en", "trend": "rising|flat|falling",
      "queries": [{"q": "...", "studio_volume": "high|medium|low|null", "content_gap": false}],
      "videos": [{"title": "...", "views": 0, "age_days": 0, "subs": null, "language": "en", "same_angle": true}]}]}

    .venv/Scripts/python scripts/demand.py research/<date>.json
- **Demand:** Studio volume plus views per day of the best recent videos in the same language.
- **Supply:** recent videos with our angle, in our language.
- **Proof:** views that channels with 10K subscribers or fewer get. This matters most: big channels' views show demand, not what this channel will get.
Never fill a gap with a guess. Missing data lowers the verdict on purpose.

## 4. Find the opening
For the top 2, open 3 or more small channels to fill in `subs`: this is the proof score, the most important number. Then write what existing videos leave out: a question in comments, an outdated fact, a missing Indian example, a language, a length, or a test nobody ran. Without a one-sentence answer to "why watch ours instead?", change the angle.

## 5. Hand off
After the user picks, write `episodes/<slug>/brief.md` (private, not committed): topic, language, viewer, the question they have, primary query and 3 to 5 related ones, scores and missing data, the opening, format (long or Short), closest competitors. The SEO, recommendation and studio skills all start from it. Give no view forecast without saying it is a judgement and what it is based on.
