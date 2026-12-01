export type NavPage =
  | "dashboard"
  | "subjects"
  | "smart-timetable"
  | "assignments-and-deadlines"
  | "ai-study-assistant"
  | "progress-tracker"
  | "code-and-github-docs";

export type Department = "CS" | "Math" | "Physics" | "Humanities";

export interface SyllabusUnit {
  id: string;
  title: string;
  topics: string;
  completed: boolean;
  mastery: number;
}

export interface Subject {
  code: string;
  name: string;
  instructor: string;
  instructorAvatar: string;
  department: Department;
  departmentLabel: string;
  credits: number;
  targetGrade: string;
  completedUnits: number;
  totalUnits: number;
  examDate: string;
  daysRemaining: number;
  difficulty: number;
  semester: "fall25" | "spring25" | "fall24";
  colorKey: "blue" | "purple" | "amber" | "emerald" | "indigo";
  units: SyllabusUnit[];
}

export type AssignmentStatus = "pending" | "in-progress" | "completed";
export type AssignmentUrgency = "CRITICAL" | "MEDIUM" | "LOW";

export interface Assignment {
  id: string;
  title: string;
  subjectCode: string;
  urgency: AssignmentUrgency;
  status: AssignmentStatus;
  progress: number;
  weight: number;
  estimatedHours: number;
  dueDate: string;
  dueTime: string;
  dueLabel: string;
  dateDisplay: string;
  notes: string;
  grade?: string;
  feedback?: string;
}

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface StudyBlock {
  id: string;
  dayKey: DayKey;
  startTime: string;
  endTime: string;
  isBreak?: boolean;
  breakType?: "recovery" | "winddown";
  breakTitle?: string;
  breakDuration?: string;
  breakTip?: string;
  subjectCode?: string;
  subjectTitle?: string;
  blockLabel?: string;
  leitnerBox?: string;
  topic?: string;
  metaLeft?: string;
  metaRight?: string;
  colorKey?: "blue" | "purple" | "amber" | "emerald";
  icon?: string;
  completed: boolean;
}

export interface RevisionSlot {
  id: string;
  timeRange: string;
  subjectCode: string;
  title: string;
  subtitle: string;
  status: "completed" | "active" | "upcoming";
  notes?: string;
  deckCards?: number;
}

export interface Flashcard {
  id: string;
  subjectCode: string;
  subjectLabel: string;
  question: string;
  answer: string;
  hint: string;
  box: number;
}

export interface TimetableConfig {
  dailyHours: number;
  strategy: "spaced" | "proximity" | "difficulty";
  breakMode: "pomodoro" | "standard";
  weekdayIntensity: boolean;
  weekendRecovery: boolean;
  compactMode: boolean;
}

export interface ResourceDoc {
  id: string;
  title: string;
  subtitle: string;
  subjectCode: string;
  type: "pdf" | "code" | "notes";
  language?: string;
  updatedAt: string;
  content: string;
  repoPath: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  variant?: "success" | "info" | "warning" | "error";
}
