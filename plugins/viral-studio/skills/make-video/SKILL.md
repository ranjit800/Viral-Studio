---
name: make-video
description: Viral Studio. Makes narrated, animated videos: explainers, 3D stories about how things work, study videos with real code on screen, and product videos from real product photos, in English, Hindi or Bengali. Short and tall, or 5 to 10 minutes and wide, with a cover image, titles, captions and hashtags. Use when the person says "create a video using my Viral Studio", "make ads for all products in this folder", or names Viral Studio, asks for an explainer, 3D story, lesson, product promo, YouTube video, Short, Reel or TikTok, wants to change one made here, or wants post details for one.
---

# Make a video with Viral Studio

Videos live in the person's current folder, under `videos/<name>/`. Use short names with letters, digits and hyphens. Never write inside the plugin's own folder.

## Before the first video in a session
Run this. It installs once and is quick after that. Every command below also goes through `run.mjs`, which brings an out-of-date copy up to date by itself, so never call the scripts in the data folder directly:

`node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" setup`

It needs Node.js 20 or newer, and Chrome or Edge. The first video also downloads voice files from huggingface.co: about 200 MB, and 660 MB more for the natural English voices or 930 MB for the Hindi ones. If something is missing, say what to install and stop.

## Ask first, on the question screen
A new video starts with the question screen, not with questions in the chat. After setup, say one line, such as "I've opened the question screen in your browser", and run this from the person's folder:

`node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" ask`

- It waits for the person, up to 30 minutes, so run it in the background and continue when it finishes. If you can't, run it in the foreground with the longest timeout you have.
- It prints a link. Give the person that link in case the browser didn't open.
- It prints `ANSWERS` and the answers, and saves them in `videos/answers.json`. It remembers voice, logo, colours and music for next time.
- **Several products at once**, such as "make ads for all products in this folder": open the screen in the same way, but with `ask bulk`, or `ask bulk <folder>` if they named one. It has one card for each product. Photos in the folder, or in its `photos` or `products` folder, are on the cards already. Open it straight away, **also when the folder has no photos**, because they can add them on the screen. Never ask for photos or details in the chat first. Then follow "Many products in one go" in `kinds.md`.
- If their message already gives the topic and other choices and they want no questions, skip the screen and use 30 seconds, the language they asked for or else English, that language's first voice, no logo, the style that fits the topic, its own colours and music for the rest.
- If they pasted a list of answers from the screen, use that and don't open it again.
- A person can also pick "Many products" on the normal screen. Then `kind` is `bulk`.
- If no browser can open on this computer, or they prefer the chat, ask in the chat one question at a time: kind (explainer, 3D story, study video or product video); topic; for a study video, who is learning; for a product, the facts on the pack and how they are connected to it (paid, gifted, their own, none); their own view, or none if they want you to research it; animation style; a YouTube video they like, if any, and what they like about it; their own pictures or clips; length (15, 30, 45 or 60 seconds, or 5, 8 or 10 minutes); language (English, Hindi or Bengali); for a product, music only, voice and music, or voice only; voice; logo or watermark and which top corner; colours; music (soft notes, one of the six tracks below, their own file, or none); where they will post; anything it must include. Use the AskUserQuestion tool for the choices.

Using the answers:
- `kind` goes in as it is. For `lesson` and `product`, read `${CLAUDE_PLUGIN_ROOT}/skills/make-video/kinds.md` before you write.
- `kind: "story"` is a 3D story. Read `${CLAUDE_PLUGIN_ROOT}/skills/make-video/world.md` before you write. `cast` says who is in it: `auto`, `woman`, `man`, `builder` or `none`. In `video.json` use `"kind": "story"` and `"style": "world"`.
- `angle` is the person's own view, and the video is built around it. Correct their spelling, translate Hinglish, and keep their meaning. Put it in `angle` with `"from": "person"`. If the facts say their view is wrong, tell them, and offer the closest view that is true.
- **No view from them** means that `angle` is empty, or holds an order instead of a view, such as "research karle", "you decide" or "pata nahi". Don't ask for one in the chat. Do the work yourself: search the web, open at least three good pages (five or more for a long video), and note what most people believe, what the evidence says, and the detail that surprises. Choose the strongest view that the sources support, one that a plain summary would not give, and put it in `angle` with `"from": "claude"`. Say it in one line when you show the script. An order with a direction in it, such as "research karle, UPI fraud pe focus", sets the direction. For a study video the view is the mistake learners make most. For a 3D story it is the clever part that most people miss. For a product, write it only from the pack, the brand's own page or what the person told you, never from reviews, and never as if someone had used it.
- `format` goes in as it is. For `long`, see "Long videos".
- `style` goes in as it is. If it is `auto`, or missing from pasted answers, pick the style from the table below and say which one when you show the script. If they picked one that doesn't suit the topic, use it anyway.
- `reference` is a YouTube video they like, or null. Watch it before you write the script. See "A reference video".
- `media` lists their own pictures and clips, with a note on what each shows. See "Their own pictures and clips".
- `length`, `language`, `voice` and `music` go into `video.json` as they are. See "Languages". `voice: "none"` means music only: see "Music only". If `music` is a file, copy it from `videos/<file>` to `videos/<name>/assets/` and use that path.
- `watermark` goes in as it is. For an image, copy `videos/assets/logo.*` to the same path inside the video's own folder.
- `colors` has `main` and `accent`. Set `sky` to `main` and `sun` to `accent`, use `main` as the leading colour, and check that text stays readable.
- `platforms` says which post text to show at the end.
- `notes` is what the video must include. Treat a claim in it like any other: check it first.
- If the topic is broad, pick the part that fits their view best and say which one when you show the script.

For a change to a finished video, don't open the screen. Ask only what you need to know.

## Every video is its own
YouTube doesn't pay for videos that look mass-produced: the same storyline again with new words, slideshows, or lightly changed copies. Nothing here can promise what YouTube decides, so never say that it will approve or pay. What you can do is make each video a new piece of work:
- **A view.** The script argues for `angle`. It says something that a summary of the topic would not say, and it comes back at the end.
- **A story shape that fits this topic.** Choose `structure` by what the topic is, not by what worked last time.

  | `structure` | The story |
  |---|---|
  | `mystery` | Something makes no sense, and is uncovered step by step |
  | `myth` | What most people believe, where it breaks, what replaces it |
  | `journey` | Follow one thing through every place it goes |
  | `timeline` | Dates, each causing the next |
  | `versus` | Two sides, on the same points |
  | `case` | One real event told closely, then what it shows |
  | `inside` | One object, layer by layer |
  | `whatif` | Change one thing and follow what breaks |
  | `ladder` | Each answer raises a bigger question |
  | `verdict` | Evidence for, evidence against, a judgement |
- **New drawings.** Write the scenes from nothing for this topic. Never copy `scenes.js` from an earlier video or an example. Shared helpers from the tool are fine.
- **Another look.** Each style has three `tone`s. Take a different one from last time, or another style if the topic allows.
- **No false voice.** The narrator never claims to be a person with a job or an experience. Quote named sources instead.

`videos/history.json` remembers earlier videos. The final render compares the new one with them, and **stops** when something is too close. Fix each `CHANGE` line in the script, the look or the drawings. Don't change words only to slip past the check. Use `--anyway` only when the person has read the lines and still wants it. A fixed logo, sign-off or intro is fine.

## Languages
- `language` is `en`, `hi` or `bn`. The voice must speak the same language, or the command stops.
- Write the script in that language and its own script: Devanagari for Hindi, Bengali letters for Bengali. Write it fresh in natural, everyday speech. Don't translate an English script word by word.
- Common English words are fine where people really say them. Spell them in Hindi or Bengali letters if the voice should say them the local way.
- Tags in the pictures, the cover, the titles, captions and first comment use the same language. Hashtags can mix it with English. Keep the chat in the language the person writes in, and show the script with a short English meaning if they write in English.
- End sentences with `।`, `?` or `!`. `at('शब्द')` and `beat:word` take the word exactly as written in `say`, without punctuation.
- Hindi and Bengali word times are estimated from the sounds and the pauses, so they can be about 0.2 seconds off. English ones are measured. Put a comma before a word that a big move depends on.
- Hindi and Bengali take longer to say. Aim for about 20% fewer words than the table under "Steps", then check the length NOTE.
- A long video needs about 20% fewer words too, compared with the table under "Long videos".
- In a study video the code itself stays as it is, in Latin letters. Spell a keyword in Hindi or Bengali letters in `say`, such as `लेट` for `let`, so that the voice says it right. Comments in the code can be in the video's language, because they are shown on screen.
- For a product video, copy the facts from the pack as they are, then say them in the video's language without making them stronger.
- You can't hear the result. Ask the person to listen for wrongly said names and numbers, and respell those words.

## Match the pictures to the topic
The video must look like its topic. A viewer with the sound off should know what it is about. Never carry the look or the drawings of an earlier video over to a new topic.

| Topic | Style | What to show |
|---|---|---|
| Countries, politics, war, trade, history, travel, climate | `atlas` | Real maps that fly between places, countries that light up, flags, routes, pins |
| People, true stories, crime, mysteries, companies, money, news | `dossier` | Real photos, typed notes, documents, red marker, stamps, string |
| Body, mind, food, animals, nature, everyday science | `cut` | The thing itself, drawn large, and what happens inside it |
| Machines, technology, space, buildings, numbers | `blueprint` | Line drawings that build up, cutaways, notes with leader lines, counting numbers |
| How a machine, a building or something hidden works, told with people | `world` | A small 3D world, cut open where the story needs it. See `world.md` |
| Lessons, maths, study tips, how-to | `chalk` | Chalk drawings that build up step by step, sums, labelled diagrams |
| AI, apps, the internet, gaming, the future | `neon` | Glowing outlines, networks, screens, signals that travel |
| Sport, myths, jokes, surprising mistakes | `comic` | Big characters and objects with thick outlines, bursts, speed lines |
| Food, music, films, brands, culture, nostalgia | `retro` | Large simple shapes, warm stripes, sun rays, the object as a poster |
| Any product with a clear photo of its pack | `studio` | The real pack as a solid object that spins, lands, splashes and floats, with its ingredients flying past the lens |

The style sets the look, not the content. A map works in every style, and so do photos.

## Their own pictures and clips
- Look at every picture before you write the script. For a clip, run `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" find look <file>` and open the sheet it makes. Use the note, but trust what you see.
- Copy each file from `videos/<file>` to `videos/<name>/assets/`, with a short plain name, and list it in `media`.
- Every file appears in the video, at the moment the voice talks about it, for at least two seconds. Write the script so that there is such a moment. If one really doesn't fit, ask before you leave it out.
- Show it large: `backdrop()` for a photo with room around the subject, `picture()` for the rest. Keep faces, products and text whole, not cropped. Use `natural: true` for products, logos and screenshots, so their colours stay true.
- A clip plays without its own sound, from its first 20 seconds.
- For pasted answers, the files are attached to the message. If they are missing, ask for them.

## A reference video
`reference` has `link`, `title`, `like` (`look`, `pace`, `motion`, `story`) and `note`, in their own words. It is there for ideas. It guides only what is in `like` and `note`.

**Watch it in a browser you can take screenshots of**: the Claude app's built-in browser, or else Claude in Chrome. Look for the tools with a tool search for "browser screenshot" before you decide that you have none.
1. Open `link` in a new tab. Decline optional cookies. If an ad plays, wait for it. Never sign in, and never go around an age or region limit.
2. Pause the video, move it to a moment and take a screenshot. With a script tool: `const v = [...document.querySelectorAll('video')].sort((a, b) => b.videoWidth - a.videoWidth)[0]; v.pause(); v.currentTime = 3; await new Promise((r) => setTimeout(r, 900)); [v.currentTime, v.duration]`. Without one, use the player's own keys. Check that the screenshot shows the video itself, not a spinner, an ad or a black box.
3. For a Short, look about once a second. For a long video, look at the first 30 seconds closely, then at about ten moments across the rest. Where something moves, take two or three close together, such as 3.0, 3.2 and 3.4, to see how it moves.
4. Close the tab. Never download the video, save its frames or sound, or use a tool that does.

**If you can't see it** (no such browser, private, removed, limited, or black screenshots), say so in one plain sentence, with the reason. **Never guess** its style from the title, the thumbnail, the channel or what you remember. Ask once for 4 to 8 screenshots or a screen recording in the chat, or for a few words on what they like. If they have none, go on without it.

Then write down what you saw, as `reference` in `video.json`, or once at the top of `bulk.json`:
```json
"reference": { "link": "https://www.youtube.com/shorts/...", "seen": "browser",
  "moments": ["0:01 empty orange stage, soft glow in the middle", "0:02 the can drops in from the top", "..."],
  "pace": "a new picture about every 1.2 seconds, one long hold at the end", "motion": "things drop in and settle with a small bounce",
  "different": ["the pack rises out of water instead of dropping", "our own colours, taken from the pack"] }
```
- `seen` is `browser`, `pictures` (they sent screenshots or a recording), `words` (they only described it) or `no`. The command stops if `moments` or `different` are missing, and prints a NOTE when the video was not viewed. Pass that on.
- **Take ideas, not the work.** Never use its footage, music, logo, characters, words or script, and never rebuild it shot by shot. If the person asks for an exact copy, say that it can be blocked for copyright and is unlikely to earn, and offer the same feeling with their own story.
- Facts still come from your own sources, not from the video.
- You can't hear it. Never describe its music or voice. Choose the music by the pace you saw, and say so.
- If it doesn't fit the style, motion or music they picked, their own choice wins.
- When you show the script, say in one or two lines what you took from it and what is different.

## Steps
1. **Check the facts** on the web. Put the pages you really opened in `sources`, two or more. They go into the description.
2. **Write the script** in `videos/<name>/video.json`, with short spoken sentences. Open with the surprise, never a greeting. Prefer "mostly" over a claim that is too strong.

   | Length | Words, about | Beats |
   |---|---|---|
   | 15 seconds | 40 | 3 to 4 |
   | 30 seconds | 85 | 5 to 7 |
   | 45 seconds | 130 | 7 to 9 |
   | 60 seconds | 170 | 9 to 12 |
3. **Show the script and wait for a yes.** Say which view, story shape and look you chose, in one line. Skip this only if they asked you not to stop.
4. **Plan the pictures.** Read the drawing guide `${CLAUDE_PLUGIN_ROOT}/skills/make-video/visuals.md` and the example it names, under `${CLAUDE_PLUGIN_ROOT}/tool/examples/`. For each beat, write one line in `videos/<name>/pictures.md`: what the viewer sees, where it comes from (map, photo, their own file, pictogram, own drawing) and what moves. Then draw it in `videos/<name>/scenes.js`, one function per beat id.
5. **Look before rendering.** Run with `--stills` and open `out/stills.jpg`. Then run with `--check`, and fix what it says. Fix overlaps, cropped shapes and empty scenes. Then ignore the captions: could someone tell the topic from the pictures alone? If not, redraw those beats. Check that the logo is readable on every background. If the command prints a NOTE about the length, fix the script and tell them what changed.
6. **Render**, then check frames at the scene changes.
7. **Write `post.json`**, run with `--post`, and open `out/cover.jpg`. A long video needs only `youtube`. A Short needs all three apps, but show them only the ones they picked.
8. **Give them** the video, the cover and the post text, with the sources. Offer to post it only if they have asked about posting.

Commands, run from the folder that holds `videos/`:

- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" find photo "Taj Mahal" <name>` finds free photos; `icon`, `line` and `flag` find pictograms
- the same command with `find sharpen <photo>` makes a small product photo larger and clearer, and `find beat <file>` finds the speed of a music file
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" make <name> --stills` (`--chapter=2` for one chapter)
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" make <name> --check` compares it with earlier videos and finds scenes that stand still
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" code <name>` runs the snippets of a lesson
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" make <name>`, which takes a few minutes for a Short
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" make <name> --post`
- `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" bulk` makes one ad for each product in `videos/bulk.json`, then `bulk --render`. See "Many products in one go" in `kinds.md`

Results are in `videos/<name>/out/`.

## Long videos
`"format": "long"` makes a wide video, 1920 x 1080. Use it for 5 to 10 minutes. It is for YouTube only.

| Length | Words, about | Chapters | Beats |
|---|---|---|---|
| 5 minutes | 780 | 6 to 8 | 35 to 45 |
| 8 minutes | 1250 | 7 to 9 | 55 to 70 |
| 10 minutes | 1550 | 8 to 10 | 70 to 85 |

- Tell them before you start that a long video uses much more of their Claude plan than a Short, and that the final render can take from ten minutes to an hour on their computer.
- Replace `beats` with `chapters`: `[{ "title": "...", "beats": [...] }]`. The titles become YouTube chapters.
- Write the outline first: one line for each chapter, with the question it opens and the one it answers. Show it together with the script.
- The first 30 seconds show the strangest thing in the video and say what the viewer will know at the end. Every chapter opens a new question before it closes the old one. Never pad: if there is not enough to say, suggest a shorter length.
- Draw one file for each chapter, `scenes/1-name.js`, `scenes/2-name.js` and so on. Shapes used in several chapters go in `scenes/_shared.js`.
- Work chapter by chapter: draw one, look at it with `--stills --chapter=1`, fix it, then go on. If a limit stops you, the finished chapters are saved, and "continue my video" picks up from there.
- Run the final render in the background, and tell them how much time is left from what it prints. After a change, only the changed chapters are drawn again.
- Use `P` from the kit for places on the screen, because the picture is wide: `P.x`, `P.y`, `P.w` and `P.h` give the part above the captions.

## Script file
- `kind`: `explainer` (the default), `story`, `lesson` or `product`. `angle`: `{ "text", "from" }`. `structure`, `tone` and `sources`: see above.
- `motion`: only for product ads in `studio`: `slam`, `splash`, `float`, `spotlight`, `stage`, `tiles`, `sticker` or `carousel`. Pick what suits the product. See `kinds.md`.
- `reference`: what you took from a YouTube video the person likes. See "A reference video".
- `tone`: `atlas` has `day`, `night`, `vintage`. `dossier` has `cork`, `steel`, `felt`. `cut` has `bright`, `garden`, `dusk`. `blueprint` has `blue`, `chalk`, `paper`. `chalk` has `green`, `black`, `blue`. `neon` has `violet`, `acid`, `ember`. `comic` has `sunny`, `hero`, `candy`. `retro` has `cream`, `teal`, `mustard`. `studio` has `sunlit`, `fresh`, `night`. `world` has `day`, `golden`, `moon`.
- `beats[].say` is what the voice says. `hold` adds a pause in seconds.
- `sfx`: `hum`, `whoosh`, `pop`, `clap`, `boom`, `riser`, `splash`, `tick` or `shine`. Times are `beat`, `beat.end` or `beat:word`, with an optional `+0.3`. `until` is for `hum`. Whooshes between scenes are automatic, except in `studio` and without a voice.
- `music`: `true` for soft notes, `false` for none, a track, or a file such as `"assets/song.mp3"`. Tracks: `pop` (sunny, 120 beats a minute), `house` (warm, 122), `tropical` (marimba, 104), `hype` (hard, 140), `lofi` (slow, 84), `luxe` (calm, 92). They are made by the tool, so nothing needs a licence. `drop` is the moment the drums come in, such as `"spf"`, and `calm` lists spans without drums: `[["feel", "feel.end"]]`. A track goes down under the voice by itself. `musicGain` changes how loud it is.
- For their own file: `musicStart` is the second to start from. Ask once if they may use it in this video. A song they only bought or streamed is not enough. If its licence asks for a credit, put it in the description in `post.json`.
- `quiet` lists spans without soft notes.
- `language`: `en` (the default), `hi` or `bn`.
- `voice`: for English, prefer the natural storytellers: `story_oliver` (British man), `story_james` (American man), `story_arjun` and `story_kabir` (Indian English men), `story_clara` (woman). The first one downloads about 660 MB, and each minute of speech takes about two minutes to make without a graphics card. They ignore `speed`. `feeling` in `video.json` sets how lively they are: 0.6 is normal, 0.4 is calm, 0.8 is excited. Every line is checked for missing words and said again if needed. When the command prints `LISTEN to this line`, write that line more simply, without symbols or abbreviations. Older, flatter English voices: `af_heart`, `af_bella`, `af_sarah`, `af_nicole` (whisper), `am_michael`, `am_fenrir`, `am_puck`, `am_onyx` (deep), `bf_emma`, `bf_isabella`, `bm_george`, `bm_fable`. Hindi: prefer `story_rohan` (man), `story_meera` (woman) or `story_dev` (man), which work the same way, download about 930 MB the first time, and take five to eight minutes for each minute of speech. They say about 2.5 words a second, faster than the older voices, so write enough words for the length the person asked for. Write every word in Hindi letters, English ones too (`यूपीआई`, `बैंक`), and numbers as words (`चालीस`). The older Hindi voices are `hf_alpha`, `hf_beta`, `hm_omega`, `hm_psi`. Bengali `bn_15` and `bn_12` (women), `bn_0` and `bn_9` (men). The first Bengali video downloads 77 MB, and the post text gets a credit line for a Bengali voice, Rohan and Meera by itself. Keep it: the licence asks for it.
- `speed` changes how fast the older voices talk. 1 is normal; stay between 0.9 and 1.15.
- `style`: `atlas`, `dossier`, `cut`, `blueprint`, `chalk`, `neon`, `comic`, `retro`, `studio` or `world`.
- `captions`: `false` hides the captions. Use it only when the scenes themselves show the words.
- `media`: the person's own files, such as `["assets/shop.jpg"]`. The command prints a NOTE for any that no scene uses.
- `borders`: `india` (the default) draws India's outline as the Government of India does. `world` draws the lines of control. Crimea is part of Ukraine in both, as in the UN General Assembly resolutions.
- `length` is the number of seconds they asked for. The command warns when the video is more than 10% off.
- `watermark` is `{ "text": "@name", "corner": "right" }` or `{ "image": "assets/logo.png", "corner": "left" }`. `plate: true` puts a logo on a white card, for a logo that is hard to see. `size` scales it, with 1 as normal.
- `colors` replaces the style's colours by name: `ink`, `paper`, `tomato`, `sky`, `sun`, `mint`, `plum`. Keep `ink` dark and `paper` light, because captions use them. Example: `{ "sun": "#ff8a00" }`.

## Music only
`"voice": "none"` makes a video without a voice, cut to the beat. It suits product ads of 6 to 20 seconds.
- Leave out `say`. Each beat has `count`, the number of musical beats it lasts (4 is one bar), and `show`, a list of the words on screen. `show` is not drawn by itself: draw it in the scene. The claim check reads it, so keep it complete.
- `at(2)` in a scene is two musical beats in, and `q` is the length of one. Put every cut, slam and new word on a beat. `sfx` times work the same way: `"hero:2"`.
- `outro` is how long the last chord rings, 1.2 seconds if you leave it out.
- With their own music, first run `find beat <file>` and set the `bpm` and `musicStart` that it prints.
- Six to twelve words in the whole video, one to three at a time, each on screen for at least a second.

## Scenes
- A scene gets the canvas and `{ t, dur, p, at }`. `at('word')` is the second that word is said. Tie every move to a word.
- Draw from `t` only, with no randomness and no saved state, because frames are drawn out of order.
- Import helpers from `/engine/kit.js` and maps from `/engine/map.js`. Draw topic-specific shapes in the video's own `scenes.js`.
- A Short is 1080 x 1920. Keep the picture between y 230 and 1300. Captions sit at y 1420. App buttons cover everything below 1550. A long video is 1920 x 1080, with the picture between y 80 and 880.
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
