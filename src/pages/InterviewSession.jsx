import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Award,
  ChevronRight,
  Clock,
  Keyboard,
  Mic,
  MicOff,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { getInterview, saveAnswer, submitInterview } from "../api/interviews";
import { getErrorMessage } from "../api/client";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { useTimer } from "../hooks/useTimer";
import ConfirmModal from "../components/ConfirmModal";
import CodeEditor from "../components/interview/CodeEditor";
import VoiceSettings from "../components/interview/VoiceSettings";
import VoiceWave from "../components/illustrations/VoiceWave";
import FullPageLoader from "../components/FullPageLoader";
import { INTERVIEW_TIPS, INTERVIEW_TYPES } from "../constants/interview";
import { formatClock } from "../utils/format";
import { getPreference, setPreference } from "../utils/preferences";
import { liveMetrics } from "../utils/transcriptMetrics";
import "../styles/interview.css";

// Resume at the first unanswered question
const firstOpenIndex = (interview) =>
  Math.max(0, Math.min(interview.currentIndex, interview.questions.length - 1));

const joinText = (before, after) => [before.trim(), after.trim()].filter(Boolean).join(" ");

export default function InterviewSessionPage() {
  const { id } = useParams();
  const location = useLocation();
  const passed = location.state?.interview;
  const [interview, setInterview] = useState(passed?._id === id ? passed : null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (interview) return;
    getInterview(id)
      .then(setInterview)
      .catch((error) => setLoadError(getErrorMessage(error)));
  }, [id, interview]);

  if (loadError) {
    return (
      <div className="empty-page">
        <AlertCircle size={40} />
        <h2>Could not open this interview</h2>
        <p>{loadError}</p>
        <Link to="/" className="add-button">
          Back to home
        </Link>
      </div>
    );
  }
  if (!interview) return <FullPageLoader label="Loading your interview..." />;
  // Completed or currently being scored: the results page handles both
  if (interview.status !== "on-going") return <Navigate to={`/interviews/${id}`} replace />;

  // key: remount with fresh state if the route switches to another interview
  return <InterviewSession key={interview._id} initial={interview} />;
}

function InterviewSession({ initial }) {
  const navigate = useNavigate();
  const id = initial._id;
  const isCoding = initial.interviewType === "coding";

  const [interview, setInterview] = useState(initial);
  const [index, setIndex] = useState(() => firstOpenIndex(initial));
  const [answer, setAnswer] = useState(
    () => initial.questions[firstOpenIndex(initial)].answer || ""
  );
  const [savedAnswer, setSavedAnswer] = useState(answer);
  const [readAloud, setReadAloud] = useState(() => !isCoding && getPreference("readAloud", true));
  const [tip, setTip] = useState(() =>
    initial.currentIndex === 0
      ? INTERVIEW_TIPS[Math.floor(Math.random() * INTERVIEW_TIPS.length)]
      : null
  );
  const [timeUp, setTimeUp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const recordingBaseRef = useRef("");
  const questionStartedAtRef = useRef(Date.now());

  const recognition = useSpeechRecognition({
    onTranscript: (text) => setAnswer(joinText(recordingBaseRef.current, text)),
  });
  const [mode, setMode] = useState(() =>
    isCoding
      ? "code"
      : recognition.supported && getPreference("answerMode", "voice") === "voice"
        ? "voice"
        : "text"
  );
  const speech = useSpeechSynthesis();
  const timer = useTimer(interview.timePerQuestion, {
    onExpire: () => {
      recognition.stop();
      setTimeUp(true);
    },
  });

  const question = interview.questions[index];
  const total = interview.questions.length;
  const isLast = index === total - 1;
  const typeConfig = INTERVIEW_TYPES[interview.interviewType];
  const metrics = liveMetrics(answer, mode === "voice" ? recognition.getSpeakingSeconds() : 0);

  // Present each question: start its timer and read it aloud. The latest
  // callbacks are kept in a ref so this runs only when the question changes.
  const latest = useRef(null);
  useEffect(() => {
    latest.current = {
      speak: speech.speak,
      prefetch: speech.prefetch,
      startTimer: timer.start,
      readAloud,
      nextQuestion: interview.questions[index + 1]?.question,
    };
  });
  useEffect(() => {
    const { speak, prefetch, startTimer, readAloud: shouldRead, nextQuestion } = latest.current;
    questionStartedAtRef.current = Date.now();
    startTimer(interview.timePerQuestion);
    if (shouldRead) {
      speak(question.question);
      // Have the next question's audio ready so it plays without a wait
      if (nextQuestion) prefetch(nextQuestion);
    }
  }, [index, question.question, interview.timePerQuestion]);

  // Warn before closing the tab with an unsaved answer
  const dirty = answer.trim() !== "" && answer !== savedAnswer;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const goTo = (nextIndex, doc) => {
    const next = doc.questions[nextIndex].answer || "";
    setIndex(nextIndex);
    setAnswer(next);
    setSavedAnswer(next);
    setTimeUp(false);
    setTip(null);
    recognition.resetSpeakingTime();
  };

  const save = async ({ requestFollowUp }) => {
    recognition.stop();
    speech.cancel();
    timer.stop();
    const result = await saveAnswer(id, index, {
      answer,
      inputMode: mode,
      durationSec: (Date.now() - questionStartedAtRef.current) / 1000,
      speakingSeconds: mode === "voice" ? recognition.getSpeakingSeconds() : 0,
      requestFollowUp,
    });
    setInterview(result.interview);
    setSavedAnswer(answer);
    return result;
  };

  const next = async () => {
    setSaving(true);
    try {
      const { interview: updated, followUpAdded } = await save({ requestFollowUp: true });
      if (index + 1 < updated.questions.length) {
        if (followUpAdded) toast("The interviewer has a follow-up question", { icon: "💬" });
        goTo(index + 1, updated);
      } else {
        setConfirmOpen(true);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // Finish early: keep the current answer if there is one; unanswered
  // questions after it are not scored.
  const finishEarly = async () => {
    if (answer.trim() && dirty) {
      setSaving(true);
      try {
        await save({ requestFollowUp: false });
      } catch (error) {
        toast.error(getErrorMessage(error));
        return;
      } finally {
        setSaving(false);
      }
    }
    recognition.stop();
    speech.cancel();
    setConfirmOpen(true);
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const result = await submitInterview(id);
      toast.success("Your interview has been scored");
      navigate(`/interviews/${id}`, { replace: true, state: { interview: result } });
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  const closeConfirm = useCallback(() => setConfirmOpen(false), []);

  const toggleRecording = () => {
    if (recognition.listening) {
      recognition.stop();
      return;
    }
    speech.cancel();
    recordingBaseRef.current = answer;
    recognition.start();
  };

  const switchMode = (nextMode) => {
    recognition.stop();
    setMode(nextMode);
    setPreference("answerMode", nextMode);
  };

  const toggleReadAloud = () => {
    const nextValue = !readAloud;
    setReadAloud(nextValue);
    setPreference("readAloud", nextValue);
    if (!nextValue) speech.cancel();
  };

  const answeredCount = interview.questions.filter((q) => q.answer?.trim()).length;
  const timeFraction = interview.timePerQuestion ? timer.remaining / interview.timePerQuestion : 0;

  return (
    <div className="mock-interview-container">
      {confirmOpen && (
        <ConfirmModal
          title="Submit interview?"
          confirmLabel="Submit Interview"
          busyLabel="Scoring your answers..."
          confirmIcon={<Send size={18} />}
          busy={submitting}
          onConfirm={submit}
          onCancel={closeConfirm}
        >
          <p>
            You answered {answeredCount} of {total} questions.
            {answeredCount < total && " Questions you did not reach are not scored."} Scoring takes
            up to a minute.
          </p>
        </ConfirmModal>
      )}

      <div className="interview-section">
        {tip && (
          <div className="interview-tip">
            <div className="tip-icon">
              <Award size={20} />
            </div>
            <div className="tip-content">
              <h4>Interview Tip</h4>
              <p>{tip}</p>
            </div>
            <button className="tip-close" onClick={() => setTip(null)} aria-label="Dismiss tip">
              <X size={16} />
            </button>
          </div>
        )}

        <div className="question-display question-enter" key={index}>
          <div className="question-header">
            <div className="question-counter">
              <span className="counter-number">{index + 1}</span>
              <span className="counter-total">/ {total}</span>
              {question.isFollowUp && <span className="followup-badge">Follow-up</span>}
            </div>

            <div className="question-category">
              <typeConfig.icon size={20} />
              <span>
                {interview.role ? `${interview.role} · ` : ""}
                {typeConfig.label}
                {interview.yearsOfExperience ? ` (${interview.yearsOfExperience})` : ""}
              </span>
            </div>
          </div>

          <div className="current-question">
            <h2 className={isCoding ? "coding-question" : ""}>{question.question}</h2>
            <div className="question-tools">
              {speech.supported && (
                <button className="repeat-button" onClick={() => speech.speak(question.question)}>
                  <Volume2 size={16} />
                  <span>{speech.speaking ? "Reading..." : "Read question"}</span>
                </button>
              )}
              {speech.supported && !isCoding && (
                <button
                  className="repeat-button subtle"
                  onClick={toggleReadAloud}
                  aria-pressed={readAloud}
                >
                  {readAloud ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>Auto-read {readAloud ? "on" : "off"}</span>
                </button>
              )}
              <VoiceSettings speech={speech} />
            </div>
          </div>
        </div>

        <div className="answer-section">
          <div className={`timer-display ${timeUp ? "time-up" : ""}`}>
            <Clock size={16} />
            <span>
              {timeUp
                ? "Time's up — finish your thought and move on"
                : `${formatClock(timer.remaining)} remaining`}
            </span>
            <div className="progress-bar">
              <div className="progress" style={{ width: `${timeFraction * 100}%` }}></div>
            </div>
          </div>

          <div className="transcript-container">
            <div className="transcript-header">
              <h3>{isCoding ? "Your Solution" : "Your Answer"}</h3>
              {recognition.listening && <VoiceWave label="Recording" />}
              {!isCoding && (
                <div className="mode-toggle" role="radiogroup" aria-label="Answer mode">
                  <button
                    role="radio"
                    aria-checked={mode === "voice"}
                    className={mode === "voice" ? "active" : ""}
                    onClick={() => switchMode("voice")}
                    disabled={!recognition.supported}
                    title={recognition.supported ? "" : "Voice answers need Chrome or Edge"}
                  >
                    <Mic size={14} /> Speak
                  </button>
                  <button
                    role="radio"
                    aria-checked={mode === "text"}
                    className={mode === "text" ? "active" : ""}
                    onClick={() => switchMode("text")}
                  >
                    <Keyboard size={14} /> Type
                  </button>
                </div>
              )}
            </div>

            {isCoding ? (
              <CodeEditor
                id="code-answer"
                value={answer}
                onChange={setAnswer}
                placeholder="// Write your solution here. Explain your approach in comments."
              />
            ) : (
              <textarea
                className="transcript-box answer-input"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                readOnly={recognition.listening}
                aria-label="Your answer"
                placeholder={
                  mode === "voice"
                    ? recognition.listening
                      ? "Listening to your response..."
                      : "Click 'Start Recording' to answer out loud. You can edit the text afterwards."
                    : "Type your answer here."
                }
              />
            )}

            <div className="live-metrics" aria-live="off">
              <span>{metrics.wordCount} words</span>
              {!isCoding && <span>{metrics.fillerCount} filler words</span>}
              {mode === "voice" && metrics.wordsPerMinute > 0 && (
                <span>{metrics.wordsPerMinute} words/min</span>
              )}
              <span className="autosave-note">Answers are saved after each question</span>
            </div>

            {recognition.error && mode === "voice" && (
              <p className="inline-error">
                <AlertCircle size={16} /> {recognition.error}
              </p>
            )}
          </div>

          <div className="controls">
            {mode === "voice" && (
              <button
                className={`record-button ${recognition.listening ? "recording" : ""}`}
                onClick={toggleRecording}
                disabled={saving}
              >
                {recognition.listening ? (
                  <>
                    <MicOff size={18} />
                    <span>Stop Recording</span>
                  </>
                ) : (
                  <>
                    <Mic size={18} />
                    <span>{answer ? "Continue Recording" : "Start Recording"}</span>
                  </>
                )}
              </button>
            )}

            <button
              className={`next-button ${isLast ? "submit-button" : ""}`}
              onClick={next}
              disabled={saving || submitting}
            >
              {saving ? (
                <>
                  <div className="spinner spinner-small" />
                  <span>Saving...</span>
                </>
              ) : isLast ? (
                <>
                  <span>Finish Interview</span>
                  <Send size={18} />
                </>
              ) : (
                <>
                  <span>Next Question</span>
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </div>

          {!isLast && (
            <button className="end-early-button" onClick={finishEarly} disabled={saving}>
              <Square size={14} />
              <span>End interview now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
