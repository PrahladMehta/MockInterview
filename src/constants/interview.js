import { Briefcase, Code, SquareTerminal, Users } from "lucide-react";

export const INTERVIEW_TYPES = {
  general: {
    label: "General",
    icon: Users,
    needsRole: false,
    defaultCount: 5,
    defaultTime: 120,
    description: "Background, motivation, goals and fit for the role.",
  },
  behavioral: {
    label: "Behavioral",
    icon: Briefcase,
    needsRole: false,
    defaultCount: 5,
    defaultTime: 120,
    description: "Real situations from your past, answered with STAR.",
  },
  technical: {
    label: "Technical",
    icon: Code,
    needsRole: true,
    defaultCount: 10,
    defaultTime: 120,
    description: "Concepts and practical skills for your role and level.",
  },
  coding: {
    label: "Coding",
    icon: SquareTerminal,
    needsRole: true,
    defaultCount: 3,
    defaultTime: 900,
    description: "Short problems solved in a code editor, reviewed by AI.",
  },
};

export const TYPE_KEYS = Object.keys(INTERVIEW_TYPES);

export const ROLE_PRESETS = ["React", "MERN", "Node.js", "Python", "Java", "System Design"];

export const EXPERIENCE_LEVELS = ["Fresher", "1 Year", "2 Years", "3 Years", "4 Years", "5+ Years"];

export const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export const QUESTION_COUNTS = [3, 5, 8, 10, 15];

export const TIME_OPTIONS = {
  default: [60, 120, 180, 300],
  coding: [600, 900, 1200, 1800],
};

export const INTERVIEW_TIPS = [
  "Use the STAR method (Situation, Task, Action, Result) for behavioral questions.",
  "Pause for a moment to structure your answer before you start speaking.",
  "Focus on specific examples rather than general statements.",
  "Be concise and stay on topic with your answers.",
  "If you are unsure, say how you would find the answer. Reasoning counts.",
  "Mention trade-offs: interviewers like to hear why, not just what.",
  "For coding problems, state your approach and its complexity before writing code.",
  "Show enthusiasm and positive energy.",
];

export const typeLabel = (type) => INTERVIEW_TYPES[type]?.label ?? type;
