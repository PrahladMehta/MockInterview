// Helpers for reading text aloud with the browser's voices.

// Voices that sound clearly better than the default system ones.
const NATURAL = /natural|neural|online/i; // Edge: "Microsoft Aria Online (Natural)"
const GOOGLE = /google/i; // Chrome's network voices
const ENHANCED = /premium|enhanced|siri/i; // Safari / macOS

// macOS novelty voices and eSpeak sound robotic or silly in an interview.
const NOVELTY =
  /espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|eddy|flo|reed|sandy/i;

const scoreVoice = (voice, lang) => {
  let score = 0;
  if (NATURAL.test(voice.name)) score += 100;
  else if (GOOGLE.test(voice.name)) score += 80;
  else if (ENHANCED.test(voice.name)) score += 60;
  if (NOVELTY.test(voice.name)) score -= 200;
  if (voice.lang?.toLowerCase() === lang.toLowerCase()) score += 30;
  if (voice.localService === false) score += 10;
  if (voice.default) score += 1;
  return score;
};

/** English voices for `lang`, best-sounding first. */
export function rankVoices(voices, lang) {
  const base = lang.split("-")[0].toLowerCase();
  return voices
    .filter((voice) => voice.lang?.toLowerCase().replace("_", "-").startsWith(base))
    .map((voice) => ({ voice, score: scoreVoice(voice, lang) }))
    .sort((a, b) => b.score - a.score || a.voice.name.localeCompare(b.voice.name))
    .map(({ voice }) => voice);
}

/** Removes markdown and spells out abbreviations so they are read naturally. */
export function cleanForSpeech(text) {
  return (
    String(text)
      .replace(/```[\s\S]*?```/g, " ") // code blocks are shown, not read
      .replace(/[`*_#>|~]/g, "")
      .replace(/\be\.g\.,?/gi, "for example,")
      .replace(/\bi\.e\.,?/gi, "that is,")
      .replace(/\betc\./gi, "etcetera")
      .replace(/\bvs\.?(?=\s)/gi, "versus")
      // A line break is a pause, unless the line already ends in punctuation
      .replace(/([.!?:;,])?\s*\n+\s*/g, (_, mark) => (mark ? `${mark} ` : ". "))
      .replace(/\.(\s*\.)+/g, ".")
      .replace(/\s+/g, " ")
      .trim()
  );
}

// Silence, in milliseconds, after each kind of punctuation
export const SENTENCE_PAUSE_MS = 500;
export const CLAUSE_PAUSE_MS = 250;

// Punctuation that ends a phrase. It must be followed by a space or the end
// of the text, so "Node.js", "3.5" and "1,000" are not split.
const PHRASE_END = /([.!?]+["')\]]*|[,;:\u2014])(?=\s|$)/g;

/**
 * Splits text into phrases at sentence and clause punctuation, each with the
 * pause to leave after it. Speaking phrase by phrase also keeps each piece
 * short; Chrome's network voices stop after about 15 seconds of speech.
 *
 * @returns {{ text: string, pauseMs: number }[]}
 */
export function toPhrases(text, maxLength = 180) {
  const phrases = [];

  const add = (piece, pauseMs) => {
    let rest = piece.trim();
    if (!rest) return;
    // Break an over-long phrase at spaces, without pauses inside it
    while (rest.length > maxLength) {
      let cut = rest.lastIndexOf(" ", maxLength);
      if (cut <= 0) cut = maxLength;
      phrases.push({ text: rest.slice(0, cut).trim(), pauseMs: 0 });
      rest = rest.slice(cut).trim();
    }
    if (rest) phrases.push({ text: rest, pauseMs });
  };

  let start = 0;
  for (const match of text.matchAll(PHRASE_END)) {
    const end = match.index + match[0].length;
    add(text.slice(start, end), /[.!?]/.test(match[0]) ? SENTENCE_PAUSE_MS : CLAUSE_PAUSE_MS);
    start = end;
  }
  add(text.slice(start), 0);

  // Nothing to wait for after the last phrase
  if (phrases.length > 0) phrases[phrases.length - 1].pauseMs = 0;
  return phrases;
}

/** A short label for a voice picker, e.g. "Aria (Natural) · en-US". */
export function voiceLabel(voice) {
  const name = voice.name
    .replace(/^(Microsoft|Google|Apple)\s+/i, "")
    .replace(/\s+-\s+.*$/, "")
    .replace(/\bOnline\b\s*/i, "")
    .trim();
  return `${name} · ${voice.lang}`;
}
