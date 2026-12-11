import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  BarChart,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Gauge,
  Hourglass,
  Lightbulb,
  PlayCircle,
  Printer,
  RefreshCw,
  Target,
  ThumbsUp,
} from "lucide-react";
import toast from "react-hot-toast";
import { getInterview, submitInterview } from "../api/interviews";
import { getErrorMessage } from "../api/client";
import FullPageLoader from "../components/FullPageLoader";
import ScoreRing from "../components/ScoreRing";
import Celebration from "../components/illustrations/Celebration";
import { INTERVIEW_TYPES, typeLabel } from "../constants/interview";
import { capitalize, formatDateTime, formatDuration, localDateStamp } from "../utils/format";
import { scoreColor } from "../utils/score";
import { downloadText, interviewToText } from "../utils/exportInterview";
import "../styles/results.css";

export default function Results() {
  const { id } = useParams();
  const location = useLocation();
  const passed = location.state?.interview;
  const [interview, setInterview] = useState(passed?._id === id ? passed : null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    return getInterview(id)
      .then(setInterview)
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  useEffect(() => {
    if (!interview || interview._id !== id) load();
  }, [id, interview, load]);

  if (error) {
    return (
      <div className="empty-page">
        <AlertCircle size={40} />
        <h2>Could not load this interview</h2>
        <p>{error}</p>
        <Link to="/dashboard" className="add-button">
          Back to dashboard
        </Link>
      </div>
    );
  }
  if (!interview) return <FullPageLoader label="Loading results..." />;
  if (interview.status !== "completed") {
    return <NotScoredYet interview={interview} onReload={load} onScored={setInterview} />;
  }
  return <ResultsView interview={interview} />;
}

function NotScoredYet({ interview, onReload, onScored }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      onScored(await submitInterview(interview._id));
      toast.success("Your interview has been scored");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (interview.status === "on-going") {
    return (
      <div className="empty-page">
        <PlayCircle size={40} />
        <h2>This interview isn't finished</h2>
        <p>Your answers so far are saved. Continue to answer the rest and submit it for scoring.</p>
        <button
          className="add-button"
          onClick={() => navigate(`/interviews/${interview._id}/live`)}
        >
          Continue interview
        </button>
      </div>
    );
  }

  return (
    <div className="empty-page">
      <Hourglass size={40} />
      <h2>Your interview is being scored</h2>
      <p>This usually takes less than a minute.</p>
      <div className="results-actions">
        <button className="action-button" onClick={onReload} disabled={busy}>
          <RefreshCw size={18} />
          <span>Check again</span>
        </button>
        <button className="action-button" onClick={retry} disabled={busy}>
          <Gauge size={18} />
          <span>{busy ? "Scoring..." : "Score it again"}</span>
        </button>
      </div>
    </div>
  );
}

function ResultsView({ interview }) {
  const navigate = useNavigate();
  const [openAnswers, setOpenAnswers] = useState(() => new Set());
  const TypeIcon = INTERVIEW_TYPES[interview.interviewType].icon;
  const { metrics = {} } = interview;
  const isCoding = interview.interviewType === "coding";

  const toggleModelAnswer = (index) =>
    setOpenAnswers((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const saveText = () => {
    const date = localDateStamp(interview.endAt || interview.startAt);
    downloadText(`interview-${interview.interviewType}-${date}.txt`, interviewToText(interview));
  };

  return (
    <div className="results-container">
      <section className="results-hero">
        <div className="score-ring-wrap">
          <ScoreRing score={interview.score} />
          {interview.score >= 80 && <Celebration />}
        </div>
        <div className="results-hero-text">
          <p className="results-kicker">
            <TypeIcon size={16} /> {typeLabel(interview.interviewType)} interview
            {interview.role && ` · ${interview.role}`}
            {interview.yearsOfExperience && ` (${interview.yearsOfExperience})`}
          </p>
          <h2>Interview Results</h2>
          <p className="results-summary">{interview.feedback}</p>
          <ul className="results-meta">
            <li>
              <Calendar size={14} /> {formatDateTime(interview.endAt)}
            </li>
            <li>
              <Clock size={14} /> {formatDuration(interview.duration)}
            </li>
            <li>
              <Gauge size={14} /> {capitalize(interview.difficulty)}
            </li>
          </ul>
        </div>
      </section>

      <div className="results-actions no-print">
        <button className="action-button" onClick={() => window.print()}>
          <Printer size={18} />
          <span>Download PDF</span>
        </button>
        <button className="action-button" onClick={saveText}>
          <Download size={18} />
          <span>Save as text</span>
        </button>
        <button className="action-button" onClick={() => navigate("/")}>
          <RefreshCw size={18} />
          <span>New Interview</span>
        </button>
        <button className="action-button" onClick={() => navigate("/dashboard")}>
          <BarChart size={18} />
          <span>Dashboard</span>
        </button>
      </div>

      <section className="insights-grid results-insights">
        <div className="insight-card">
          <h4>
            <ThumbsUp size={16} /> Strengths
          </h4>
          {interview.strengths?.length ? (
            <ul className="insight-list">
              {interview.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">No clear strengths yet. Longer, more specific answers help.</p>
          )}
        </div>
        <div className="insight-card">
          <h4>
            <Target size={16} /> Areas for Improvement
          </h4>
          {interview.improvements?.length ? (
            <ul className="insight-list">
              {interview.improvements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing specific to improve. Great work.</p>
          )}
        </div>
      </section>

      <section className="delivery-stats" aria-label="Delivery statistics">
        <Stat
          label="Answered"
          value={`${metrics.answeredCount ?? 0} / ${interview.questions.length}`}
        />
        <Stat label="Words per answer" value={metrics.averageAnswerWords ?? "—"} />
        {!isCoding && (
          <Stat
            label="Speaking pace"
            value={metrics.averageWpm ? `${metrics.averageWpm} wpm` : "—"}
            hint={
              metrics.averageWpm
                ? "130–160 wpm is easy to follow"
                : "Only measured for voice answers"
            }
          />
        )}
        {!isCoding && <Stat label="Filler words" value={metrics.totalFillers ?? 0} />}
      </section>

      <section className="question-results">
        <h3>Question by question</h3>
        {interview.questions.map((q, index) => {
          const open = openAnswers.has(index);
          return (
            <article key={index} className="question-result">
              <header>
                <span className="question-number">Q{index + 1}</span>
                <h4>
                  {q.isFollowUp && <span className="followup-badge">Follow-up</span>}
                  {q.question}
                </h4>
                <span className="score-pill" style={{ "--score-color": scoreColor(q.score) }}>
                  {q.score ?? 0}
                </span>
              </header>

              <div className="score-bar" aria-hidden="true">
                <div
                  className="score-fill"
                  style={{ width: `${q.score ?? 0}%`, backgroundColor: scoreColor(q.score) }}
                />
              </div>

              <h5>Your answer</h5>
              {q.answer?.trim() ? (
                q.inputMode === "code" ? (
                  <pre className="answer-code">{q.answer}</pre>
                ) : (
                  <p className="answer-text">{q.answer}</p>
                )
              ) : (
                <p className="muted">No answer given.</p>
              )}

              {q.feedback && (
                <>
                  <h5>Feedback</h5>
                  <p>{q.feedback}</p>
                </>
              )}

              {q.idealAnswer && (
                <>
                  <button
                    className="model-answer-toggle no-print"
                    onClick={() => toggleModelAnswer(index)}
                    aria-expanded={open}
                  >
                    <Lightbulb size={16} />
                    {open ? "Hide model answer" : "Show model answer"}
                    {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <div className={`model-answer ${open ? "open" : ""}`}>
                    <h5>Model answer</h5>
                    <p>{q.idealAnswer}</p>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}

function Stat({ label, value, hint }) {
  return (
    <div className="delivery-stat">
      <span className="delivery-value">{value}</span>
      <span className="delivery-label">{label}</span>
      {hint && <span className="delivery-hint">{hint}</span>}
    </div>
  );
}
