import { useCallback, useEffect, useMemo, useState } from "react";
import { speechLanguage } from "./speechLanguage";

const isSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Reads text aloud with the browser's built-in voices. */
export function useSpeechSynthesis({ lang = speechLanguage(), rate = 0.95 } = {}) {
  const [supported] = useState(isSupported);
  const [voices, setVoices] = useState([]);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    // Chrome loads voices asynchronously
    const loadVoices = () => setVoices(synth.getVoices());
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener?.("voiceschanged", loadVoices);
      // Stop talking when the page using this hook goes away
      synth.cancel();
    };
  }, [supported]);

  const voice = useMemo(() => {
    const base = lang.split("-")[0];
    return (
      voices.find((v) => v.lang === lang) || voices.find((v) => v.lang?.startsWith(base)) || null
    );
  }, [voices, lang]);

  const speak = useCallback(
    (text) => {
      if (!supported || !text) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      if (voice) utterance.voice = voice;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      synth.speak(utterance);
    },
    [supported, lang, rate, voice]
  );

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return { supported, speaking, speak, cancel };
}
