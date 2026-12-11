import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Calendar,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Gauge,
  Info,
  Layers,
  ListOrdered,
  MessageSquare,
  Mic,
  Play,
  PlayCircle,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import toast from "react-hot-toast";
import { deleteInterview, listInterviews, startInterview } from "../api/interviews";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { isSpeechRecognitionSupported } from "../hooks/useSpeechRecognition";
import ConfirmModal from "../components/ConfirmModal";
import InterviewIllustration from "../components/illustrations/InterviewIllustration";
import {
  DIFFICULTIES,
  EXPERIENCE_LEVELS,
  INTERVIEW_TYPES,
  QUESTION_COUNTS,
  ROLE_PRESETS,
  TIME_OPTIONS,
  TYPE_KEYS,
  typeLabel,
} from "../constants/interview";
import { formatDateTime, formatDuration } from "../utils/format";
import { getPreference, setPreference } from "../utils/preferences";
import "../styles/interview.css";

const MAX_JD = 5000;
const MAX_RESUME = 8000;

export default function InterviewSetup() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [type, setType] = useState("general");
  const [role, setRole] = useState(user?.profile?.targetRole || "");
  const [experience, setExperience] = useState(user?.profile?.experience || "");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState(INTERVIEW_TYPES.general.defaultCount);
  const [timePerQuestion, setTimePerQuestion] = useState(INTERVIEW_TYPES.general.defaultTime);
  const [followUps, setFollowUps] = useState(() => getPreference("followUps", false));
  const [readAloud, setReadAloud] = useState(() => getPreference("readAloud", true));
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [starting, setStarting] = useState(false);

  const [unfinished, setUnfinished] = useState([]);
  const [toDiscard, setToDiscard] = useState(null);
  const [discarding, setDiscarding] = useState(false);

  const config = INTERVIEW_TYPES[type];
  const missingRole = config.needsRole && (!role.trim() || !experience);
  const timeOptions = type === "coding" ? TIME_OPTIONS.coding : TIME_OPTIONS.default;

  useEffect(() => {
    listInterviews({ status: "on-going", limit: 5 })
      .then((data) => setUnfinished(data.items))
      .catch(() => {}); // not essential for starting a new interview
  }, []);

  const chooseType = (next) => {
    setType(next);
    setQuestionCount(INTERVIEW_TYPES[next].defaultCount);
    setTimePerQuestion(INTERVIEW_TYPES[next].defaultTime);
  };

  const loadResumeFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name) && !file.type.startsWith("text/")) {
      toast.error("Please upload a .txt or .md file, or paste the text instead.");
      return;
    }
    const text = await file.text();
    if (text.length > MAX_RESUME) {
      toast(`Only the first ${MAX_RESUME.toLocaleString()} characters are used.`, { icon: "✂️" });
    }
    setResumeText(text.slice(0, MAX_RESUME));
  };

  const start = async () => {
    setPreference("followUps", followUps);
    setPreference("readAloud", readAloud);
    setStarting(true);
    try {
      const interview = await startInterview({
        interviewType: type,
        role: role.trim(),
        yearsOfExperience: experience,
        difficulty,
        questionCount,
        timePerQuestion,
        followUps: type !== "coding" && followUps,
        jobDescription: jobDescription.trim(),
        resumeText: resumeText.trim(),
      });
      if (interview.questionSource === "bank") {
        toast("The AI is busy, so this interview uses our standard question set.", { icon: "ℹ️" });
      }
      navigate(`/interviews/${interview._id}/live`, { state: { interview } });
    } catch (error) {
      toast.error(getErrorMessage(error));
      setStarting(false);
    }
  };

  const discard = async () => {
    setDiscarding(true);
    try {
      await deleteInterview(toDiscard._id);
      setUnfinished((items) => items.filter((item) => item._id !== toDiscard._id));
      toast.success("Interview discarded");
      setToDiscard(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDiscarding(false);
    }
  };

  return (
    <div className="mock-interview-container">
      <div className="setup-section">
        <section className="setup-hero">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> Your AI interview coach
            </span>
            <h2>
              {user?.name ? `${user.name.split(" ")[0]}, ready` : "Ready"} for your{" "}
              <span className="gradient-text">next interview?</span>
            </h2>
            <p>
              Pick a format, answer out loud or by typing, and get a score with feedback and a model
              answer for every question.
            </p>
            <ul className="hero-points">
              <li>
                <Mic size={15} /> Voice or typed answers
              </li>
              <li>
                <MessageSquare size={15} /> Real follow-up questions
              </li>
              <li>
                <Award size={15} /> Scored with model answers
              </li>
            </ul>
          </div>
          <InterviewIllustration className="setup-hero-art" />
        </section>

        {unfinished.length > 0 && (
          <div className="category-selector resume-panel">
            <h3>Continue where you left off</h3>
            <ul className="resume-list">
              {unfinished.map((item) => (
                <li key={item._id} className="resume-item">
                  <div>
                    <strong>
                      {typeLabel(item.interviewType)}
                      {item.role ? ` · ${item.role}` : ""}
                    </strong>
                    <span>
                      {Math.min(item.currentIndex, item.questionCount)} of {item.questionCount}{" "}
                      answered · started {formatDateTime(item.startAt)}
                    </span>
                  </div>
                  <div className="resume-actions">
                    <button
                      className="icon-button"
                      onClick={() => navigate(`/interviews/${item._id}/live`)}
                    >
                      <PlayCircle size={16} />
                      <span>Resume</span>
                    </button>
                    <button
                      className="icon-button danger"
                      onClick={() => setToDiscard(item)}
                      aria-label="Discard interview"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="category-selector">
          <h3>Choose your interview</h3>
          <div className="type-grid" role="radiogroup" aria-label="Interview type">
            {TYPE_KEYS.map((key) => {
              const { icon: Icon, label, description } = INTERVIEW_TYPES[key];
              const active = type === key;
              return (
                <button
                  key={key}
                  role="radio"
                  aria-checked={active}
                  className={`type-card ${active ? "active" : ""}`}
                  onClick={() => chooseType(key)}
                >
                  <span className="type-card-icon">
                    <Icon size={20} />
                  </span>
                  <span className="type-card-text">
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </span>
                  {active && <CircleCheck size={18} className="type-card-check" />}
                </button>
              );
            })}
          </div>

          <div className="selection-container">
            <div className="selection-group">
              <div className="selection-header">
                <Layers size={20} />
                <h4>{config.needsRole ? "Your Role" : "Target Role (optional)"}</h4>
              </div>
              <div className="selection-options">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    className={role === preset ? "active" : ""}
                    onClick={() => setRole(role === preset ? "" : preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                className="setup-input"
                type="text"
                placeholder="Or type any role, e.g. Data Analyst"
                value={ROLE_PRESETS.includes(role) ? "" : role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={100}
                aria-label="Custom role"
              />
            </div>

            <div className="selection-group">
              <div className="selection-header">
                <Calendar size={20} />
                <h4>{config.needsRole ? "Years of Experience" : "Experience (optional)"}</h4>
              </div>
              <div className="selection-options">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level}
                    className={experience === level ? "active" : ""}
                    onClick={() => setExperience(experience === level ? "" : level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="settings-grid">
            <div className="setting">
              <span className="setting-label">
                <Gauge size={16} /> Difficulty
              </span>
              <div className="segmented" role="radiogroup" aria-label="Difficulty">
                {DIFFICULTIES.map(({ value, label }) => (
                  <button
                    key={value}
                    role="radio"
                    aria-checked={difficulty === value}
                    className={difficulty === value ? "active" : ""}
                    onClick={() => setDifficulty(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="setting">
              <span className="setting-label">
                <ListOrdered size={16} /> Questions
              </span>
              <select
                className="filter-select"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              >
                {QUESTION_COUNTS.map((n) => (
                  <option key={n} value={n}>
                    {n} questions
                  </option>
                ))}
              </select>
            </label>

            <label className="setting">
              <span className="setting-label">
                <Timer size={16} /> Time per question
              </span>
              <select
                className="filter-select"
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
              >
                {timeOptions.map((seconds) => (
                  <option key={seconds} value={seconds}>
                    {formatDuration(seconds)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="toggle-list">
            {type !== "coding" && (
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={followUps}
                  onChange={(e) => setFollowUps(e.target.checked)}
                />
                <MessageSquare size={16} />
                <span>
                  <strong>Adaptive follow-ups</strong> — the interviewer may ask a follow-up based
                  on your answer
                </span>
              </label>
            )}
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={readAloud}
                onChange={(e) => setReadAloud(e.target.checked)}
              />
              <Volume2 size={16} />
              <span>
                <strong>Read questions aloud</strong>
              </span>
            </label>
          </div>

          <div className="personalize">
            <button
              className="personalize-toggle"
              onClick={() => setShowPersonalize((open) => !open)}
              aria-expanded={showPersonalize}
            >
              <Sparkles size={16} />
              <span>Tailor questions to a job or your resume (optional)</span>
              {showPersonalize ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showPersonalize && (
              <div className="personalize-body">
                <label className="form-field">
                  <span>Job description</span>
                  <textarea
                    rows={5}
                    maxLength={MAX_JD}
                    placeholder="Paste the job description here"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  <small>
                    {jobDescription.length.toLocaleString()} / {MAX_JD.toLocaleString()}
                  </small>
                </label>
                <label className="form-field">
                  <span>Resume</span>
                  <textarea
                    rows={5}
                    maxLength={MAX_RESUME}
                    placeholder="Paste your resume as text"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
                  <small>
                    {resumeText.length.toLocaleString()} / {MAX_RESUME.toLocaleString()}
                  </small>
                </label>
                <label className="icon-button upload-button">
                  <Upload size={16} />
                  <span>Upload a .txt file</span>
                  <input
                    type="file"
                    accept=".txt,.md,text/plain"
                    onChange={loadResumeFile}
                    hidden
                  />
                </label>
              </div>
            )}
          </div>

          {!isSpeechRecognitionSupported() && type !== "coding" && (
            <p className="setup-note">
              <Info size={16} />
              Voice answers need Chrome or Edge. In this browser you can type your answers.
            </p>
          )}

          {missingRole && (
            <p className="setup-note">
              <Info size={16} />
              Choose a role and your experience to start a {config.label.toLowerCase()} interview.
            </p>
          )}

          <button
            className={`start-button ${starting ? "loading" : ""}`}
            onClick={start}
            disabled={starting || missingRole}
          >
            {starting ? (
              <>
                <div className="spinner"></div>
                <span>Preparing your questions...</span>
              </>
            ) : (
              <>
                <Play size={20} />
                <span>Start Interview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {toDiscard && (
        <ConfirmModal
          title="Discard interview?"
          confirmLabel="Discard"
          busyLabel="Discarding..."
          confirmIcon={<Trash2 size={18} />}
          danger
          busy={discarding}
          onConfirm={discard}
          onCancel={() => setToDiscard(null)}
        >
          <p>Your answers to this unfinished interview will be deleted.</p>
        </ConfirmModal>
      )}
    </div>
  );
}
