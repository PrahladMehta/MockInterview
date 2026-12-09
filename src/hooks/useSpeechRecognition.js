import { useCallback, useEffect, useRef, useState } from "react";
import { speechLanguage } from "./speechLanguage";

const getRecognitionClass = () =>
  typeof window === "undefined"
    ? undefined
    : window.SpeechRecognition || window.webkitSpeechRecognition;

export const isSpeechRecognitionSupported = () => Boolean(getRecognitionClass());

const ERROR_MESSAGES = {
  "not-allowed":
    "Microphone access is blocked. Allow it in your browser's site settings, or type your answer.",
  "service-not-allowed":
    "Speech recognition is not available in this browser. You can type your answer instead.",
  "audio-capture": "No microphone was found. Check that one is connected, or type your answer.",
  network: "Speech recognition needs an internet connection. You can type your answer instead.",
};

/**
 * Browser speech-to-text (Chrome and Edge).
 *
 * onTranscript(text) receives the full transcript of the current recording
 * each time it changes; every start() begins a new transcript. The hook also
 * measures how long the microphone was on, to work out speaking pace.
 */
export function useSpeechRecognition({ onTranscript, lang = speechLanguage() } = {}) {
  const [supported] = useState(isSpeechRecognitionSupported);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const startedAtRef = useRef(null);
  const speakingMsRef = useRef(0);

  // Always call the latest callback without recreating the recognizer
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  });

  const markStopped = useCallback(() => {
    if (startedAtRef.current) {
      speakingMsRef.current += Date.now() - startedAtRef.current;
      startedAtRef.current = null;
    }
    setListening(false);
  }, []);

  useEffect(() => {
    const Recognition = getRecognitionClass();
    if (!Recognition) return undefined;

    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let text = "";
      for (let i = 0; i < event.results.length; i += 1) {
        text += event.results[i][0].transcript;
      }
      onTranscriptRef.current?.(text.trim());
    };
    recognition.onerror = (event) => {
      // Silence and our own stop() are not errors worth showing
      if (event.error === "no-speech" || event.error === "aborted") return;
      setError(ERROR_MESSAGES[event.error] || `Speech recognition stopped (${event.error}).`);
    };
    // Browsers also end recognition on their own, e.g. after a long silence
    recognition.onend = markStopped;

    recognitionRef.current = recognition;
    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // already stopped
      }
      recognitionRef.current = null;
    };
  }, [lang, markStopped]);

  const start = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition || startedAtRef.current) return;
    setError(null);
    try {
      recognition.start();
      startedAtRef.current = Date.now();
      setListening(true);
    } catch {
      // start() throws if a previous session is still shutting down
    }
  }, []);

  const stop = useCallback(() => {
    if (!startedAtRef.current) return;
    markStopped();
    try {
      recognitionRef.current?.stop();
    } catch {
      // already stopped
    }
  }, [markStopped]);

  /** Seconds the microphone has been on since the last reset. */
  const getSpeakingSeconds = useCallback(
    () =>
      (speakingMsRef.current + (startedAtRef.current ? Date.now() - startedAtRef.current : 0)) /
      1000,
    []
  );

  const resetSpeakingTime = useCallback(() => {
    speakingMsRef.current = 0;
    if (startedAtRef.current) startedAtRef.current = Date.now();
  }, []);

  return { supported, listening, error, start, stop, getSpeakingSeconds, resetSpeakingTime };
}
