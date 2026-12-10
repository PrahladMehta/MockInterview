import { describe, expect, it } from "vitest";
import { liveMetrics, countWords } from "./transcriptMetrics";
import { formatClock, formatDuration, initials, localDateStamp } from "./format";
import { passwordStrength } from "./passwordStrength";
import { scoreBand } from "./score";
import { interviewToText } from "./exportInterview";

describe("liveMetrics", () => {
  it("counts words, fillers and pace like the server does", () => {
    const m = liveMetrics("Um so basically you know I like React, it is likely the best", 6);
    expect(m).toEqual({ wordCount: 13, fillerCount: 4, wordsPerMinute: 130 });
  });

  it("does not report a pace for short or typed answers", () => {
    expect(liveMetrics("one two three", 2).wordsPerMinute).toBe(0);
    expect(liveMetrics("one two three").wordsPerMinute).toBe(0);
    expect(countWords("   ")).toBe(0);
  });
});

describe("format", () => {
  it("formats clocks and durations", () => {
    expect(formatClock(75)).toBe("1:15");
    expect(formatClock(-3)).toBe("0:00");
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(75)).toBe("1 min 15 s");
    expect(formatDuration(120)).toBe("2 min");
    expect(formatDuration(undefined)).toBe("—");
  });

  it("builds initials", () => {
    expect(initials("asha rao kumar")).toBe("AR");
    expect(initials("  ")).toBe("");
  });

  it("stamps the local date", () => {
    expect(localDateStamp(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("passwordStrength", () => {
  it("scores length, case, digits and symbols", () => {
    expect(passwordStrength("").message).toBe("Password strength");
    expect(passwordStrength("abc").score).toBe(0);
    expect(passwordStrength("Password!23")).toEqual({ score: 4, message: "Strong password" });
  });
});

describe("scoreBand", () => {
  it("maps scores to bands", () => {
    expect(scoreBand(95).label).toBe("Excellent");
    expect(scoreBand(60).label).toBe("Good");
    expect(scoreBand(45).label).toBe("Fair");
    expect(scoreBand(0).label).toBe("Needs work");
  });
});

describe("interviewToText", () => {
  it("includes every question with its answer, feedback and model answer", () => {
    const text = interviewToText({
      interviewType: "technical",
      role: "React",
      yearsOfExperience: "2 Years",
      endAt: "2026-12-10T10:00:00Z",
      score: 72,
      feedback: "Solid basics.",
      strengths: ["Clear"],
      improvements: [],
      questions: [
        {
          question: "What is JSX?",
          answer: "Syntax sugar",
          score: 80,
          feedback: "Good",
          idealAnswer: "JSX compiles to calls",
        },
        {
          question: "Follow-up?",
          answer: "",
          isFollowUp: true,
          score: 0,
          feedback: "No answer was given.",
        },
      ],
    });
    expect(text).toContain("Overall score: 72/100");
    expect(text).toContain("Question 1 - 80/100");
    expect(text).toContain("Model answer:\nJSX compiles to calls");
    expect(text).toContain("Question 2 (follow-up) - 0/100");
    expect(text).toContain("(no answer)");
  });
});
