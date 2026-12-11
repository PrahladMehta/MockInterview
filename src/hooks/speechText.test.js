import { describe, expect, it } from "vitest";
import { cleanForSpeech, rankVoices, splitForSpeech, voiceLabel } from "./speechText";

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

describe("splitForSpeech", () => {
  it("keeps short text as one chunk", () => {
    expect(splitForSpeech("Tell me about yourself.")).toEqual(["Tell me about yourself."]);
  });

  it("splits long text into chunks under the limit without losing words", () => {
    const text =
      "Describe a time you disagreed with a teammate. How did you handle it, what did you learn, and what would you do differently next time if the same situation came up again in a larger team with tighter deadlines and more stakeholders involved?";
    const chunks = splitForSpeech(text, 80);
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((chunk) => expect(chunk.length).toBeLessThanOrEqual(80));
    expect(chunks.join(" ").replace(/\s+/g, " ")).toBe(text);
  });
});

describe("voiceLabel", () => {
  it("shortens vendor voice names", () => {
    expect(
      voiceLabel(v("Microsoft Aria Online (Natural) - English (United States)", "en-US"))
    ).toBe("Aria (Natural) · en-US");
  });
});
