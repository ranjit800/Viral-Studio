# Viral Studio

A Claude Code plugin that turns a topic into a narrated vertical video for YouTube Shorts, Instagram Reels and TikTok.

You say **"Create a video using my Viral Studio"**. A question screen opens in your browser and asks for the topic, animation style, your own pictures or clips, length, language, voice, logo, colours and music. Claude writes the script, shows it to you, then makes:

- the video, 1080 x 1920, with voice, captions, animation and music
- a cover image and subtitles
- titles, captions and hashtags for each app

Eight animation styles, each shown as a moving preview on the question screen, or let Claude choose:

| Style | Good for |
|---|---|
| Map | Countries, politics, history, trade |
| Case file | True stories, people, mysteries, money |
| Paper | Body, mind, nature, daily life |
| Blueprint | Machines, technology, space, buildings |
| Chalkboard | Lessons, maths, study tips, how-to |
| Neon | AI, apps, the internet, gaming |
| Comic | Sport, myths, jokes, surprising mistakes |
| Retro poster | Food, music, films, brands, culture |

Three languages, with 20 voices: English (12), Hindi (4) and Bengali (4). The voice, captions, cover and post text all use the language you pick.

There is no fee per video. It runs on your own computer, and Claude's work uses your normal Claude plan.

**New here? Follow [RUN.md](RUN.md).** It covers what you need, how to install it, and how to run it in Claude Code or VS Code.

On Claude Code 2.1.275 or later, one line installs it:

```
/plugin install viral-studio --marketplace ranjit800/Viral-Studio
```

## What is inside

| Folder | What it does |
|---|---|
| `plugins/viral-studio/skills/make-video` | Tells Claude how to plan, write and draw a video |
| `plugins/viral-studio/skills/post-video` | Connects YouTube and uploads, if you want that |
| `plugins/viral-studio/tool` | The question screen, voice, drawing and export |
| `plugins/viral-studio/tool/examples` | Finished examples that Claude learns from |

## Built with

- Voice and export: Kokoro-82M (Apache 2.0), eSpeak NG for Hindi and Bengali (GPL), Whisper word timing (MIT), playwright-core (Apache 2.0), FFmpeg (GPL)
- Bengali voice: Piper bn_BD-google-medium, trained on Google OpenSLR 37 (CC BY-SA 4.0) and CMU INDIC. A credit line is added to the post text
- Maps: Natural Earth (public domain), NASA relief (public domain), d3-geo and topojson-client (ISC)
- Pictures: Fluent Emoji (MIT), Tabler Icons (MIT), flag-icons (MIT), and free photos from Wikimedia Commons, with credits added to the post text
- Fonts: Bricolage Grotesque, Oswald, Space Mono, Baloo 2 and Baloo Da 2 (Open Font License), Special Elite and Permanent Marker (Apache 2.0)

India's borders on the map follow the Government of India by default. Set `"borders": "world"` in a video's `video.json` to show the lines of control instead. The music and sound effects are made by the code.
