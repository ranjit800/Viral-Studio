# Viral Studio

A Claude Code plugin that turns a topic, a lesson or a product into a narrated video: a tall Short for YouTube Shorts, Instagram Reels and TikTok, or a wide video of 5 to 10 minutes for YouTube.

You say **"Create a video using my Viral Studio"**. A question screen opens in your browser and asks what kind of video you want, the topic, your own view, animation style, a YouTube video you like, your own pictures or clips, length, language, voice, logo, colours and music. Claude writes the script, shows it to you, then makes:

- the video, 1080 x 1920 or 1920 x 1080, with voice, captions, animation and music
- a cover image and subtitles
- titles, captions and hashtags for each app, with chapters for a long video

Three kinds of video:

| Kind | What it does |
|---|---|
| Explainer | A topic, a question or a true story, built around your own opinion |
| Study video | Teaches one idea. Code is shown large, and every result on screen comes from really running it |
| Product video | Uses your real product photos, only claims from the pack or brand, and an "Ad" label when it is one |

Before the final render, each video is compared with your earlier ones. If the story, wording, look or drawings are too similar, it stops and says what to change. This lowers the risk that your videos look mass-produced. It can't promise what YouTube decides.

Nine animation styles, each shown as a moving preview on the question screen, or let Claude choose:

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
| 3D world | How machines, buildings and hidden things work, with a cartoon person who tries them out |
| 3D studio | Product ads: your real pack spins, lands and splashes, with its ingredients flying around it |

A product video can have music only, a voice with music, or a voice only. Pick one of six free tracks, which you can hear on the question screen, or add your own music file. The six tracks are made by the code, so there is no licence and no credit to give.

Every product ad gets its own colours, taken from the photo of the pack, and one of eight ways to move: whip cuts, water splash, floating, dark spotlight, little stage, flipping tiles, paper stickers or a turning ring. An ad never moves like one of the three before it.

**Many products at once:** say *"Make ads for all products in this folder using my Viral Studio"*. The question screen opens with one card for each photo it finds. Add photos there if the folder has none, choose the sound, language, motion and logo once for all, and Claude writes one ad for each, shows you all the scripts together, then renders them one after another.

Three languages, with 28 voices: English (17, five of them natural, two with Indian English), Hindi (7, three of them natural) and Bengali (4). The voice, captions, cover and post text all use the language you pick.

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
- Natural voices: Chatterbox, Chatterbox Multilingual and Chatterbox Turbo by Resemble AI (MIT), with speakers who gave their recordings away as CC0 (Kyutai voice donations and LibriVox)
- Rohan and Meera (Hindi): from the Indic TTS Database, copyright 2016 TTS Consortium, TDIL, Meity, represented by Hema A Murthy and S Umesh, IIT Madras (CC BY 4.0). A credit line is added to the post text
- Bengali voice: Piper bn_BD-google-medium, trained on Google OpenSLR 37 (CC BY-SA 4.0) and CMU INDIC. A credit line is added to the post text
- 3D: three.js (MIT). Making small product photos sharper: Swin2SR (Apache 2.0)
- Maps: Natural Earth (public domain), NASA relief (public domain), d3-geo and topojson-client (ISC)
- Pictures: Fluent Emoji (MIT), Tabler Icons (MIT), flag-icons (MIT), and free photos from Wikimedia Commons, with credits added to the post text
- Fonts: Bricolage Grotesque, Oswald, Space Mono, Baloo 2 and Baloo Da 2 (Open Font License), Special Elite and Permanent Marker (Apache 2.0)

India's borders on the map follow the Government of India by default. Set `"borders": "world"` in a video's `video.json` to show the lines of control instead. The music and sound effects are made by the code.
