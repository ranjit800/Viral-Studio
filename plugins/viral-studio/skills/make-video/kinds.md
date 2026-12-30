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

Example: `tool/examples/sample-face-wash/`, with a made-up product.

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
