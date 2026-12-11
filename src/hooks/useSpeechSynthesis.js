import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { speechLanguage } from "./speechLanguage";
import { cleanForSpeech, rankVoices, toPhrases } from "./speechText";
import { getPreference, setPreference } from "../utils/preferences";
import { fetchSpeech, getSpeechVoices } from "../api/speech";

const browserSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Speaking pace. The AI voice is already directed to speak slowly, so its
 * audio plays at PACE / NORMAL_PACE. */
export const PACES = [
  { value: 0.8, label: "Slower" },
  { value: 0.9, label: "Normal" },
  { value: 1, label: "Faster" },
];
const NORMAL_PACE = 0.9;

// Shared across the app: the voice list is fetched once, and audio for a
// question is fetched once however often it is played.
let aiInfoPromise = null;
const loadAiInfo = () => {
  aiInfoPromise ??= getSpeechVoices().catch(() => ({ enabled: false, voices: [] }));
  return aiInfoPromise;
};

const AUDIO_CACHE_SIZE = 30;
const audioCache = new Map();
const loadAudio = (text, voice) => {
  const key = `${voice}|${text}`;
  if (audioCache.has(key)) return audioCache.get(key);
  const promise = fetchSpeech(text, voice).then((blob) => URL.createObjectURL(blob));
  promise.catch(() => audioCache.delete(key));
  audioCache.set(key, promise);
  if (audioCache.size > AUDIO_CACHE_SIZE) {
    const [oldestKey, oldest] = audioCache.entries().next().value;
    audioCache.delete(oldestKey);
    oldest.then((url) => URL.revokeObjectURL(url)).catch(() => {});
  }
  return promise;
};

/** The user's AI voice if it still exists, else the server's default. */
const pickAiVoice = (info, preferredId) =>
  info.voices.find((v) => v.id === preferredId) ||
  info.voices.find((v) => v.id === info.defaultVoice) ||
  info.voices[0] ||
  null;

// After the AI voice is busy or unavailable, use the browser voice for the
// rest of the visit instead of waiting on a failing request every time.
let aiFailed = false;

/**
 * Reads text aloud. Uses a natural AI voice from the server when it is
 * available, otherwise the best-sounding voice built into the browser.
 * The engine, voice and pace the user picks are remembered.
 */
export function useSpeechSynthesis({ lang = speechLanguage() } = {}) {
  const [hasBrowserVoice] = useState(browserSupported);
  const [browserVoices, setBrowserVoices] = useState([]);
  const [aiInfo, setAiInfo] = useState({ enabled: false, voices: [] });
  const [aiBroken, setAiBroken] = useState(aiFailed);
  const [speaking, setSpeaking] = useState(false);

  const [engine, setEngineState] = useState(() => getPreference("voiceEngine", "ai"));
  const [voiceURI, setVoiceURIState] = useState(() => getPreference("voiceURI", null));
  const [aiVoiceId, setAiVoiceState] = useState(() => getPreference("aiVoice", null));
  const [rate, setRateState] = useState(() => getPreference("speechPace", NORMAL_PACE));

  // Each speak() gets a new id so results from cancelled speech are ignored.
  const runRef = useRef(0);
  // Chrome can garbage-collect queued utterances before their events fire
  const queueRef = useRef([]);
  const timeoutRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadAiInfo().then((info) => active && setAiInfo(info));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasBrowserVoice) return undefined;
    const synth = window.speechSynthesis;
    // Chrome loads voices asynchronously
    const loadVoices = () => setBrowserVoices(synth.getVoices());
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    return () => synth.removeEventListener?.("voiceschanged", loadVoices);
  }, [hasBrowserVoice]);

  // Stop talking when the page using this hook goes away
  useEffect(
    () => () => {
      runRef.current += 1;
      clearTimeout(timeoutRef.current);
      audioRef.current?.pause();
      if (browserSupported()) window.speechSynthesis.cancel();
    },
    []
  );

  const aiAvailable = aiInfo.enabled && aiInfo.voices.length > 0 && !aiBroken;
  const useAi = engine === "ai" && aiAvailable;

  const voices = useMemo(() => rankVoices(browserVoices, lang), [browserVoices, lang]);
  const voice = useMemo(
    () => voices.find((v) => v.voiceURI === voiceURI) || voices[0] || null,
    [voices, voiceURI]
  );
  const aiVoice = useMemo(() => pickAiVoice(aiInfo, aiVoiceId), [aiInfo, aiVoiceId]);

  const stopAll = useCallback(() => {
    clearTimeout(timeoutRef.current);
    queueRef.current = [];
    audioRef.current?.pause();
    if (browserSupported()) window.speechSynthesis.cancel();
  }, []);

  const speakWithBrowser = useCallback(
    (text, run) => {
      if (!browserSupported()) {
        setSpeaking(false);
        return;
      }
      const synth = window.speechSynthesis;
      const phrases = toPhrases(text);
      if (phrases.length === 0) {
        setSpeaking(false);
        return;
      }
      setSpeaking(true);
      // Pauses shrink or grow with the chosen pace
      const pauseScale = NORMAL_PACE / rate;

      // Speak one phrase, wait for it to end, pause, then speak the next
      const speakPhrase = (i) => {
        if (runRef.current !== run) return;
        if (i >= phrases.length) {
          setSpeaking(false);
          return;
        }
        const { text: phrase, pauseMs } = phrases[i];
        const utterance = new SpeechSynthesisUtterance(phrase);
        utterance.lang = voice?.lang || lang;
        utterance.rate = rate;
        if (voice) utterance.voice = voice;

        let finished = false;
        const next = () => {
          if (finished || runRef.current !== run) return;
          finished = true;
          clearTimeout(timeoutRef.current);
          timeoutRef.current = setTimeout(() => speakPhrase(i + 1), pauseMs * pauseScale);
        };
        utterance.onend = next;
        utterance.onerror = (event) => {
          // "interrupted" and "canceled" come from our own cancel()
          if (event.error === "interrupted" || event.error === "canceled") return;
          next();
        };
        // Some browsers occasionally never fire "end"; don't stall on it
        const expectedMs = (1500 + phrase.length * 90) / rate;
        timeoutRef.current = setTimeout(next, expectedMs * 2);

        queueRef.current = [utterance];
        synth.speak(utterance);
      };

      // Chrome sometimes drops speech queued in the same tick as cancel()
      timeoutRef.current = setTimeout(() => {
        if (runRef.current !== run) return;
        if (synth.paused) synth.resume();
        speakPhrase(0);
      }, 60);
    },
    [lang, rate, voice]
  );

  const speakWithAi = useCallback(
    async (text, run, voiceId) => {
      setSpeaking(true);
      try {
        const url = await loadAudio(text, voiceId);
        if (runRef.current !== run) return;

        audioRef.current ??= new Audio();
        const audio = audioRef.current;
        audio.onended = () => runRef.current === run && setSpeaking(false);
        audio.onerror = () => runRef.current === run && setSpeaking(false);
        audio.src = url;
        audio.preservesPitch = true;
        audio.playbackRate = rate / NORMAL_PACE;
        await audio.play();
      } catch (error) {
        if (runRef.current !== run) return;
        // Busy, over the limit or not configured: stop trying for this visit
        const status = error?.response?.status;
        if (status === 429 || status === 503 || status === 502) {
          aiFailed = true;
          setAiBroken(true);
        }
        console.warn("AI voice unavailable, using the browser voice:", error?.message || error);
        speakWithBrowser(text, run);
      }
    },
    [rate, speakWithBrowser]
  );

  const speak = useCallback(
    (rawText) => {
      const text = cleanForSpeech(rawText || "");
      if (!text) return;
      const run = ++runRef.current;
      stopAll();
      if (engine !== "ai" || aiFailed) {
        speakWithBrowser(text, run);
        return;
      }
      // The voice list may still be loading when the first question appears
      setSpeaking(true);
      loadAiInfo().then((info) => {
        if (runRef.current !== run) return;
        const chosen = info.enabled ? pickAiVoice(info, aiVoiceId) : null;
        if (chosen && !aiFailed) speakWithAi(text, run, chosen.id);
        else speakWithBrowser(text, run);
      });
    },
    [engine, aiVoiceId, stopAll, speakWithAi, speakWithBrowser]
  );

  /** Fetch the AI audio for text that will probably be read next. */
  const prefetch = useCallback(
    (rawText) => {
      const text = cleanForSpeech(rawText || "");
      if (!text || engine !== "ai" || aiFailed) return;
      loadAiInfo().then((info) => {
        const chosen = info.enabled ? pickAiVoice(info, aiVoiceId) : null;
        if (chosen && !aiFailed) loadAudio(text, chosen.id).catch(() => {});
      });
    },
    [engine, aiVoiceId]
  );

  const cancel = useCallback(() => {
    runRef.current += 1;
    stopAll();
    setSpeaking(false);
  }, [stopAll]);

  const setEngine = useCallback((value) => {
    setEngineState(value);
    setPreference("voiceEngine", value);
  }, []);
  const setVoiceURI = useCallback((value) => {
    setVoiceURIState(value);
    setPreference("voiceURI", value);
  }, []);
  const setAiVoice = useCallback((value) => {
    setAiVoiceState(value);
    setPreference("aiVoice", value);
  }, []);
  const setRate = useCallback((value) => {
    setRateState(value);
    setPreference("speechPace", value);
  }, []);

  return {
    supported: hasBrowserVoice || aiAvailable,
    speaking,
    speak,
    prefetch,
    cancel,
    // which engine is in use
    engine: useAi ? "ai" : "browser",
    setEngine,
    aiAvailable,
    hasBrowserVoice,
    // AI voices
    aiVoices: aiInfo.voices,
    aiVoice,
    setAiVoice,
    // browser voices
    voices,
    voice,
    setVoiceURI,
    // pace
    rate,
    setRate,
  };
}
