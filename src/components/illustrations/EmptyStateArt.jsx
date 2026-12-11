const SPARKLE = "M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z";

/**
 * Small decorative scenes for empty and error states.
 * variant "chart": an empty chart waiting for data, with a magnifier.
 * variant "lost": a compass whose needle searches for the way.
 */
export default function EmptyStateArt({ variant = "chart", className = "" }) {
  return (
    <svg
      className={`illustration empty-art ${className}`}
      viewBox="0 0 260 190"
      width="260"
      height="190"
      aria-hidden="true"
    >
      <circle cx="130" cy="98" r="82" className="ill-halo" />

      {variant === "chart" ? (
        <>
          <g className="ill-float-slow">
            <rect x="46" y="40" width="168" height="112" rx="18" className="ill-panel" />
            <path d="M68 128H194M68 128V62" className="ill-axis" />
            <polyline points="72,118 100,104 126,110 152,86 180,74" className="ill-dashed" />
            {[
              [100, 104],
              [152, 86],
              [180, 74],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="4.5" className="ill-dot" />
            ))}
          </g>
          <g transform="translate(196 128)">
            <g className="ill-float">
              <circle r="20" className="ill-lens" />
              <path d="M14 14l16 16" className="ill-handle" />
            </g>
          </g>
        </>
      ) : (
        <>
          <g className="ill-float-slow">
            <circle cx="130" cy="96" r="58" className="ill-panel" />
            <circle cx="130" cy="96" r="44" className="ill-axis" fill="none" />
            {[0, 90, 180, 270].map((angle) => (
              <rect
                key={angle}
                x="128"
                y="44"
                width="4"
                height="10"
                rx="2"
                className="ill-line"
                transform={`rotate(${angle} 130 96)`}
              />
            ))}
            <g className="ill-needle">
              <path d="M130 58l9 38h-18z" fill="#f59e0b" />
              <path d="M130 134l-9-38h18z" className="ill-needle-tail" />
              <circle cx="130" cy="96" r="5" className="ill-dot" />
            </g>
          </g>
        </>
      )}

      <g transform="translate(40 52) scale(0.8)">
        <path d={SPARKLE} className="ill-sparkle" />
      </g>
      <g transform="translate(226 36) scale(0.55)">
        <path d={SPARKLE} className="ill-sparkle ill-sparkle-late" />
      </g>
    </svg>
  );
}
