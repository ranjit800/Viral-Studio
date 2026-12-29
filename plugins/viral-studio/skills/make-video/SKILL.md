---
name: make-video
description: Viral Studio. Makes a narrated, animated vertical explainer video from a topic, with a cover image, titles, captions and hashtags. Use when the person says "create a video using my Viral Studio" or names Viral Studio, asks for an explainer video, Short, Reel or TikTok, wants to change one made here, or wants post details for one.
---

# Make a video with Viral Studio

Videos live in the person's current folder, under `videos/<name>/`. Use short names with letters, digits and hyphens. Never write inside the plugin's own folder.

## Before the first video in a session
Run this. It installs once and is quick after that:

`node "${CLAUDE_PLUGIN_ROOT}/tool/setup.mjs" "${CLAUDE_PLUGIN_DATA}"`

It needs Node.js 20 or newer, and Chrome or Edge. The first video also downloads about 200 MB of voice files from huggingface.co. If something is missing, say what to install and stop.

## Ask first, on the question screen
A new video starts with the question screen, not with questions in the chat. After setup, say one line, such as "I've opened the question screen in your browser", and run this from the person's folder:

`node "${CLAUDE_PLUGIN_DATA}/tool/ask.mjs"`

- It waits for the person, up to 30 minutes, so run it in the background and continue when it finishes. If you can't, run it in the foreground with the longest timeout you have.
- It prints a link. Give the person that link in case the browser didn't open.
- It prints `ANSWERS` and the answers, and saves them in `videos/answers.json`. It remembers voice, logo, colours and music for next time.
- If their message already gives the topic and other choices and they want no questions, skip the screen and use 30 seconds, the language they asked for or else English, that language's first voice, no logo, the style that fits the topic, its own colours and music for the rest.
- If they pasted a list of answers from the screen, use that and don't open it again.
- If no browser can open on this computer, or they prefer the chat, ask in the chat one question at a time: topic; animation style; their own pictures or clips; length (15, 30, 45 or 60 seconds); language (English, Hindi or Bengali); voice; logo or watermark and which top corner; colours; music; where they will post; anything it must include. Use the AskUserQuestion tool for the choices.

Using the answers:
- `style` goes in as it is. If it is `auto`, or missing from pasted answers, pick the style from the table below and say which one when you show the script. If they picked one that doesn't suit the topic, use it anyway.
- `media` lists their own pictures and clips, with a note on what each shows. See "Their own pictures and clips".
- `length`, `language`, `voice` and `music` go into `video.json` as they are. See "Languages".
- `watermark` goes in as it is. For an image, copy `videos/assets/logo.*` to the same path inside the video's own folder.
- `colors` has `main` and `accent`. Set `sky` to `main` and `sun` to `accent`, use `main` as the leading colour, and check that text stays readable.
- `platforms` says which post text to show at the end.
- `notes` is what the video must include. Treat a claim in it like any other: check it first.
- If the topic is broad, pick the most surprising angle and say which one when you show the script.

For a change to a finished video, don't open the screen. Ask only what you need to know.

## Languages
- `language` is `en`, `hi` or `bn`. The voice must speak the same language, or the command stops.
- Write the script in that language and its own script: Devanagari for Hindi, Bengali letters for Bengali. Write it fresh in natural, everyday speech. Don't translate an English script word by word.
- Common English words are fine where people really say them. Spell them in Hindi or Bengali letters if the voice should say them the local way.
- Tags in the pictures, the cover, the titles, captions and first comment use the same language. Hashtags can mix it with English. Keep the chat in the language the person writes in, and show the script with a short English meaning if they write in English.
- End sentences with `।`, `?` or `!`. `at('शब्द')` and `beat:word` take the word exactly as written in `say`, without punctuation.
- Hindi and Bengali word times are estimated from the sounds and the pauses, so they can be about 0.2 seconds off. English ones are measured. Put a comma before a word that a big move depends on.
- Hindi and Bengali take longer to say. Aim for about 20% fewer words than the table under "Steps", then check the length NOTE.
- You can't hear the result. Ask the person to listen for wrongly said names and numbers, and respell those words.

## Match the pictures to the topic
The video must look like its topic. A viewer with the sound off should know what it is about. Never carry the look or the drawings of an earlier video over to a new topic.

| Topic | Style | What to show |
|---|---|---|
| Countries, politics, war, trade, history, travel, climate | `atlas` | Real maps that fly between places, countries that light up, flags, routes, pins |
| People, true stories, crime, mysteries, companies, money, news | `dossier` | Real photos, typed notes, documents, red marker, stamps, string |
| Body, mind, food, animals, nature, everyday science | `cut` | The thing itself, drawn large, and what happens inside it |
| Machines, technology, space, buildings, numbers | `blueprint` | Line drawings that build up, cutaways, notes with leader lines, counting numbers |
| Lessons, maths, study tips, how-to | `chalk` | Chalk drawings that build up step by step, sums, labelled diagrams |
| AI, apps, the internet, gaming, the future | `neon` | Glowing outlines, networks, screens, signals that travel |
| Sport, myths, jokes, surprising mistakes | `comic` | Big characters and objects with thick outlines, bursts, speed lines |
| Food, music, films, brands, culture, nostalgia | `retro` | Large simple shapes, warm stripes, sun rays, the object as a poster |

The style sets the look, not the content. A map works in every style, and so do photos.

## Their own pictures and clips
- Look at every picture before you write the script. For a clip, run `node "${CLAUDE_PLUGIN_DATA}/tool/find.mjs" look <file>` and open the sheet it makes. Use the note, but trust what you see.
- Copy each file from `videos/<file>` to `videos/<name>/assets/`, with a short plain name, and list it in `media`.
- Every file appears in the video, at the moment the voice talks about it, for at least two seconds. Write the script so that there is such a moment. If one really doesn't fit, ask before you leave it out.
- Show it large: `backdrop()` for a photo with room around the subject, `picture()` for the rest. Keep faces, products and text whole, not cropped. Use `natural: true` for products, logos and screenshots, so their colours stay true.
- A clip plays without its own sound, from its first 20 seconds.
- For pasted answers, the files are attached to the message. If they are missing, ask for them.

## Steps
1. **Check the facts** on the web. Keep the sources for anything surprising.
2. **Write the script** in `videos/<name>/video.json`, with short spoken sentences. Open with the surprise, never a greeting. Prefer "mostly" over a claim that is too strong.

   | Length | Words, about | Beats |
   |---|---|---|
   | 15 seconds | 40 | 3 to 4 |
   | 30 seconds | 85 | 5 to 7 |
   | 45 seconds | 130 | 7 to 9 |
   | 60 seconds | 170 | 9 to 12 |
3. **Show the script and wait for a yes.** Skip this only if they asked you not to stop.
4. **Plan the pictures.** Read the drawing guide `${CLAUDE_PLUGIN_ROOT}/skills/make-video/visuals.md` and the example it names, under `${CLAUDE_PLUGIN_ROOT}/tool/examples/`. For each beat, write one line in `videos/<name>/pictures.md`: what the viewer sees, where it comes from (map, photo, their own file, pictogram, own drawing) and what moves. Then draw it in `videos/<name>/scenes.js`, one function per beat id.
5. **Look before rendering.** Run with `--stills` and open `out/stills.jpg`. Fix overlaps, cropped shapes and empty scenes. Then ignore the captions: could someone tell the topic from the pictures alone? If not, redraw those beats. Check that the logo is readable on every background. If the command prints a NOTE about the length, fix the script and tell them what changed.
6. **Render**, then check frames at the scene changes.
7. **Write `post.json`**, run with `--post`, and open `out/cover.jpg`. The file needs all three apps, but show them only the ones they picked.
8. **Give them** the video, the cover and the post text, with the sources. Offer to post it only if they have asked about posting.

Commands, run from the folder that holds `videos/`:

- `node "${CLAUDE_PLUGIN_DATA}/tool/find.mjs" photo "Taj Mahal" <name>` finds free photos; `icon`, `line` and `flag` find pictograms
- `node "${CLAUDE_PLUGIN_DATA}/tool/make.mjs" <name> --stills`
- `node "${CLAUDE_PLUGIN_DATA}/tool/make.mjs" <name>`, which takes a minute or two
- `node "${CLAUDE_PLUGIN_DATA}/tool/make.mjs" <name> --post`

Results are in `videos/<name>/out/`.

## Script file
- `beats[].say` is what the voice says. `hold` adds a pause in seconds.
- `sfx`: `hum`, `whoosh`, `pop` or `clap`. Times are `beat`, `beat.end` or `beat:word`, with an optional `+0.3`. `until` is for `hum`. Whooshes between scenes are automatic.
- `quiet` lists spans without background notes. `"music": false` turns them off.
- `language`: `en` (the default), `hi` or `bn`.
- `voice`: English `af_heart`, `af_bella`, `af_sarah`, `af_nicole` (whisper), `am_michael`, `am_fenrir`, `am_puck`, `am_onyx` (deep), `bf_emma`, `bf_isabella`, `bm_george`, `bm_fable`. Hindi `hf_alpha`, `hf_beta`, `hm_omega`, `hm_psi`. Bengali `bn_15` and `bn_12` (women), `bn_0` and `bn_9` (men). The first Bengali video downloads 77 MB, and the post text gets a credit line for the voice by itself. Keep it: the licence asks for it.
- `speed` changes how fast the voice talks. 1 is normal; stay between 0.9 and 1.15.

- `style`: `atlas`, `dossier`, `cut`, `blueprint`, `chalk`, `neon`, `comic` or `retro`.
- `media`: the person's own files, such as `["assets/shop.jpg"]`. The command prints a NOTE for any that no scene uses.
- `borders`: `india` (the default) draws India's outline as the Government of India does. `world` draws the lines of control. Crimea is part of Ukraine in both, as in the UN General Assembly resolutions.
- `length` is the number of seconds they asked for. The command warns when the video is more than 10% off.
- `watermark` is `{ "text": "@name", "corner": "right" }` or `{ "image": "assets/logo.png", "corner": "left" }`. `plate: true` puts a logo on a white card, for a logo that is hard to see. `size` scales it, with 1 as normal.
- `colors` replaces the style's colours by name: `ink`, `paper`, `tomato`, `sky`, `sun`, `mint`, `plum`. Keep `ink` dark and `paper` light, because captions use them. Example: `{ "sun": "#ff8a00" }`.

## Scenes
- A scene gets the canvas and `{ t, dur, p, at }`. `at('word')` is the second that word is said. Tie every move to a word.
- Draw from `t` only, with no randomness and no saved state, because frames are drawn out of order.
- Import helpers from `/engine/kit.js` and maps from `/engine/map.js`. Draw topic-specific shapes in the video's own `scenes.js`.
- The canvas is 1080 x 1920. Keep the picture between y 230 and 1300. Captions sit at y 1420. App buttons cover everything below 1550.
- One meaning per colour through the whole video. Use `C.tomato`, `C.sun` and so on, never fixed colours for the background, so the style decides the look.
- Something moves in every second. Tags are one to three words.

## Post details
- `cover`: `at` is the moment to use, written like the times above. `lines` is one to three short lines that raise a question.
- Titles: three options that say the surprise in under about 60 characters, true to the video.
- Captions: the hook first, because apps cut off the rest. One clear reason to share or comment.
- Hashtags: 3 to 5 specific ones for each app. More than 5 is refused.
- Look up what people search for on this topic now; don't guess at trends.
- Never promise views, and never write a claim the video doesn't support.
- Set `realisticSyntheticMedia` to true if the video shows realistic AI-made people, places or events. Set `madeForKids` to true only if the person says the video is for children.
