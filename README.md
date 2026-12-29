# Viral Studio

A Claude Code plugin that turns a topic into a narrated vertical video for YouTube Shorts, Instagram Reels and TikTok.

You say **"Create a video using my Viral Studio"**. A question screen opens in your browser and asks for the topic, length, voice, logo, colours and music. Claude writes the script, shows it to you, then makes:

- the video, 1080 x 1920, with voice, captions, animation and music
- a cover image and subtitles
- titles, captions and hashtags for each app

There is no fee per video. It runs on your own computer, and Claude's work uses your normal Claude plan.

**New here? Follow [RUN.md](RUN.md).** It covers what you need, how to install it, and how to run it in Claude Code or VS Code.

## What is inside

| Folder | What it does |
|---|---|
| `plugins/viral-studio/skills/make-video` | Tells Claude how to plan, write and draw a video |
| `plugins/viral-studio/skills/post-video` | Connects YouTube and uploads, if you want that |
| `plugins/viral-studio/tool` | The question screen, voice, drawing and export |
| `plugins/viral-studio/tool/examples` | A finished example that Claude learns from |

## Built with

Kokoro-82M voice (Apache 2.0), Whisper word timing (MIT), playwright-core (Apache 2.0), FFmpeg (GPL) and the Bricolage Grotesque font (Open Font License). The music and sound effects are made by the code.
