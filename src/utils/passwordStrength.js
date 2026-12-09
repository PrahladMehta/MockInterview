const LABELS = [
  "Weak password",
  "Weak password",
  "Fair password",
  "Good password",
  "Strong password",
];

/** Score 0-4: length >= 8, an uppercase letter, a digit, a symbol. */
export function passwordStrength(password = "") {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return { score, message: password ? LABELS[score] : "Password strength" };
}
