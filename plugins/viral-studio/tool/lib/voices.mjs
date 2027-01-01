// Every voice the tool knows. The question screen keeps its own short list with the same ids in ui/ask.html.
// Kokoro voices (Apache 2.0) come with kokoro-js. The Bengali ones are speakers inside one Piper model.
const BENGALI = {
  repo: 'rhasspy/piper-voices', dir: 'bn/bn_BD/google/medium', file: 'bn_BD-google-medium', bytes: 76782515, rate: 22050,
  credit: 'Bengali voice: Piper bn_BD-google-medium, trained on Google OpenSLR 37 (CC BY-SA 4.0) and CMU INDIC',
};
export const LANGUAGES = { en: 'English', hi: 'Hindi', bn: 'Bengali' };
export const DEFAULT_VOICE = { en: 'story_oliver', hi: 'story_rohan', bn: 'bn_15' };

/** The storytellers: natural voices from a larger model, and the language each one speaks. See story.mjs. */
export const STORYTELLERS = { james: 'en', oliver: 'en', arjun: 'en', kabir: 'en', clara: 'en', rohan: 'hi', meera: 'hi', dev: 'hi' };

const IITM = 'Hindi voice: made from Indic TTS Database recordings, IIT Madras and TTS Consortium (CC BY 4.0)';

/** What a voice id means: { language, engine, speaker, model }. */
export function voiceInfo(id) {
  const bn = /^bn_(\d+)$/.exec(id);
  if (bn && Number(bn[1]) < 16) return { language: 'bn', engine: 'piper', speaker: Number(bn[1]), model: BENGALI, credit: BENGALI.credit };
  if (/^[ab][fm]_[a-z]+$/.test(id)) return { language: 'en', engine: 'kokoro' };
  if (/^h[fm]_[a-z]+$/.test(id)) return { language: 'hi', engine: 'kokoro' };
  const teller = /^story_([a-z]+)$/.exec(id)?.[1];
  if (STORYTELLERS[teller]) return { language: STORYTELLERS[teller], engine: 'story', speaker: teller, ...(['rohan', 'meera'].includes(teller) && { credit: IITM }) };
  throw new Error(`There is no voice "${id}".`);
}

/** The voice a video uses. Its language must match the language of the script. */
export function voiceOf(video) {
  if (video.voice === 'none') return { id: 'none', language: video.language ?? 'en', engine: 'none' }; // music only
  const id = video.voice ?? DEFAULT_VOICE[video.language ?? 'en'];
  if (video.language && !LANGUAGES[video.language]) throw new Error(`There is no language "${video.language}". Use ${Object.keys(LANGUAGES).join(', ')}.`);
  const info = voiceInfo(id);
  if (video.language && info.language !== video.language) throw new Error(`The voice "${id}" speaks ${LANGUAGES[info.language]}, but the video is in ${LANGUAGES[video.language]}.`);
  return { id, ...info };
}
