import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  BarChart2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Minus,
  Play,
  PlayCircle,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";
import { deleteInterview, getStats, listInterviews } from "../api/interviews";
import { getErrorMessage } from "../api/client";
import ConfirmModal from "../components/ConfirmModal";
import FullPageLoader from "../components/FullPageLoader";
import ScoreTrendChart from "../components/charts/ScoreTrendChart";
import TypeAverageBars from "../components/charts/TypeAverageBars";
import EmptyStateArt from "../components/illustrations/EmptyStateArt";
import { INTERVIEW_TYPES, TYPE_KEYS, typeLabel } from "../constants/interview";
import { formatDate, formatDuration, localDateStamp } from "../utils/format";
import { scoreColor } from "../utils/score";
import { downloadText } from "../utils/exportInterview";
import "../styles/dashboard.css";

const PAGE_SIZE = 10;
const STATUS_LABELS = { "on-going": "In progress", evaluating: "Scoring", completed: "Completed" };

// Quote cells that need it, and stop spreadsheet apps from running text that
// starts like a formula (the role is free text typed by the user).
const csvCell = (value) => {
  let text = value === undefined || value === null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Only send filters that are set; the API rejects empty values
const filterParams = ({ type, status }) => ({
  ...(type && { type }),
  ...(status && { status }),
});

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [history, setHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [filters, setFilters] = useState({ type: "", status: "" });
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadStats = useCallback(
    () =>
      getStats()
        .then(setStats)
        .catch((error) => setStatsError(getErrorMessage(error))),
    []
  );

  const loadHistory = useCallback(() => {
    setHistoryLoading(true);
    return listInterviews({ ...filterParams(filters), page, limit: PAGE_SIZE })
      .then(setHistory)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setHistoryLoading(false));
  }, [filters, page]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteInterview(toDelete._id);
      toast.success("Interview deleted");
      setToDelete(null);
      await Promise.all([loadStats(), loadHistory()]);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const rows = [];
      for (let p = 1; p <= 10; p += 1) {
        const data = await listInterviews({ ...filterParams(filters), page: p, limit: 100 });
        rows.push(...data.items);
        if (p >= data.pages) break;
      }
      const header = [
        "Date",
        "Type",
        "Role",
        "Experience",
        "Difficulty",
        "Status",
        "Score",
        "Questions",
        "Answered",
        "Duration (s)",
      ];
      const lines = rows.map((r) =>
        [
          localDateStamp(r.endAt || r.startAt),
          typeLabel(r.interviewType),
          r.role,
          r.yearsOfExperience,
          r.difficulty,
          STATUS_LABELS[r.status],
          r.score,
          r.questionCount,
          r.answeredCount ?? Math.min(r.currentIndex, r.questionCount),
          r.duration,
        ]
          .map(csvCell)
          .join(",")
      );
      downloadText(
        `interviewpro-history-${localDateStamp()}.csv`,
        [header.join(","), ...lines].join("\n"),
        "text/csv"
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  if (statsError) {
    return (
      <div className="empty-page">
        <h2>Could not load your dashboard</h2>
        <p>{statsError}</p>
        <button className="add-button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }
  if (!stats) return <FullPageLoader label="Loading your dashboard..." />;

  const hasAnyInterview = stats.totalInterviews > 0 || stats.inProgress > 0;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Performance Dashboard</h2>
        <p>Track your interview performance and progress over time</p>
      </div>

      {!hasAnyInterview ? (
        <div className="dashboard-content empty-dashboard">
          <EmptyStateArt variant="chart" />
          <h3>No interviews yet</h3>
          <p>Complete your first mock interview to see your scores and progress here.</p>
          <Link to="/" className="add-button">
            <Play size={18} />
            <span>Start an interview</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="stats-overview">
            <StatCard icon={BarChart2} label="Average score" value={stats.averageScore ?? "—"} />
            <StatCard icon={Award} label="Highest score" value={stats.highestScore ?? "—"} />
            <StatCard
              icon={Calendar}
              label="Completed interviews"
              value={stats.totalInterviews}
              note={stats.inProgress ? `${stats.inProgress} in progress` : null}
            />
            <ProgressCard progress={stats.progress} />
          </div>

          {stats.timeline.length > 0 && (
            <div className="chart-grid-2">
              <section className="dashboard-content chart-card">
                <h3>Score per interview</h3>
                <p className="chart-subtitle">
                  Completed interviews, oldest to newest (0–100). Select a point to open it.
                </p>
                <ScoreTrendChart
                  points={stats.timeline}
                  onSelect={(point) => navigate(`/interviews/${point._id}`)}
                />
              </section>
              <section className="dashboard-content chart-card">
                <h3>Average score by type</h3>
                <p className="chart-subtitle">Mean score of completed interviews (0–100)</p>
                <TypeAverageBars rows={stats.byType} />
              </section>
            </div>
          )}

          <div className="dashboard-content">
            <div className="filters-section">
              <h3>Interview History</h3>
              <div className="filters">
                <label className="filter-group">
                  <Filter size={16} />
                  <span className="visually-hidden">Interview type</span>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilter("type", e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All types</option>
                    {TYPE_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {INTERVIEW_TYPES[key].label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="filter-group">
                  <span className="visually-hidden">Status</span>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilter("status", e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All statuses</option>
                    <option value="completed">Completed</option>
                    <option value="on-going">In progress</option>
                  </select>
                </label>
                <button className="icon-button" onClick={exportCsv} disabled={exporting}>
                  <Download size={16} />
                  <span>{exporting ? "Exporting..." : "Export CSV"}</span>
                </button>
              </div>
            </div>

            <div className={`interviews-table history-table ${historyLoading ? "refreshing" : ""}`}>
              <div className="table-header" role="row">
                <div className="table-cell">Date</div>
                <div className="table-cell">Type</div>
                <div className="table-cell">Score</div>
                <div className="table-cell">Duration</div>
                <div className="table-cell">Questions</div>
                <div className="table-cell">Actions</div>
              </div>

              {history?.items.length ? (
                history.items.map((item) => (
                  <HistoryRow key={item._id} item={item} onDelete={() => setToDelete(item)} />
                ))
              ) : (
                <div className="empty-state">
                  <p>
                    {historyLoading ? "Loading..." : "No interviews found matching your filters."}
                  </p>
                </div>
              )}
            </div>

            {history && history.pages > 1 && (
              <div className="pagination">
                <button
                  className="icon-button"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page <= 1 || historyLoading}
                >
                  <ChevronLeft size={16} /> Previous
                </button>
                <span>
                  Page {history.page} of {history.pages}
                </span>
                <button
                  className="icon-button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= history.pages || historyLoading}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>

          {(stats.strengths.length > 0 || stats.improvements.length > 0) && (
            <div className="performance-insights">
              <h3>Performance Insights</h3>
              <p className="chart-subtitle">From your five most recent interviews</p>
              <div className="insights-grid">
                <div className="insight-card">
                  <h4>Strengths</h4>
                  <ul className="insight-list">
                    {stats.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="insight-card">
                  <h4>Areas for Improvement</h4>
                  <ul className="insight-list">
                    {stats.improvements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="insight-card">
                  <h4>Delivery</h4>
                  <ul className="insight-list">
                    <li>
                      Speaking pace:{" "}
                      {stats.delivery.averageWpm
                        ? `${stats.delivery.averageWpm} words/min`
                        : "answer by voice to measure it"}
                    </li>
                    <li>
                      Filler words per interview: {stats.delivery.averageFillersPerInterview ?? "—"}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {toDelete && (
        <ConfirmModal
          title="Delete interview?"
          confirmLabel="Delete"
          busyLabel="Deleting..."
          confirmIcon={<Trash2 size={18} />}
          danger
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        >
          <p>
            This removes the {typeLabel(toDelete.interviewType).toLowerCase()} interview from{" "}
            {formatDate(toDelete.startAt)} and its answers. It cannot be undone.
          </p>
        </ConfirmModal>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <Icon size={24} />
      </div>
      <div className="stat-content">
        <h3>{label}</h3>
        <div className="stat-value">{value}</div>
        {note && <div className="stat-note">{note}</div>}
      </div>
    </div>
  );
}

function ProgressCard({ progress }) {
  const direction =
    progress === null ? "none" : progress > 0 ? "up" : progress < 0 ? "down" : "flat";
  const Icon = { up: TrendingUp, down: TrendingDown, flat: Minus, none: TrendingUp }[direction];
  return (
    <div className={`stat-card progress-${direction}`}>
      <div className="stat-icon">
        <Icon size={24} />
      </div>
      <div className="stat-content">
        <h3>Progress</h3>
        <div className="stat-value">
          {progress === null ? "—" : `${progress > 0 ? "+" : ""}${progress}`}
        </div>
        <div className="stat-note">
          {progress === null
            ? "Complete 2 interviews to see a trend"
            : "Recent average vs the interviews before"}
        </div>
      </div>
    </div>
  );
}

function HistoryRow({ item, onDelete }) {
  const date = item.endAt || item.startAt;
  return (
    <div className="table-row">
      <div className="table-cell">{formatDate(date)}</div>
      <div className="table-cell">
        <span className={`category-badge ${item.interviewType}`}>
          {typeLabel(item.interviewType)}
        </span>
        {item.role && <span className="row-role">{item.role}</span>}
      </div>
      <div className="table-cell">
        {item.status === "completed" ? (
          <div className="score-display">
            <div className="score-bar">
              <div
                className="score-fill"
                style={{ width: `${item.score}%`, backgroundColor: scoreColor(item.score) }}
              />
            </div>
            <span>{item.score}</span>
          </div>
        ) : (
          <span className={`status-badge ${item.status}`}>{STATUS_LABELS[item.status]}</span>
        )}
      </div>
      <div className="table-cell">{formatDuration(item.duration)}</div>
      <div className="table-cell">
        {item.status === "completed"
          ? `${item.answeredCount ?? item.questionCount} / ${item.questionCount}`
          : `${Math.min(item.currentIndex, item.questionCount)} / ${item.questionCount}`}
      </div>
      <div className="table-cell row-actions">
        {item.status === "on-going" ? (
          <Link to={`/interviews/${item._id}/live`} className="view-button">
            <PlayCircle size={14} /> Resume
          </Link>
        ) : (
          <Link to={`/interviews/${item._id}`} className="view-button">
            View Details
          </Link>
        )}
        <button className="view-button icon-only" onClick={onDelete} aria-label="Delete interview">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
