import { useEffect, useId, useRef, useState } from "react";
import { Settings2 } from "lucide-react";
import { voiceLabel } from "../../hooks/speechText";
import { PACES } from "../../hooks/useSpeechSynthesis";

const SAMPLE = "Hi, I'll be your interviewer today. To start, tell me a little about yourself.";

/** Lets the user choose the interviewer's voice and speaking pace. */
export default function VoiceSettings({ speech }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapperRef = useRef(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const usingAi = speech.engine === "ai";
  const hasBrowserChoice = speech.hasBrowserVoice && speech.voices.length > 0;
  if (!speech.aiAvailable && !hasBrowserChoice) return null;

  return (
    <div className="voice-settings" ref={wrapperRef}>
      <button
        type="button"
        className="repeat-button subtle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Settings2 size={16} />
        <span>Voice</span>
      </button>

      {open && (
        <div className="voice-settings-panel" id={panelId}>
          {speech.aiAvailable && hasBrowserChoice && (
            <div className="voice-toggle" role="radiogroup" aria-label="Voice type">
              <button
                type="button"
                role="radio"
                aria-checked={usingAi}
                className={usingAi ? "active" : ""}
                onClick={() => speech.setEngine("ai")}
              >
                Natural AI voice
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={!usingAi}
                className={!usingAi ? "active" : ""}
                onClick={() => speech.setEngine("browser")}
              >
                Browser voice
              </button>
            </div>
          )}

          <label>
            <span>Interviewer voice</span>
            {usingAi ? (
              <select
                value={speech.aiVoice?.id || ""}
                onChange={(event) => speech.setAiVoice(event.target.value)}
              >
                {speech.aiVoices.map((voice) => (
                  <option key={voice.id} value={voice.id}>
                    {voice.id} · {voice.description}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={speech.voice?.voiceURI || ""}
                onChange={(event) => speech.setVoiceURI(event.target.value)}
              >
                {speech.voices.map((voice) => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voiceLabel(voice)}
                  </option>
                ))}
              </select>
            )}
          </label>

          <div className="voice-speed" role="radiogroup" aria-label="Speaking pace">
            {PACES.map((pace) => (
              <button
                key={pace.value}
                type="button"
                role="radio"
                aria-checked={speech.rate === pace.value}
                className={speech.rate === pace.value ? "active" : ""}
                onClick={() => speech.setRate(pace.value)}
              >
                {pace.label}
              </button>
            ))}
          </div>

          <button type="button" className="voice-preview" onClick={() => speech.speak(SAMPLE)}>
            {speech.speaking ? "Playing..." : "Play a sample"}
          </button>
          <p className="voice-hint">
            {usingAi
              ? "The AI voice sounds the most like a real interviewer. It takes a moment to load the first time."
              : speech.aiAvailable
                ? "Browser voices play instantly. Voices marked “Natural” (Edge) or “Google” (Chrome) sound best."
                : "The AI voice isn't available right now. Voices marked “Natural” (Edge) or “Google” (Chrome) sound best."}
          </p>
        </div>
      )}
    </div>
  );
}
