// Decorative, slowly moving backdrop: aurora glows, a fading dot grid,
// sound-wave ribbons along the bottom and drifting particles. Everything is
// aria-hidden and stops when the user prefers reduced motion.

// Fixed positions so the layout is identical on every render
const PARTICLES = [
  { x: 8, y: 82, r: 2.5, d: 26, delay: -4 },
  { x: 17, y: 64, r: 1.8, d: 32, delay: -12 },
  { x: 26, y: 90, r: 3, d: 28, delay: -20 },
  { x: 38, y: 74, r: 1.6, d: 36, delay: -8 },
  { x: 47, y: 95, r: 2.2, d: 30, delay: -16 },
  { x: 58, y: 70, r: 2.8, d: 34, delay: -2 },
  { x: 66, y: 88, r: 1.7, d: 27, delay: -24 },
  { x: 75, y: 66, r: 2.4, d: 31, delay: -10 },
  { x: 84, y: 92, r: 1.9, d: 29, delay: -18 },
  { x: 92, y: 78, r: 2.6, d: 35, delay: -6 },
];

// One wave period is 720 units wide; the path holds four so it can slide
// left by half its width and loop seamlessly.
const wavePath = (base, amp) => {
  let d = `M0 ${base}`;
  for (let x = 0; x < 2880; x += 720) {
    d += ` C${x + 180} ${base - amp}, ${x + 360 - 180} ${base - amp}, ${x + 360} ${base}`;
    d += ` S${x + 720 - 180} ${base + amp}, ${x + 720} ${base}`;
  }
  return `${d} L2880 320 L0 320 Z`;
};

export default function AnimatedBackground() {
  return (
    <div className="app-backdrop" aria-hidden="true">
      <div className="aurora aurora-1" />
      <div className="aurora aurora-2" />
      <div className="aurora aurora-3" />
      <div className="aurora aurora-4" />

      <svg className="backdrop-dots" width="100%" height="100%">
        <defs>
          <pattern id="backdrop-dot-pattern" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="1.3" cy="1.3" r="1.3" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#backdrop-dot-pattern)" />
      </svg>

      <svg className="backdrop-waves" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <g className="wave wave-slow">
          <path d={wavePath(170, 46)} />
        </g>
        <g className="wave wave-fast">
          <path d={wavePath(215, 32)} />
        </g>
      </svg>

      {/* No viewBox: positions are percentages and sizes stay round at any aspect ratio */}
      <svg className="backdrop-particles" width="100%" height="100%">
        {PARTICLES.map((p, i) => (
          <circle
            key={i}
            cx={`${p.x}%`}
            cy={`${p.y}%`}
            r={p.r}
            style={{ animationDuration: `${p.d}s`, animationDelay: `${p.delay}s` }}
          />
        ))}
      </svg>
    </div>
  );
}
