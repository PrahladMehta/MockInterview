import { TYPE_KEYS, typeLabel } from "../../constants/interview";

/**
 * Average score per interview type as horizontal bars on a 0-100 scale.
 * One measure, so every bar is the same colour; the type is the row label,
 * the average sits at the bar's tip, and the count and best score are
 * printed under the label so no value depends on hovering.
 */
export default function TypeAverageBars({ rows }) {
  const ordered = [...rows].sort(
    (a, b) => TYPE_KEYS.indexOf(a.interviewType) - TYPE_KEYS.indexOf(b.interviewType)
  );

  return (
    <ul className="type-bars" aria-label="Average score by interview type">
      {ordered.map((row) => (
        <li key={row.interviewType} className="type-bar-row">
          <span className="type-bar-label">
            {typeLabel(row.interviewType)}
            <small>
              {row.count} {row.count === 1 ? "interview" : "interviews"} · best {row.highestScore}
            </small>
          </span>
          <span
            className="type-bar-track"
            role="img"
            aria-label={`${typeLabel(row.interviewType)} average ${row.averageScore} out of 100`}
          >
            <span className="type-bar-fill" style={{ width: `${row.averageScore}%` }} />
            <span className="type-bar-value" style={{ left: `${row.averageScore}%` }}>
              {row.averageScore}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
