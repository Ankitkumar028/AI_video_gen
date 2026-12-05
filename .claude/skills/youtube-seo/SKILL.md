---
name: youtube-seo
description: Writes and checks YouTube search metadata - title options, description, chapters, tags, hashtags, captions, thumbnail text - and produces a paste-ready upload.md. Use for YouTube SEO, titles, descriptions, tags, keywords, or before any upload.
---
# YouTube SEO
Input: `episodes/<slug>/brief.md` and the finished script. Output: `seo.json`, then `upload.md`. If there is no brief, run `youtube-demand-supply` for at least the primary query.

## What YouTube says (read 3 Dec 2026)
- Search weighs relevance (title, tags, description, content), engagement (including watch time for that query) and quality: https://support.google.com/youtube/answer/16090438
- Tags "play a minimal role", mostly for misspellings. Excess tags in a description are spam: https://support.google.com/youtube/answer/146402
- Description: 5,000 characters at most, key information first, 1 or 2 main keywords also used in the title: https://support.google.com/youtube/answer/12948449
- Titles: short, accurate, important words first, few capitals and emoji: https://support.google.com/youtube/answer/12340300

## Steps
1. **Queries.** One primary query in the words viewers type, plus 3 to 5 related ones. For Hinglish, note Roman and Devanagari spellings.
2. **Titles.** Write 10, keep up to 3 that differ in idea: one search-led, one curiosity-led, one on personal stakes. Each must be true, and the video must deliver it.
3. **Promise.** Write what the title promises and the time it is delivered. If it is later than 0:30, send the script back to `youtube-recommendation`.
4. **Thumbnail text.** 3 words or fewer that add to the title, not repeat it. Make 2 or 3 different ideas, and check them at phone size.
5. **Description.** `opening`: 2 sentences with the primary query. `body`: source links, then AI disclosure. Chapters use scene ids; times are filled in automatically.
6. **Say it too.** Speak the primary query naturally in the first 30 seconds; upload the corrected captions file.
7. **Check and write:**

       .venv/Scripts/python scripts/seo.py episodes/<slug> --write
   Fix every FAIL. Judge each "check" line. Copy the shape of `episodes/ram-crisis/seo.json`.

Shorts: `seo.py` skips chapters and thumbnail checks (only Partner Program channels can upload a Short cover) when `episode.json` has `"format": "short"`. Put the hook in the title, and keep the description short with a link to the related long video.

The script's 60-character title, 3-hashtag and 6-word thumbnail limits are our own advice. Never use misleading keywords, other creators' names as bait, or claims the video does not support.
