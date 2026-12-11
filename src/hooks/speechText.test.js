import { describe, expect, it } from "vitest";
import {
  CLAUSE_PAUSE_MS,
  SENTENCE_PAUSE_MS,
  cleanForSpeech,
  rankVoices,
  toPhrases,
  voiceLabel,
} from "./speechText";

const v = (name, lang, extra = {}) => ({
  name,
  lang,
  voiceURI: name,
  localService: true,
  default: false,
  ...extra,
});

describe("rankVoices", () => {
  it("prefers natural and Google voices over default system ones", () => {
    const voices = [
      v("Microsoft David - English (United States)", "en-US", { default: true }),
      v("Google US English", "en-US", { localService: false }),
      v("Microsoft Aria Online (Natural) - English (United States)", "en-US", {
        localService: false,
      }),
      v("Google Deutsch", "de-DE", { localService: false }),
    ];
    const ranked = rankVoices(voices, "en-US").map((voice) => voice.name);
    expect(ranked[0]).toMatch(/Aria Online \(Natural\)/);
    expect(ranked[1]).toBe("Google US English");
    expect(ranked).not.toContain("Google Deutsch");
  });

  it("prefers the user's region and pushes novelty voices last", () => {
    const voices = [
      v("Zarvox", "en-US"),
      v("Google UK English Female", "en-GB"),
      v("Google US English", "en-US"),
    ];
    const ranked = rankVoices(voices, "en-GB").map((voice) => voice.name);
    expect(ranked[0]).toBe("Google UK English Female");
    expect(ranked.at(-1)).toBe("Zarvox");
  });
});

describe("cleanForSpeech", () => {
  it("strips markdown and expands abbreviations", () => {
    expect(cleanForSpeech("Explain `useEffect`, e.g. **cleanup** vs effects")).toBe(
      "Explain useEffect, for example, cleanup versus effects"
    );
  });

  it("drops code blocks", () => {
    expect(cleanForSpeech("What does this print?\n```js\nconsole.log(1)\n```")).toBe(
      "What does this print?"
    );
    expect(cleanForSpeech("First line\nSecond line")).toBe("First line. Second line");
  });
});

describe("toPhrases", () => {
  it("pauses after clauses and sentences but not after the last phrase", () => {
    expect(toPhrases("In React, how do you memoise a value? Give an example.")).toEqual([
      { text: "In React,", pauseMs: CLAUSE_PAUSE_MS },
      { text: "how do you memoise a value?", pauseMs: SENTENCE_PAUSE_MS },
      { text: "Give an example.", pauseMs: 0 },
    ]);
  });

  it("does not split inside names, decimals or numbers", () => {
    expect(toPhrases("Why use Node.js 3.5 for 1,000 users?")).toEqual([
      { text: "Why use Node.js 3.5 for 1,000 users?", pauseMs: 0 },
    ]);
  });

  it("breaks over-long phrases at spaces without losing words", () => {
    const text =
      "Describe how you would design a rate limiter that works across many servers and survives restarts without losing state or double counting requests";
    const phrases = toPhrases(text, 50);
    expect(phrases.length).toBeGreaterThan(1);
    phrases.forEach((p) => expect(p.text.length).toBeLessThanOrEqual(50));
    expect(phrases.map((p) => p.text).join(" ")).toBe(text);
  });
});

describe("voiceLabel", () => {
  it("shortens vendor voice names", () => {
    expect(
      voiceLabel(v("Microsoft Aria Online (Natural) - English (United States)", "en-US"))
    ).toBe("Aria (Natural) · en-US");
  });
});
