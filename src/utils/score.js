// One place for how scores are described and coloured across the app.
// The colours are theme tokens (styles/theme.css), checked for colour-blind
// separation and contrast in both themes; the label always accompanies them.
const BANDS = [
  { min: 80, label: "Excellent", color: "var(--score-excellent)" },
  { min: 60, label: "Good", color: "var(--score-good)" },
  { min: 40, label: "Fair", color: "var(--score-fair)" },
  { min: 0, label: "Needs work", color: "var(--score-bad)" },
];

export const scoreBand = (score = 0) => BANDS.find((band) => score >= band.min) ?? BANDS.at(-1);

export const scoreColor = (score) => scoreBand(score).color;
