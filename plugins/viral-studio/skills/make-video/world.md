# 3D stories: style `world`

A short story about how a thing works or is built, told in a small 3D world. The viewer sees a person use the thing, then the camera goes inside. Read `tool/examples/hand-pump/` first, then the comments in `tool/engine/world3d.js`. Everything is drawn on the person's computer with free code. Never use a paid service, an AI video service or a model from the web.

## What makes it work
1. **Start with the act.** In the first second a person does something, and something strange follows from it. No title, no greeting.
2. **One question, then steps.** Each beat has one cause and one effect, in plain words: "Handle up, the valve opens." Say what the viewer is seeing at that moment.
3. **Let the obvious idea fail first.** Show why the simple way does not work. The clever part then feels earned.
4. **Cut it open.** Machines, pipes, walls and the ground are cut, so that the parts inside can be seen moving.
5. **One world.** Build it once in `preload()` and let the camera travel. A new place needs a new `world()`, at most two or three in a Short.
6. **The camera never rests**, but it never spins without a reason either. A new view about every 2 to 4 seconds: whole thing, inside, close, back out.
7. **Come back to the person** at the end, with the view the story argues for.

## The physics must be right
- Every linked part moves together. Work out one number that drives them all, such as the height of the piston, and place everything from it in one function, like `set()` in the example.
- Look up which part moves which way, and in what order valves open and close. Then check the stills against that.
- Show real sizes in one scale where you name them: if 40 m and 10 m are both marked, the marks must be in proportion. If you must cheat, say "not to scale" in a label.

## How to build
```js
import * as D from '/engine/world3d.js';
let w, wheel, ravi;
export function preload() {
  w = D.world({ sky: 'day' });                                   // day, dusk, night, cloudy, room, deep
  w.add(D.put(D.box(120, 0.1, 120, D.mat('grass', '#6d9f3e'), 0), 0, -0.1, 0), D.hills(), D.grass({ r: 6 }));
  w.add(D.put(D.tree({ seed: 3 }), 3, 0, -5));
  ravi = w.add(D.person({ shirt: '#2f8f8b', glasses: true }));
}
export const scenes = { open(c, { t, dur, at }) {
  ravi.userData.pose({ at: [0, 0, 0], look: [1, 1, 1], right: [0.4, 1.1, 0.3], mood: 'surprised', t });
  const view = D.shot(t, [[0, [2, 1.6, 5], [0, 1, 0], 42], [dur, [1, 1.5, 3], [0, 1.1, 0], 40]]);
  w.aim(view.look);                                              // sharp shadows where the camera looks
  D.draw(c, w, view);
  D.label(c, 'Valve', [0, 1, 0], [800, 700], (t - at('valve')) / 0.3);
} };
```
- Units are metres, y is up, the camera looks from +z. A person is about 1.7 high.
- **Surfaces**: `mat(kind, colour)` with plain, wood, concrete, plaster, brick, soil, sand, rock, grass, metal, rust, cloth, tiles, asphalt. `liquid()` and `glass()`. `glow` makes a thing shine.
- **Shapes**: `box`, `cylinder`, `ball`, `turned` (cups, bells, bottles), `plate` (any outline, with holes), `pipe`, `gear`, `wheel`, `rock`, `many`. Things stand on y = 0. `put(thing, x, y, z, rx, ry, rz)` places it, `group(...)` joins it.
- **Cut open**: `earth({ gap, layers })` for the ground, `cutPipe` for pipes and tanks, `filling` for what is in them, `room` for a room without a front wall. Build a cut machine from parts that are open to +z.
- **Moving**: `stream`, `flow`, `smoke` and `sea` have `.userData.move(t, amount)`. `arrow` shows a force. Turn and move everything else yourself, from `t` only.
- **Places**: `house`, `tree`, `bush`, `hills`, `table`. Build the subject of the story yourself, from 15 to 60 parts, with rims, bolts, edges and handles. A plain box is not a machine.
- `THREE` is there for anything else.

## People
- `person({ hair, hat, kurta, beard, glasses, apron, shirt, trousers, skin })`. Give each story its own person. Don't copy a character from another channel.
- `pose({ at, face, walk, look, left, right, grip, lean, crouch, sit, talk, mood, t })`. Hands reach the points you give, so put them on the handle and move both together. `walk` is the distance walked: set `at` to the same distance. Always pass `t`, so that they blink and breathe.
- Hands reach about 0.5 m from the shoulder. If an arm looks stretched, move the person closer.
- Mood follows the story: `surprised` when it fails, `happy` when it works.

## Words and sound
- 2.6 to 3 words a second. Short sentences. Captions show themselves.
- `label()` for two to five names in the whole video, each with its line on the right part and on screen while the part is named. Keep labels between y 330 and 1250, and don't let a line cross the captions.
- `lofi` or `house` with `musicGain` 0.6 to 0.8. One `sfx` where a thing hits, opens or splashes.

## Before the render
- Open the stills. Is the person whole in the picture? Does a part float, or go through another? Is the cut clear? Are the labels on the right parts?
- **Tell the person how long it takes.** With a graphics card such as a GTX 1660 SUPER, 30 seconds of video draws in under a minute. Without one it can take half an hour or more. Fewer grass blades and fewer leaves make it faster.
- Say what it is when asked: a clean 3D cartoon. It does not look like a film or like an AI video tool, and it cannot show a real person's face.
- `realisticSyntheticMedia` stays false.
