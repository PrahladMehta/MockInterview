// Confetti pieces: direction (degrees), distance (px), shape and colour
const PIECES = [
  [-80, 78, "rect", "#14b8a6"],
  [-55, 86, "circle", "#f59e0b"],
  [-30, 80, "rect", "#38bdf8"],
  [-5, 90, "circle", "#ec4899"],
  [20, 82, "rect", "#f59e0b"],
  [45, 88, "circle", "#14b8a6"],
  [70, 80, "rect", "#818cf8"],
  [100, 84, "circle", "#38bdf8"],
  [130, 90, "rect", "#f59e0b"],
  [160, 80, "circle", "#14b8a6"],
  [190, 86, "rect", "#ec4899"],
  [215, 82, "circle", "#f59e0b"],
  [240, 88, "rect", "#38bdf8"],
  [262, 80, "circle", "#818cf8"],
];

const SPARKLE = "M0 -10C1 -3 3 -1 10 0C3 1 1 3 0 10C-1 3 -3 1 -10 0C-3 -1 -1 -3 0 -10Z";

/** A one-off confetti burst and sparkles around a high score. */
export default function Celebration() {
  return (
    <svg className="celebration" viewBox="-110 -110 220 220" aria-hidden="true">
      {PIECES.map(([angle, distance, shape, color], i) => {
        const rad = (angle * Math.PI) / 180;
        const style = {
          "--tx": `${Math.cos(rad) * distance}px`,
          "--ty": `${Math.sin(rad) * distance}px`,
          "--rot": `${angle * 3}deg`,
          animationDelay: `${(i % 5) * 0.04}s`,
        };
        return shape === "rect" ? (
          <rect key={i} x="-3" y="-6" width="6" height="12" rx="1.5" fill={color} style={style} />
        ) : (
          <circle key={i} r="4" fill={color} style={style} />
        );
      })}
      <g transform="translate(-78 -62)">
        <path d={SPARKLE} className="ill-sparkle" />
      </g>
      <g transform="translate(80 -48) scale(0.7)">
        <path d={SPARKLE} className="ill-sparkle ill-sparkle-late" />
      </g>
      <g transform="translate(70 70) scale(0.6)">
        <path d={SPARKLE} className="ill-sparkle ill-sparkle-mid" />
      </g>
    </svg>
  );
}
