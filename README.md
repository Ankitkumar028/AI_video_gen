# AI_video_gen
Turns a topic into a fact-checked, narrated explainer video (landscape, or a vertical Short), using Claude Code and free local tools.

Setup (Windows): install Python 3.13, Node 22+ and Chrome, then run `powershell -ExecutionPolicy Bypass -File scripts\setup.ps1`.
Open this folder in Claude Code and say "Brainstorm topics" or "Make a video about ...".

- `studio.config.json`: language, voice, colours, rules
- `.claude/skills/ai-video-studio/`: the main workflow, which calls the four below
- `youtube-demand-supply`, `youtube-seo`, `youtube-recommendation`, `youtube-analytics`: topic research, metadata, retention, results
- `engine/`, `scripts/`: drawing, voice and rendering
- Optional: images from ChatGPT and clips from Gemini. `scripts/handoff.py` writes the prompts, and files go in `episodes/<name>/media/`
- `episodes/ram-crisis/`: a complete example

Third-party tools are downloaded by setup, not included: Kokoro voice model (Apache-2.0), kokoro-onnx, edge-tts (sends the script to Microsoft's online voices), imageio-ffmpeg.
