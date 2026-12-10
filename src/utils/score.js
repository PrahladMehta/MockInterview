// One place for how scores are described and coloured across the app.
const BANDS = [
  { min: 80, label: "Excellent", color: "var(--secondary)" },
  { min: 60, label: "Good", color: "var(--primary)" },
  { min: 40, label: "Fair", color: "#f59e0b" },
  { min: 0, label: "Needs work", color: "#ef4444" },
];

export const scoreBand = (score = 0) => BANDS.find((band) => score >= band.min) ?? BANDS.at(-1);

export const scoreColor = (score) => scoreBand(score).color;
