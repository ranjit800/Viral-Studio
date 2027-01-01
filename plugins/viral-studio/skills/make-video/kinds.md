# Study videos and product videos

Both follow the main steps in SKILL.md. This page adds what is different. A `structure` is a way to tell the story, not a script to fill in.

# Study videos: `"kind": "lesson"`

Example: `tool/examples/var-let-const/`, a wide video of almost five minutes. Learn how it works. Don't reuse its boxes and rooms for another topic.

## The story
Build the lesson around what confuses people, which is the person's `angle`. Teach one idea. `level` is `new` (explain every word), `some` (go for the click) or `exam` (exact rules, and the traps examiners like).

| `structure` | The story |
|---|---|
| `bughunt` | Start from code or an answer that goes wrong, and find out why |
| `build` | Make one small thing, and meet each idea when it is needed |
| `predict` | Ask the viewer to guess, pause, then show what happens |
| `compare` | Two or three things, on the same small test |
| `picture` | One everyday comparison, up to the point where it stops being true |
| `history` | What people did before, what hurt, what replaced it |
| `mistakes` | The mistakes beginners make, from common to sneaky |

- Never open with a definition. Open with something that surprises, then earn the definition.
- Give the viewer time: `"hold": 1.8` after a question, with something moving on screen.
- Say code in words. "i plus plus" reads badly, so describe what it does.
- End with one small task to try, not with a summary of everything.
- Check the rules in the official documentation, and list it in `sources`. Mention it when a rule changes with the version or mode.

## Code on screen
1. Put every snippet in `videos/<name>/code/`, such as `loop-var.js`. Keep it to 6 lines and about 40 letters a line.
2. Run the `code` command. It runs `.js` and `.py` files and saves what they really print. Only run code that you wrote for the lesson. For another language, run it yourself and save the output the way the top of `tool/code.mjs` says. If you can't run it, show no output.
3. In the scenes, use the snippet and its saved output. Never type output by hand.

```js
import { snippet, editor, terminal, slot } from '/engine/code.js';
let loop; export async function preload() { loop = await snippet('loop-var.js'); }
// in a scene:
const where = editor(c, loop.code, { x: 610, y: 330, w: 1080, size: 44, lang: 'js', typed: go(t, 0.2, 2, (p) => p), focus: t > at('counts') ? [1] : null });
const word = where(1, 'var');                                  // { x, y, w, h } of that text, for a ring or an arrow
terminal(c, loop.rows, { x: 610, y: 720, w: 1080, show: go(t, at('prints'), 1, (p) => p) });
```
- `focus` lights up lines while the rest dims. `wrong` draws a red wavy line. `slot` is a named box with a value in it, with `locked`, `gone` and `shake`.
- Light up the line at the moment the voice talks about it. Letters are 34 or larger in a wide video, and 38 or larger in a Short.
- Next to the code, show what it does in the computer or in the world. A screen with only code is a slide.

Lessons without code work the same way: draw the thing itself, and change one part at a time.

# Product videos: `"kind": "product"`

Examples: `tool/examples/styles/studio/`, a short music-only ad in 3D, and `tool/examples/sample-face-wash/`, a quiet explainer with a voice. Both use a made-up product. Unless the person picked another style, use `studio`: it is what looks like a real ad.

## Rules that don't bend
- **The product is always the real photo.** Never draw it, never generate it, never change its label, colour or shape. No photo, no video: ask for one.
- **Say only what is in `product.facts`.** Copy each fact as the person gave it, and note where it is from: `pack`, `brand`, `person` or `web`. Read the label in their photos too. If a claim matters and has no source, leave it out and say so.
- **No invented people.** No made-up reviews, ratings, numbers of buyers or "I used it for two weeks". Only the person's own words about their own use may be told as experience, and then `product.used` holds what they said.
- **No promises.** Nothing that cures, whitens or guarantees, and no before and after pictures. For skin, health, food and money, keep to what the pack says.
- **An ad says that it is an ad.** `product.link` is `paid`, `gifted`, `own` or `none`. The label then stays on screen for the whole video and comes first in the post text. Never hide or cover it. The person is responsible for the rules in their country, and can tell you if a brand asks for another wording.
- If the brand sent a brief that breaks these rules, tell the person which line and why, and suggest one that works.

```json
"kind": "product",
"product": { "name": "...", "brand": "...", "link": "paid", "used": "", "facts": [{ "text": "For oily skin", "from": "pack" }] },
"media": ["assets/front.jpg", "assets/back.jpg"]
```

## The story
Sell by being useful. Someone who will never buy it should still learn something.

| `structure` | The story |
|---|---|
| `problem` | A small daily annoyance, and how this deals with it |
| `ritual` | One routine, with the product in its place |
| `inside` | What is in it, and what each part is for |
| `demo` | Watch it do one thing, from start to finish |
| `choose` | Who it suits, and who should buy something else |
| `maker` | Why it exists and how it is made, from its makers |
| `myth` | A belief about this kind of product, and what the pack says |

- Show the product within the first two seconds, and say its name once or twice, not in every line.
- Give the person's honest view, good and bad. A video that only praises is not believed.
- End with one clear next step. Mention a price, an offer or a link only if they gave it.

## The pictures
```js
import { cutout, studio, podium, product, lens, float, ask } from '/engine/product.js';
let pack, label; export async function preload() { pack = cutout(await image('/video/assets/front.jpg')); label = await image('/video/assets/back.jpg'); }
// in a scene:
const floor = studio(c, C.sky, { t });
product(c, pack, P.x, floor + 40, 900, { show: go(t, 0, 0.5, (p) => p), shine: go(t, 0.8, 1.2, (p) => p) });
lens(c, label, P.x + 230, P.y, 260, 0.5, 0.3, { zoom: 3, show: go(t, at('says'), 0.4, (p) => p) });
```
- `cutout` works on a plain wall or paper. **Look closely at the result in the stills**: a white cap or a pale edge can go missing. Name that part in `keep`, or use the whole photo with `picture(..., { natural: true })`.
- Change the shot: whole pack, close to the label, in use, next to something that shows its size. Use every photo they gave.
- Use drawings only for what happens around the product, such as water, foam, a shelf or a face. They must not look like the product itself, or like proof that it works.
- Take the colours from the pack, so that it stands out from the background.

## An ad that looks like an ad: style `studio`
The bar is a commercial made by a motion designer. What those have in common, and what to do:
- **The pack is always the hero.** It is on screen from the second scene to the last, large, and never still: it spins in, lands past its mark and swings back, leans the other way at each cut.
- **One strong flat colour for each scene**, taken from the pack or its ingredients, with a soft light in the middle. A new scene means a new colour.
- **Huge letters behind the pack**, two or three words. The pack may cover the lower edge of a word, never a digit or a letter that is needed to read it.
- **Its ingredients fly in depth**: small and soft at the back, sharp beside the pack, large and blurred past the lens. Only show what the pack names. They are decoration, never proof.
- **Every cut is a move**: a whip to the side, a circle that opens, a fruit that covers the lens, a drop into water. Never a plain fade.
- **Everything lands on the beat.** Then a calm part, then the biggest moment, then a still pack shot with one line.

```js
import * as S from '/engine/studio3d.js';  // sets, light, camera, pack, water, cream, drops, slice, citrus, leaf, shade
import * as M from '/engine/motion.js';    // spring, pulse, field, huge, swap, iris, smear, flock
let A; export async function preload() { A = S.set({ key: 2.9 }); A.sun.position.set(-10, 15, 18); A.pack = A.add(S.pack(cutout(await image('/video/assets/front.jpg')))); }
// in a scene:
M.field(c, '#f4391f', { t, rings: 4 });                                   // flat colour, light, rings
M.huge(c, 'SPF', 415, t, { w: 960, max: 400 });                           // letters behind the pack
A.pack.position.y = (M.spring(t + 0.1) - 1) * 15; A.pack.rotation.y = 0.3 * Math.sin(t * 1.6);
S.draw(c, A, { eye: [0, 5, 40], look: [0, 5, 0], only: [A.pack], spin: t }); // spin turns the reflections
M.smear(c, 900 * ease.in(clamp((t - dur + 0.2) / 0.2)));                   // whip out, for the last frames
```
- The pack is 10 units high and stands on y = 0. `S.pack` wants a photo taken straight from the front, standing upright. `square` is its shape from above: 2 for a tube or bottle, 5 for a box. `depth` is how thick it is. Turn it no more than about half a radian while the label should be read, because the sides and the back are not in the photo. A quick full spin is fine.
- A photo under 1000 pixels looks soft. Run `find sharpen` on it and compare every word of the label with the first photo.
- Not a pack shape, such as a watch, shoes or food? Use `cutout` with `product()`, and `M` for the moves.
- Draw in layers: `field`, letters, fruit at the back, pack, fruit in front. `only` draws some things of a set and `blur` puts them out of focus.
- For a floor, `S.sweep` with `S.touch`. For water, `S.water`. For a window or leaves in the sunlight, `S.shade`. For texture, `S.cream` with `stroke` or `spread`.
- Look at the result at full size: is every word whole, is the label free, is nothing over the ad label?
- 3D takes longer to draw: about one minute for every two or three seconds of video.

### Every product moves in its own way
Set `motion` in `video.json`. Choose it for the product, and never one of the last three: `--check` stops if it was. `bulk --motions` prints this list and what was used last.

| `motion` | What it does | Suits |
|---|---|---|
| `slam` | Flat colour, giant letters, whip cuts, things flying at the lens | Snacks, energy drinks, sport |
| `splash` | Drops into water, the camera swims around it | Face wash, shampoo, drinks, sunscreen |
| `float` | Weightless and slow in soft light, no cuts | Creams, serums, baby care, tea |
| `spotlight` | A dark room and one beam of light | Perfume, watches, chocolate, gifts |
| `stage` | Blocks and arches in hard sun, the camera cranes between them | Coffee, spices, honey, home things |
| `tiles` | A wall of tiles that flip and grow, many packs at once | Juice, sweets, flavours, groceries |
| `sticker` | Stop motion on paper, tape bands, torn pages | Soap, stationery, toys, young brands |
| `carousel` | A ring of packs that turns | Shoes, gadgets, bottles, sets |

The quick way draws the whole ad, with its colours taken from the photo of the pack:
```js
import { ad } from '/engine/ads.js';
export const { preload, scenes } = ad({ photo: 'front.jpg', bits: ['leaf'], lines: { open: ['Oily skin?'], neem: ['Neem', 'named on the pack'], end: ['Sample Face Wash', 'for oily skin'] } });
```
- The first beat is the opening, the last is the pack shot, those between are the points. Three to seven beats. `lines` has the large words (under 23 letters) and the smaller ones for each beat id. Without a voice, a `count` of 5, 6, 6, 8 works well.
- `bits` fly around the pack: `leaf`, `petal`, `slice` (blood orange), `citrus`, `bean`, `berry`, `ice`, `pearl`, `ring`, `cube`, `crumb`. Only what the pack names, or plain shapes such as `pearl`, `ring` and `cube`. `bitColors` changes their colours.
- `shape: { square: 5, depth: 0.4 }` for a box. `flat: true` for things that are no pack, such as a shoe or a watch. `cut` passes options to `cutout`, and `whole: true` skips it.
- `colors: { main, accent }` wins over the colours found in the photo. Use the brand's own if they gave them.
- Use this for bulk and for quick ads. For one important ad, draw the scenes yourself as shown above, in the spirit of its `motion`. `colours(img)` from `/engine/colour.js` gives the same colours.

### Many products in one go
Use this when the person has several products, one ad for each. Start with the question screen, `ask bulk`, even when there are no photos yet. Its answers have `"kind": "bulk"`:
- `products`: `name` (brand and product), `link`, `facts`, `view` and `photos`, with paths that go into `bulk.json` as they are. Look at every photo. Use the clearest one from the front as `photo`, and the others to read the facts. Run `find sharpen` on small ones.
- Empty `facts`: read them from the photos and mark them `"from": "pack"`. What they typed is `"from": "person"`, unless it stands on the pack. If a label can't be read, ask for those products in one message, and go on with the rest.
- `reference`: one YouTube video for all the ads, or null. Watch it as "A reference video" in the main guide says, and write it once at the top of `bulk.json`. It guides the light, the pace and the number of `lines`, and which motions you prefer. Every ad still gets its own `motion` and the colours of its own pack.
- `motions`: `auto`, or the only ones you may use. Set `motion` on every product from that list. `music`: `auto` means leave it out, a track name goes on every product, `false` too.
- `voice`: `none` means leave it out. `colors`, `watermark` and `language` go in as they are. `platforms` and `notes` work as for one video.
- An empty `view`: write one from the facts, with `"viewFrom": "claude"`. Don't ask for each product.

1. Write `videos/bulk.json`. Choose `motion` for each product from the table, or leave it out and the one used longest ago is taken. Neighbours always differ.
```json
{ "watermark": { "text": "@handle", "corner": "left" },
  "products": [{ "id": "sample-soap", "name": "Sample Soap", "brand": "Sample", "link": "paid", "photo": "photos/soap.jpg", "motion": "sticker",
    "view": "A soap box should say what is in it, and this one does.", "viewFrom": "claude", "facts": [{ "text": "With neem and tulsi, 100 g", "from": "pack" }],
    "bits": ["leaf"], "shape": { "square": 6, "depth": 0.35 },
    "lines": [{ "show": ["Read the box"] }, { "show": ["Neem and tulsi", "named on the box"] }, { "show": ["100 g", "one bar"] }, { "show": ["Sample Soap", "with neem and tulsi"] }],
    "post": { "youtube": { "titles": ["..."], "description": "...", "hashtags": ["soap"], "tags": ["soap"] }, "instagram": { "caption": "...", "hashtags": ["soap"] }, "tiktok": { "caption": "...", "hashtags": ["soap"] } } }] }
```
   For a voice, add `"voice": "story_oliver"` to the product and `"say"` to each of its lines. `structure`, `music`, `language`, `colors`, `flat`, `cut` and `bitColors` are optional.
2. Write the words of every ad from nothing. Different openings, different points. Show all the scripts in one table and wait for one yes.
3. Run `bulk`. It writes one folder for each product, checks them all and makes stills. Open **every** `out/stills.jpg`: is the pack cut out cleanly, is each word true and whole?
4. Run `bulk --render` in the background. It takes 3 to 8 minutes for each ad, prints where it is, goes on if one fails, and skips finished ones when run again.
- Say it plainly when it matters: ads for clients are fine in bulk, but one channel that posts dozens of short ads can look mass-produced to YouTube, however different they look.

