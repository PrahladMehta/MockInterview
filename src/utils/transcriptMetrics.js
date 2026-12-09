// Same rules as the backend's utils/transcriptMetrics.js, used for the live
// counters while answering. The server computes the saved figures.
const FILLERS = [
  "you know",
  "i mean",
  "kind of",
  "sort of",
  "um",
  "uh",
  "erm",
  "hmm",
  "like",
  "basically",
  "actually",
  "literally",
];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PATTERNS = FILLERS.map((word) => ({
  word,
  pattern: new RegExp(`\\b${escape(word)}\\b`, "g"),
}));

export const countWords = (text = "") => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** @returns {{ wordCount: number, fillerCount: number, wordsPerMinute: number }} */
export function liveMetrics(text = "", speakingSeconds = 0) {
  const wordCount = countWords(text);
  let remaining = text.toLowerCase();
  let fillerCount = 0;
  for (const { pattern } of PATTERNS) {
    const matches = remaining.match(pattern);
    if (matches) {
      fillerCount += matches.length;
      remaining = remaining.replace(pattern, " ");
    }
  }
  const wordsPerMinute =
    speakingSeconds >= 5 && wordCount > 0 ? Math.round(wordCount / (speakingSeconds / 60)) : 0;
  return { wordCount, fillerCount, wordsPerMinute };
}
