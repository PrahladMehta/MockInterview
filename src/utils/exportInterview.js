import { typeLabel } from "../constants/interview";
import { formatDateTime } from "./format";

/** Plain-text report of an interview, for the "Save as text" download. */
export function interviewToText(interview) {
  const lines = [
    `InterviewPro - ${typeLabel(interview.interviewType)} interview`,
    interview.role ? `Role: ${interview.role} (${interview.yearsOfExperience || "any level"})` : "",
    `Date: ${formatDateTime(interview.endAt || interview.startAt)}`,
    interview.score !== undefined ? `Overall score: ${interview.score}/100` : "",
    "",
  ];

  if (interview.feedback) lines.push("Summary", interview.feedback, "");
  if (interview.strengths?.length) {
    lines.push("Strengths", ...interview.strengths.map((s) => `- ${s}`), "");
  }
  if (interview.improvements?.length) {
    lines.push("To improve", ...interview.improvements.map((s) => `- ${s}`), "");
  }

  interview.questions.forEach((q, i) => {
    lines.push(
      "----------------------------------------",
      `Question ${i + 1}${q.isFollowUp ? " (follow-up)" : ""}${q.score !== undefined ? ` - ${q.score}/100` : ""}`,
      q.question,
      "",
      "Your answer:",
      q.answer?.trim() || "(no answer)",
      ""
    );
    if (q.feedback) lines.push("Feedback:", q.feedback, "");
    if (q.idealAnswer) lines.push("Model answer:", q.idealAnswer, "");
  });

  return lines.filter((line, i, all) => !(line === "" && all[i - 1] === "")).join("\n");
}

export function downloadText(filename, text, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
