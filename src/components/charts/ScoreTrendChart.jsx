import { useState } from "react";
import { useElementWidth } from "./useElementWidth";
import { typeLabel } from "../../constants/interview";
import { formatDate } from "../../utils/format";

const HEIGHT = 240;
const MARGIN = { top: 16, right: 44, bottom: 30, left: 36 };
const Y_TICKS = [0, 25, 50, 75, 100];

/**
 * Score of each completed interview, oldest to newest. One series, so no
 * legend; the latest score is labelled at the end of the line, a crosshair
 * tooltip gives every point, and arrow keys move through the points.
 * The interview history table below the chart lists the same values.
 */
export default function ScoreTrendChart({ points, onSelect }) {
  const [containerRef, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const plotW = width - MARGIN.left - MARGIN.right;
  const plotH = HEIGHT - MARGIN.top - MARGIN.bottom;
  const x = (i) =>
    MARGIN.left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (score) => MARGIN.top + plotH - (score / 100) * plotH;

  const coords = points.map((p, i) => [x(i), y(p.score)]);
  const line = coords.map(([cx, cy], i) => `${i ? "L" : "M"}${cx},${cy}`).join(" ");
  const area =
    coords.length > 1 ? `${line} L${coords.at(-1)[0]},${y(0)} L${coords[0][0]},${y(0)} Z` : "";

  // Date labels: first, last and a few evenly spaced in between, without
  // repeating a date when several interviews happened on the same day
  const tickLabel = (i) => formatDate(points[i].date, { day: "numeric", month: "short" });
  const tickEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(plotW / 110))));
  const xTicks = points
    .map((p, i) => i)
    .filter((i) => i === 0 || i === points.length - 1 || i % tickEvery === 0)
    .filter((i, k, all) => k === 0 || x(i) - x(all[k - 1]) > 70)
    .filter((i, k, all) => k === 0 || tickLabel(i) !== tickLabel(all[k - 1]));

  const nearestIndex = (clientX, rect) => {
    if (points.length === 1) return 0;
    const px = clientX - rect.left - MARGIN.left;
    return Math.min(points.length - 1, Math.max(0, Math.round((px / plotW) * (points.length - 1))));
  };

  const onPointerMove = (event) => {
    setActive(nearestIndex(event.clientX, event.currentTarget.getBoundingClientRect()));
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      setActive((i) => Math.min(points.length - 1, Math.max(0, (i ?? points.length - 1) + step)));
    } else if (event.key === "Enter" && active !== null) {
      onSelect?.(points[active]);
    }
  };

  const latest = points.at(-1);
  const best = Math.max(...points.map((p) => p.score));
  const current = active !== null ? points[active] : null;
  const tooltipLeft = current ? Math.min(Math.max(x(active), 80), width - 80) : 0;

  return (
    <div className="trend-chart" ref={containerRef}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`Score per interview: ${points.length} interviews, latest ${latest.score}, highest ${best}.`}
      >
        {Y_TICKS.map((tick) => (
          <g key={tick}>
            <line
              className="chart-grid"
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y(tick)}
              y2={y(tick)}
            />
            <text
              className="chart-axis-text"
              x={MARGIN.left - 8}
              y={y(tick)}
              dy="0.32em"
              textAnchor="end"
            >
              {tick}
            </text>
          </g>
        ))}

        {xTicks.map((i) => (
          <text
            key={i}
            className="chart-axis-text"
            x={x(i)}
            y={HEIGHT - 8}
            textAnchor={
              points.length === 1
                ? "middle"
                : i === 0
                  ? "start"
                  : i === points.length - 1
                    ? "end"
                    : "middle"
            }
          >
            {tickLabel(i)}
          </text>
        ))}

        {area && <path className="chart-area" d={area} />}
        {coords.length > 1 && <path className="chart-line" d={line} />}

        {current && (
          <line
            className="chart-crosshair"
            x1={x(active)}
            x2={x(active)}
            y1={MARGIN.top}
            y2={MARGIN.top + plotH}
          />
        )}

        {coords.map(([cx, cy], i) => (
          <circle
            key={points[i]._id}
            className={`chart-dot ${i === active ? "active" : ""}`}
            cx={cx}
            cy={cy}
            r={i === active ? 6 : 4}
          />
        ))}

        <text
          className="chart-end-label"
          x={coords.at(-1)[0] + 10}
          y={coords.at(-1)[1]}
          dy="0.32em"
        >
          {latest.score}
        </text>

        {/* Hit area for the crosshair: the whole plot, not the 2px line */}
        <rect
          className="chart-hit"
          x={MARGIN.left - 12}
          y={MARGIN.top}
          width={plotW + 24}
          height={plotH}
          tabIndex={0}
          role="button"
          aria-label="Explore scores: use the left and right arrow keys, Enter opens the interview"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(points.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
          onClick={() => current && onSelect?.(current)}
        />
      </svg>

      {current && (
        <div className="chart-tooltip" style={{ left: tooltipLeft }} role="status">
          <strong>{current.score}</strong>
          <span>
            {typeLabel(current.interviewType)} · {formatDate(current.date)}
          </span>
        </div>
      )}
    </div>
  );
}
