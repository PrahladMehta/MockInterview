import { useId } from "react";

/**
 * The InterviewPro mark: a speech bubble holding a voice waveform, on the
 * brand gradient, with a saffron spark. Gradient ids are unique per instance
 * so several logos can share a page.
 */
export function LogoMark({ size = 36, className = "" }) {
  const gradientId = `logo-bg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      className={`logo-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="2"
          x2="44"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="0.55" stopColor="#0e7490" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${gradientId})`} />
      <path
        d="M12 16.5C12 13.46 14.46 11 17.5 11h13c3.04 0 5.5 2.46 5.5 5.5v9c0 3.04-2.46 5.5-5.5 5.5H22.2L16 36.2V31c-2.35-.66-4-2.8-4-5.3z"
        fill="#ffffff"
      />
      <g className="logo-wave" fill="#0e7490">
        <rect x="16.25" y="18.5" width="2.6" height="5" rx="1.3" />
        <rect x="20.55" y="15.5" width="2.6" height="11" rx="1.3" />
        <rect x="24.85" y="17" width="2.6" height="8" rx="1.3" />
        <rect x="29.15" y="19" width="2.6" height="4" rx="1.3" />
      </g>
      <circle cx="38.5" cy="9.5" r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  );
}

/** Mark plus "InterviewPro" wordmark. */
export default function Logo({ size = 36 }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      <span className="brand-name">
        Interview<span className="brand-accent">Pro</span>
      </span>
    </span>
  );
}
