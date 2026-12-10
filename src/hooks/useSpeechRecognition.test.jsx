import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpeechRecognition } from "./useSpeechRecognition";

// A stand-in for the browser's SpeechRecognition that tests can drive.
let instances = [];
class FakeRecognition {
  constructor() {
    this.start = vi.fn();
    this.stop = vi.fn(() => this.onend?.());
    this.abort = vi.fn();
    instances.push(this);
  }
  emit(...phrases) {
    this.onresult?.({ results: phrases.map((text) => [{ transcript: text }]) });
  }
}

beforeEach(() => {
  instances = [];
  window.SpeechRecognition = FakeRecognition;
  vi.useFakeTimers();
});

afterEach(() => {
  delete window.SpeechRecognition;
  vi.useRealTimers();
});

describe("useSpeechRecognition", () => {
  it("reports unsupported browsers", () => {
    delete window.SpeechRecognition;
    const { result } = renderHook(() => useSpeechRecognition());
    expect(result.current.supported).toBe(false);
  });

  it("streams the full transcript of the current recording", () => {
    const onTranscript = vi.fn();
    const { result } = renderHook(() => useSpeechRecognition({ onTranscript }));
    const recognition = instances.at(-1);

    act(() => result.current.start());
    expect(recognition.start).toHaveBeenCalled();
    expect(result.current.listening).toBe(true);

    act(() => recognition.emit("React keeps", " a virtual DOM"));
    expect(onTranscript).toHaveBeenLastCalledWith("React keeps a virtual DOM");
  });

  it("measures how long the microphone was on across recordings", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(4000));
    act(() => result.current.stop());
    expect(result.current.listening).toBe(false);

    act(() => vi.advanceTimersByTime(10_000)); // silence between recordings is not counted
    act(() => result.current.start());
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.getSpeakingSeconds()).toBeCloseTo(6, 0);

    act(() => result.current.resetSpeakingTime());
    expect(result.current.getSpeakingSeconds()).toBeCloseTo(0, 0);
  });

  it("notices when the browser stops listening on its own", () => {
    const { result } = renderHook(() => useSpeechRecognition());
    act(() => result.current.start());
    act(() => instances.at(-1).onend());
    expect(result.current.listening).toBe(false);
  });

  it("turns a blocked microphone into a helpful message and ignores silence", () => {
    const { result } = renderHook(() => useSpeechRecognition());
    const recognition = instances.at(-1);

    act(() => recognition.onerror({ error: "no-speech" }));
    expect(result.current.error).toBeNull();

    act(() => recognition.onerror({ error: "not-allowed" }));
    expect(result.current.error).toMatch(/Microphone access is blocked/);
  });
});
