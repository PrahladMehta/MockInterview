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

/**
 * Splits text into sentence-sized chunks. Chrome's network voices stop after
 * about 15 seconds of speech, so long text is spoken a piece at a time.
 */
export function splitForSpeech(text, maxLength = 180) {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [];
  const chunks = [];
  let current = "";

  const push = (piece) => {
    const trimmed = piece.trim();
    if (trimmed) chunks.push(trimmed);
  };

  for (const sentence of sentences) {
    if (sentence.length > maxLength) {
      push(current);
      current = "";
      // Break an over-long sentence at commas, then at spaces
      let rest = sentence.trim();
      while (rest.length > maxLength) {
        const window = rest.slice(0, maxLength);
        let cut = Math.max(window.lastIndexOf(", "), window.lastIndexOf("; "));
        if (cut < maxLength / 3) cut = window.lastIndexOf(" ");
        if (cut <= 0) cut = maxLength;
        push(rest.slice(0, cut + 1));
        rest = rest.slice(cut + 1);
      }
      current = rest;
    } else if ((current + sentence).length > maxLength) {
      push(current);
      current = sentence;
    } else {
      current += sentence;
    }
  }
  push(current);
  return chunks;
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
