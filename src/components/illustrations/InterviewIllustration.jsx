import { useId } from "react";

// Heights of the answer waveform bars
const WAVE = [10, 18, 26, 14, 30, 20, 12, 24, 16, 8, 20, 14];

// Four-point sparkle centred on 0,0
const SPARKLE = "M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z";

/**
 * Hero art: an AI interviewer speaking (rippling rings), a question bubble,
 * a spoken answer (live waveform), a score card filling up, a microphone
 * chip and twinkling sparkles. Colours follow the theme tokens.
 */
export default function InterviewIllustration({ className = "" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name) => `${name}-${uid}`;

  return (
    <svg
      className={`illustration interview-illustration ${className}`}
      viewBox="0 0 440 340"
      role="img"
      aria-label="Illustration: an AI interviewer asks a question, listens to a spoken answer and shows a score"
    >
      <defs>
        <linearGradient id={id("brand")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="0.6" stopColor="#0e7490" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <filter id={id("shadow")} x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#04161b" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Soft halo behind everything */}
      <circle cx="210" cy="170" r="150" className="ill-halo" />

      {/* Main interview window */}
      <g className="ill-float-slow">
        <rect
          x="36"
          y="44"
          width="300"
          height="222"
          rx="24"
          className="ill-panel"
          filter={`url(#${id("shadow")})`}
        />
        <circle cx="62" cy="68" r="5" fill="#f87171" />
        <circle cx="78" cy="68" r="5" fill="#fbbf24" />
        <circle cx="94" cy="68" r="5" fill="#34d399" />
        <rect x="114" y="64" width="112" height="8" rx="4" className="ill-line" />

        {/* Interviewer avatar with voice ripples */}
        <g transform="translate(104 158)">
          <circle r="42" className="ill-ripple" />
          <circle r="42" className="ill-ripple ill-ripple-late" />
          <circle r="40" fill={`url(#${id("brand")})`} />
          <path
            d="M-40 -4A40 40 0 0 1 40 -4"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="4"
            fill="none"
          />
          <rect x="-15" y="-12" width="8" height="13" rx="4" fill="#ffffff" className="ill-blink" />
          <rect x="7" y="-12" width="8" height="13" rx="4" fill="#ffffff" className="ill-blink" />
          <path
            d="M-13 11Q0 21 13 11"
            stroke="#ffffff"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        {/* Question bubble */}
        <g className="ill-pop">
          <rect x="168" y="100" width="148" height="58" rx="16" fill={`url(#${id("brand")})`} />
          <path d="M176 156l-8 14 20-12z" fill="#0e7490" />
          <rect x="184" y="116" width="104" height="8" rx="4" fill="#ffffff" fillOpacity="0.95" />
          <rect x="184" y="132" width="72" height="8" rx="4" fill="#ffffff" fillOpacity="0.7" />
        </g>

        {/* Spoken answer */}
        <g className="ill-pop ill-pop-late">
          <rect x="184" y="182" width="134" height="52" rx="16" className="ill-panel-alt" />
          <g transform="translate(200 208)">
            {WAVE.map((h, i) => (
              <rect
                key={i}
                x={i * 8.5}
                y={-h / 2}
                width="4.5"
                height={h}
                rx="2.25"
                className="ill-bar"
                style={{ animationDelay: `${(i % 6) * 0.11}s` }}
              />
            ))}
          </g>
        </g>
      </g>

      {/* Score card */}
      <g transform="translate(296 214)">
        <g className="ill-float">
          <rect
            width="118"
            height="100"
            rx="20"
            className="ill-panel"
            filter={`url(#${id("shadow")})`}
          />
          <circle cx="40" cy="50" r="23" className="ill-track" />
          <circle
            cx="40"
            cy="50"
            r="23"
            className="ill-score"
            stroke={`url(#${id("ring")})`}
            pathLength="100"
            strokeDasharray="100"
            transform="rotate(-90 40 50)"
          />
          <text x="40" y="55.5" textAnchor="middle" className="ill-score-text">
            82
          </text>
          <rect x="74" y="36" width="30" height="6" rx="3" className="ill-line" />
          <rect x="74" y="48" width="22" height="6" rx="3" className="ill-line" />
          <rect x="74" y="60" width="26" height="6" rx="3" className="ill-line" />
        </g>
      </g>

      {/* Microphone chip */}
      <g transform="translate(360 78)">
        <g className="ill-float-alt">
          <circle r="27" fill="#f59e0b" filter={`url(#${id("shadow")})`} />
          <rect x="-6.5" y="-15" width="13" height="19" rx="6.5" fill="#3b2300" />
          <path
            d="M-11.5 -2a11.5 11.5 0 0 0 23 0"
            stroke="#3b2300"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M0 9.5v6" stroke="#3b2300" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      {/* Sparkles */}
      <g transform="translate(30 258) scale(0.9)">
        <path d={SPARKLE} className="ill-sparkle" />
      </g>
      <g transform="translate(392 170) scale(0.6)">
        <path d={SPARKLE} className="ill-sparkle ill-sparkle-late" />
      </g>
      <g transform="translate(250 30) scale(0.7)">
        <path d={SPARKLE} className="ill-sparkle ill-sparkle-mid" />
      </g>
    </svg>
  );
}
