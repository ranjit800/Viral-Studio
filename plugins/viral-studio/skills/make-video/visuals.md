# Drawing guide

Read one finished example first, the one nearest to the topic, in the plugin's `tool/examples/` folder:

- `why-countries-intervene/`: a full `atlas` video, with one map running through all scenes
- `noise-cancelling/`: a full `cut` video
- `undersea-cables/`: a wide `atlas` video in three chapters
- `var-let-const/`: a wide study video of almost five minutes, with code on screen
- `sample-face-wash/`: a product video made from photos
- `styles/chalk/`, `styles/neon/`, `styles/comic/` and `styles/retro/`: two short scenes in each of these styles
- `styles/studio/`: a music-only product ad in 3D
- `hand-pump/`: a 3D story in `world`, one place that the camera travels through
- `styles/dossier/` and `styles/blueprint/`: one short scene in each of these styles

Learn how they work. Don't copy their pictures. The helpers are described in `tool/engine/kit.js` and `tool/engine/map.js`.

## Where pictures come from, in this order
`find` below is short for the `run.mjs` command with `find` from the skill.

1. **The person's own files.**
2. **A real map**, whenever the beat names a place.
3. **A real photo**, whenever the beat names a person, building, object, animal or event that people would recognise.
   `find photo "Taj Mahal" <video>` lists free photos from Wikimedia Commons and makes one sheet. **Open the sheet and look**, then save a good one with `--take 2 --as taj`. It only offers public domain, CC0 and CC BY photos, and the credit goes into the post text by itself. If the library is busy, wait a few minutes. Never use a photo of the wrong person or place as a stand-in.
4. **Your own drawing** of the thing itself, for how something works. Large, with its real parts.
5. **Pictograms** for small extras: `find icon ship oil`, `find line rocket`, `find flag india`. A pictogram alone is not a scene.

A scene that is only labels, circles or arrows on a plain colour is not finished.

## Maps
```js
import { loadMap, map, fly, name, pin, route, trail } from '/engine/map.js';
export async function preload() { await loadMap(); }
// in a scene:
const view = fly(t, [[0, { to: 'EG', zoom: 3 }], [at('canal'), { to: 'Suez', zoom: 14 }]]);
const m = map(c, view, { paint: { EG: [C.sun, go(t, 0.2, 0.5)] } });
pin(c, m, 'Suez', go(t, at('canal'), 0.4, (p) => p), { label: 'Suez Canal' });
```
- Places are a country code (`'EG'`), a city (`'Cairo'`, or `'Paris, FR'`) or `[longitude, latitude]`. Longitude comes first. Look coordinates up; don't guess.
- `zoom`: 1 is the whole globe, 2.5 a continent, 6 to 10 a country, 20 or more a small area.
- Start each scene at the view where the last one ended, so the camera never jumps.
- `name` writes on the map, `route` draws one arrow, `trail` goes through several places and tells you where along it to put a ship or lorry.
- Today's borders are drawn. For older history, say the year and don't present them as the borders of that time.
- For a disputed area, stay neutral, and don't zoom in on a border unless the topic needs it.

## Photos and clips
```js
photo = await image('/video/assets/taj.jpg'); shop = await clip('/video/assets/shop.mp4'); // in preload()
backdrop(c, photo, p, { from: { zoom: 1.05 }, to: { zoom: 1.25, y: -0.4 } });               // fills the screen, moves slowly
picture(c, shop.at(t), P.x, P.y, 860, 1000, { show: go(t, 0.2, 0.4), label: 'Our shop' });  // framed the way the style does it
```

## Helpers made for a style
- `dossier`: `sheet`, `typed`, `tape`, `ring`, `underline`, `stamp`, `string`
- `blueprint`: `outline` with `sketch`, `callout`, `count`
- `atlas`: everything in `map.js`, with `badge` and `flag`
- `chalk`: `outline` with `sketch`, `callout` and `count` work well here too. Draw in `C.paper` and the pale colours, and hatch areas instead of filling them
- `neon`: `glow(c, color, () => { ... })` draws lines with light around them. Draw in `C.paper` and bright colours on the dark background
- `comic`: `burst(c, 'POW!', x, y, r, show)` and `rays`. Give every shape a `C.ink` outline, 12 to 14 wide. `bg` takes any colour
- `retro`: `rays(c, x, y, n, color, turn)`, discs inside discs, and stripes. Outline in `C.ink`. `bg` takes any colour
- `studio`: everything in `studio3d.js` and `motion.js`. See "An ad that looks like an ad" in `kinds.md`
- `world`: everything in `world3d.js`. See `world.md`
- `chalk` and `neon` are dark, so text and lines are `C.paper`. `comic` and `retro` are light, so they are `C.ink`
- Any style: `bg`, `tag`, `picture`, `backdrop`, `art` with `stick`, `badge`, `curve`, `box`, `disc`, `blob`, `person`

## Shorts and wide videos
Use `P` for places, so nothing is cut off: `P.x` and `P.y` are the middle of the free space, `P.w` and `P.h` its size. In a wide video, use the width. Put the thing on one side and what it does on the other, or let the camera travel sideways. Don't leave a tall drawing alone in the middle.

## Keep it alive
- Change the picture on every key word: a new country lights up, a part appears, a number counts.
- Show cause and effect as movement: what pushes, flows, grows or falls.
- Change the shot between beats: wide, close, inside, from above.
