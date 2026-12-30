// The eight ways a product ad can move, what each one suits, and which music goes with it.
export const MOTIONS = {
  slam: { what: 'Flat colour, giant letters, whip cuts, things flying at the lens', suits: 'snacks, energy drinks, gym, sport, anything loud', music: ['hype', 'pop'], cut: 'whoosh' },
  splash: { what: 'It drops into water, the camera swims around it', suits: 'face wash, shampoo, drinks, sunscreen, cleaners', music: ['tropical', 'house'], cut: 'splash' },
  float: { what: 'Weightless and slow in soft light, one long move without a cut', suits: 'creams, serums, baby care, tea, candles', music: ['lofi', 'luxe'], cut: null },
  spotlight: { what: 'A dark room, one beam of light, slow turns and a close look', suits: 'perfume, watches, chocolate, dark or gold packs, gifts', music: ['luxe', 'lofi'], cut: 'shine' },
  stage: { what: 'A small set of blocks and arches in hard sun, the camera cranes from place to place', suits: 'coffee, spices, honey, home things, natural brands', music: ['house', 'tropical'], cut: 'pop' },
  tiles: { what: 'A wall of tiles that flip and grow, many packs at once', suits: 'juice, sweets, flavours and colours, groceries', music: ['pop', 'house'], cut: 'whoosh' },
  sticker: { what: 'Stop motion on paper: cut-out stickers, tape bands, torn pages', suits: 'soap, stationery, toys, street food, young brands', music: ['pop', 'hype'], cut: 'tick' },
  carousel: { what: 'A ring of packs that turns, the next one comes to the front', suits: 'shoes, gadgets, bottles, sets, electronics', music: ['house', 'hype'], cut: 'whoosh' },
};
/** How many ads in a row must each move differently. */
export const APART = 4;

/** The motion used longest ago, or never. used: the motions so far, oldest first. */
export const nextMotion = (used) => Object.keys(MOTIONS).map((m) => [m, used.lastIndexOf(m)]).sort((a, b) => a[1] - b[1])[0][0];
/** Of the music that suits this motion, the track used longest ago. */
export const nextMusic = (motion, used) => [...MOTIONS[motion].music].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b))[0];
