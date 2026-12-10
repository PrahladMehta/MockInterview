/** "Asha Rao" -> "AR" */
export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

/** 75 -> "1:15" */
export const formatClock = (totalSeconds = 0) => {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** 75 -> "1 min 15 s", 3600 -> "60 min" */
export const formatDuration = (totalSeconds) => {
  if (totalSeconds === undefined || totalSeconds === null) return "—";
  const s = Math.max(0, Math.round(totalSeconds));
  if (s < 60) return `${s} s`;
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return seconds ? `${minutes} min ${seconds} s` : `${minutes} min`;
};

export const formatDate = (value, options = { day: "numeric", month: "short", year: "numeric" }) =>
  value ? new Date(value).toLocaleDateString(undefined, options) : "—";

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

/** Local calendar date as YYYY-MM-DD (toISOString would give the UTC date). */
export const localDateStamp = (value = new Date()) => {
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
