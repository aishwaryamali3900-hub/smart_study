import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_FLASHCARDS,
  INITIAL_RESOURCE_DOCS,
  INITIAL_REVISION_SLOTS,
  INITIAL_STUDY_BLOCKS,
  INITIAL_SUBJECTS,
  INITIAL_TIMETABLE_CONFIG,
} from "../data/initialData";
import {
  Assignment,
  DayKey,
  Flashcard,
  NavPage,
  ResourceDoc,
  RevisionSlot,
  StudyBlock,
  Subject,
  TimetableConfig,
  ToastMessage,
} from "../types/academic";
import { generateWeeklyTimetable } from "../utils/timetableAlgorithm";

const STORAGE_KEY = "smartstudy_ai_state_v1";

interface PersistedState {
  subjects: Subject[];
  assignments: Assignment[];
  studyBlocks: StudyBlock[];
  revisionSlots: RevisionSlot[];
  flashcards: Flashcard[];
  timetableConfig: TimetableConfig;
  dailyLoggedHours: number;
  streakDays: number;
  aiInsightDismissed: boolean;
  aiSlotAdded: boolean;
}

function buildInitialStudyBlocks(): StudyBlock[] {
  const generated = generateWeeklyTimetable(
    INITIAL_SUBJECTS,
    INITIAL_ASSIGNMENTS,
    INITIAL_TIMETABLE_CONFIG
  );
  // Keep Monday exact to the Stitch design, fill Tue-Sun from algorithm
  const nonMon = generated.filter((b) => b.dayKey !== "mon");
  return [...INITIAL_STUDY_BLOCKS, ...nonMon];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.subjects && parsed.assignments && parsed.studyBlocks) {
        return {
          subjects: parsed.subjects,
          assignments: parsed.assignments,
          studyBlocks: parsed.studyBlocks,
          revisionSlots: parsed.revisionSlots ?? INITIAL_REVISION_SLOTS,
          flashcards: parsed.flashcards ?? INITIAL_FLASHCARDS,
          timetableConfig: parsed.timetableConfig ?? INITIAL_TIMETABLE_CONFIG,
          dailyLoggedHours: parsed.dailyLoggedHours ?? 3.5,
          streakDays: parsed.streakDays ?? 7,
          aiInsightDismissed: parsed.aiInsightDismissed ?? false,
          aiSlotAdded: parsed.aiSlotAdded ?? false,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    subjects: INITIAL_SUBJECTS,
    assignments: INITIAL_ASSIGNMENTS,
    studyBlocks: buildInitialStudyBlocks(),
    revisionSlots: INITIAL_REVISION_SLOTS,
    flashcards: INITIAL_FLASHCARDS,
    timetableConfig: INITIAL_TIMETABLE_CONFIG,
    dailyLoggedHours: 3.5,
    streakDays: 7,
    aiInsightDismissed: false,
    aiSlotAdded: false,
  };
}

interface AcademicContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  selectedDocId: string | null;
  setSelectedDocId: (id: string | null) => void;
  aiPrefillPrompt: string | null;
  setAiPrefillPrompt: (prompt: string | null) => void;

  subjects: Subject[];
  addSubject: (subject: Subject) => void;
  updateSubject: (originalCode: string, updated: Subject) => void;
  deleteSubject: (code: string) => void;
  toggleSyllabusUnit: (subjectCode: string, unitId: string) => void;

  assignments: Assignment[];
  addAssignment: (assignment: Assignment) => void;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  toggleAssignmentComplete: (id: string) => void;
  deleteAssignment: (id: string) => void;
  prioritizeAssignmentsByAI: () => void;

  studyBlocks: StudyBlock[];
  selectedDay: DayKey;
  setSelectedDay: (day: DayKey) => void;
  timetableConfig: TimetableConfig;
  updateTimetableConfig: (patch: Partial<TimetableConfig>) => void;
  resetTimetableConfig: () => void;
  regenerateTimetable: (reason?: string) => void;
  toggleStudyBlockComplete: (blockId: string) => void;
  addRecommendedSlot: () => void;
  dismissAiInsight: () => void;
  aiInsightDismissed: boolean;
  aiSlotAdded: boolean;

  revisionSlots: RevisionSlot[];
  updateRevisionSlotNotes: (slotId: string, notes: string) => void;
  toggleRevisionSlotStatus: (slotId: string) => void;

  flashcards: Flashcard[];
  currentCardIndex: number;
  setCurrentCardIndex: React.Dispatch<React.SetStateAction<number>>;
  rateFlashcard: (rating: "hard" | "good" | "easy") => void;
  addFlashcards: (cards: Flashcard[]) => void;

  resourceDocs: ResourceDoc[];

  // Focus timer & study logging
  timerSeconds: number;
  timerRunning: boolean;
  toggleTimer: () => void;
  startFocusSession: (label?: string) => void;
  dailyLoggedHours: number;
  streakDays: number;
  logManualStudyHours: (hours: number, subjectCode: string, note?: string) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (
    title: string,
    message: string,
    variant?: ToastMessage["variant"]
  ) => void;
  dismissToast: (id: string) => void;
}

const AcademicContext = createContext<AcademicContextValue | null>(null);

export const AcademicProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [initial] = useState<PersistedState>(() => loadState());

  const [activePage, setActivePage] = useState<NavPage>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    INITIAL_RESOURCE_DOCS[0].id
  );
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<string | null>(null);

  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects);
  const [assignments, setAssignments] = useState<Assignment[]>(
    initial.assignments
  );
  const [studyBlocks, setStudyBlocks] = useState<StudyBlock[]>(
    initial.studyBlocks
  );
  const [revisionSlots, setRevisionSlots] = useState<RevisionSlot[]>(
    initial.revisionSlots
  );
  const [flashcards, setFlashcards] = useState<Flashcard[]>(
    initial.flashcards
  );
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [timetableConfig, setTimetableConfig] = useState<TimetableConfig>(
    initial.timetableConfig
  );
  const [selectedDay, setSelectedDay] = useState<DayKey>("mon");
  const [dailyLoggedHours, setDailyLoggedHours] = useState(
    initial.dailyLoggedHours
  );
  const [streakDays] = useState(initial.streakDays);
  const [aiInsightDismissed, setAiInsightDismissed] = useState(
    initial.aiInsightDismissed
  );
  const [aiSlotAdded, setAiSlotAdded] = useState(initial.aiSlotAdded);

  // Focus Timer (starts at 42:15 = 2535s matching Stitch dashboard)
  const [timerSeconds, setTimerSeconds] = useState(42 * 60 + 15);
  const [timerRunning, setTimerRunning] = useState(true);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (
      title: string,
      message: string,
      variant: ToastMessage["variant"] = "success"
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        subjects,
        assignments,
        studyBlocks,
        revisionSlots,
        flashcards,
        timetableConfig,
        dailyLoggedHours,
        streakDays,
        aiInsightDismissed,
        aiSlotAdded,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    subjects,
    assignments,
    studyBlocks,
    revisionSlots,
    flashcards,
    timetableConfig,
    dailyLoggedHours,
    streakDays,
    aiInsightDismissed,
    aiSlotAdded,
  ]);

  // Focus countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setDailyLoggedHours((h) => Number((h + 0.5).toFixed(1)));
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const toggleTimer = useCallback(() => {
    setTimerRunning((prev) => {
      const next = !prev;
      showToast(
        next ? "Focus Timer Resumed" : "Focus Timer Paused",
        next
          ? "Active recall session is counting down."
          : "Timer paused. Resume whenever you are ready.",
        "info"
      );
      return next;
    });
  }, [showToast]);

  const startFocusSession = useCallback(
    (label?: string) => {
      setTimerSeconds(50 * 60);
      setTimerRunning(true);
      setActivePage("dashboard");
      showToast(
        "Focus Block Started",
        label
          ? `50-minute deep work timer started for ${label}.`
          : "50-minute Pomodoro deep work timer started.",
        "success"
      );
    },
    [showToast]
  );

  const logManualStudyHours = useCallback(
    (hours: number, subjectCode: string, note?: string) => {
      setDailyLoggedHours((prev) => Number((prev + hours).toFixed(1)));
      showToast(
        "Study Session Logged",
        `Added ${hours}h for ${subjectCode}${note ? ` — ${note}` : ""}.`,
        "success"
      );
    },
    [showToast]
  );

  // Subject CRUD
  const addSubject = useCallback(
    (subject: Subject) => {
      setSubjects((prev) => [subject, ...prev]);
      showToast(
        "Subject Enrolled",
        `${subject.code}: "${subject.name}" added to your Fall 2025 curriculum.`,
        "success"
      );
    },
    [showToast]
  );

  const updateSubject = useCallback(
    (originalCode: string, updated: Subject) => {
      setSubjects((prev) =>
        prev.map((s) => (s.code === originalCode ? updated : s))
      );
      showToast(
        "Course Updated",
        `Saved updated syllabus & parameters for ${updated.code}.`,
        "success"
      );
    },
    [showToast]
  );

  const deleteSubject = useCallback(
    (code: string) => {
      setSubjects((prev) => prev.filter((s) => s.code !== code));
      showToast(
        "Subject Dropped",
        `Removed ${code} from active courses.`,
        "info"
      );
    },
    [showToast]
  );

  const toggleSyllabusUnit = useCallback(
    (subjectCode: string, unitId: string) => {
      setSubjects((prev) =>
        prev.map((subj) => {
          if (subj.code !== subjectCode) return subj;
          const updatedUnits = subj.units.map((u) =>
            u.id === unitId
              ? {
                  ...u,
                  completed: !u.completed,
                  mastery: !u.completed ? Math.max(u.mastery, 85) : 45,
                }
              : u
          );
          const completedCount = updatedUnits.filter((u) => u.completed).length;
          return {
            ...subj,
            units: updatedUnits,
            completedUnits: completedCount,
          };
        })
      );
    },
    []
  );

  // Assignment CRUD
  const addAssignment = useCallback(
    (assignment: Assignment) => {
      setAssignments((prev) => [assignment, ...prev]);
      showToast(
        "Assignment Created",
        `Added "${assignment.title}" (${assignment.subjectCode}).`,
        "success"
      );
    },
    [showToast]
  );

  const updateAssignment = useCallback(
    (id: string, patch: Partial<Assignment>) => {
      setAssignments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
      );
      showToast(
        "Assignment Updated",
        "Saved your assignment changes.",
        "success"
      );
    },
    [showToast]
  );

  const toggleAssignmentComplete = useCallback(
    (id: string) => {
      setAssignments((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a;
          const completing = a.status !== "completed";
          return {
            ...a,
            status: completing ? "completed" : "pending",
            progress: completing ? 100 : 25,
            grade: completing ? a.grade ?? "Submitted" : undefined,
            feedback: completing
              ? a.feedback ?? "Marked complete just now"
              : undefined,
          };
        })
      );
    },
    []
  );

  const deleteAssignment = useCallback(
    (id: string) => {
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      showToast("Assignment Deleted", "Removed task from matrix.", "info");
    },
    [showToast]
  );

  const prioritizeAssignmentsByAI = useCallback(() => {
    const urgencyRank = { CRITICAL: 0, MEDIUM: 1, LOW: 2 };
    setAssignments((prev) =>
      [...prev].sort((a, b) => {
        if (a.status === "completed" && b.status !== "completed") return 1;
        if (a.status !== "completed" && b.status === "completed") return -1;
        const uDiff = urgencyRank[a.urgency] - urgencyRank[b.urgency];
        if (uDiff !== 0) return uDiff;
        return b.weight - a.weight;
      })
    );
    showToast(
      "AI Study Allocator",
      "Re-ordered deliverables by deadline urgency and final grade leverage.",
      "success"
    );
  }, [showToast]);

  // Timetable controls
  const updateTimetableConfig = useCallback(
    (patch: Partial<TimetableConfig>) => {
      setTimetableConfig((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const regenerateTimetable = useCallback(
    (reason?: string) => {
      const nextBlocks = generateWeeklyTimetable(
        subjects,
        assignments,
        timetableConfig
      );
      setStudyBlocks(nextBlocks);
      const strategyNames = {
        spaced: "Spaced Repetition",
        proximity: "Exam Proximity Buffer",
        difficulty: "Difficulty-Weighted",
      };
      showToast(
        reason ?? "Schedule Generated",
        `Timetable balanced across ${subjects.length} subjects using ${
          strategyNames[timetableConfig.strategy]
        }.`,
        "success"
      );
    },
    [subjects, assignments, timetableConfig, showToast]
  );

  const resetTimetableConfig = useCallback(() => {
    setTimetableConfig(INITIAL_TIMETABLE_CONFIG);
    const nextBlocks = generateWeeklyTimetable(
      subjects,
      assignments,
      INITIAL_TIMETABLE_CONFIG
    );
    setStudyBlocks(nextBlocks);
    showToast(
      "Default Settings",
      "Reverted engine settings to high-yield defaults (4.5 hrs/day).",
      "info"
    );
  }, [subjects, assignments, showToast]);

  const toggleStudyBlockComplete = useCallback(
    (blockId: string) => {
      setStudyBlocks((prev) =>
        prev.map((b) => {
          if (b.id !== blockId) return b;
          const nextDone = !b.completed;
          if (nextDone) {
            showToast(
              "Session Logged",
              "Repetition interval updated. Memory strength increased.",
              "success"
            );
          }
          return { ...b, completed: nextDone };
        })
      );
    },
    [showToast]
  );

  const addRecommendedSlot = useCallback(() => {
    if (aiSlotAdded) return;
    setAiSlotAdded(true);
    setRevisionSlots((prev) => [
      ...prev,
      {
        id: `rev-ai-${Date.now()}`,
        timeRange: "07:30 - 08:15 PM",
        subjectCode: "MAT210",
        title: "Discrete Math: Graph Coloring & Probability Drill",
        subtitle: "AI Priority Slot • 45 Min Targeted Recovery",
        status: "upcoming",
        notes: "Focus on Brooks' Theorem & Chromatic Polynomial edge cases.",
      },
    ]);
    setStudyBlocks((prev) => [
      ...prev,
      {
        id: `mon-ai-mat210-${Date.now()}`,
        dayKey: "mon",
        startTime: "19:30",
        endTime: "20:15",
        subjectCode: "MAT210",
        subjectTitle: "MAT210: Discrete Mathematics",
        blockLabel: "45 Min AI Boost",
        leitnerBox: "Leitner Box 1",
        topic: "Topic: Graph Coloring & Probability (Mastery Recovery)",
        metaLeft: "Mastery: 64% → Target 85%",
        metaRight: "Exam in 6 Days",
        colorKey: "purple",
        icon: "psychology",
        completed: false,
      },
    ]);
    showToast(
      "Added to 07:30 PM",
      "Scheduled 45-min MAT210 Graph Coloring drill tonight.",
      "success"
    );
  }, [aiSlotAdded, showToast]);

  const dismissAiInsight = useCallback(() => {
    setAiInsightDismissed(true);
  }, []);

  const updateRevisionSlotNotes = useCallback(
    (slotId: string, notes: string) => {
      setRevisionSlots((prev) =>
        prev.map((s) => (s.id === slotId ? { ...s, notes } : s))
      );
      showToast("Notes Saved", "Updated active session study notes.", "success");
    },
    [showToast]
  );

  const toggleRevisionSlotStatus = useCallback((slotId: string) => {
    setRevisionSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? { ...s, status: s.status === "completed" ? "active" : "completed" }
          : s
      )
    );
  }, []);

  const rateFlashcard = useCallback(
    (rating: "hard" | "good" | "easy") => {
      setFlashcards((prev) =>
        prev.map((c, idx) => {
          if (idx !== currentCardIndex) return c;
          const nextBox =
            rating === "hard"
              ? 1
              : rating === "good"
              ? Math.min(4, c.box + 1)
              : Math.min(5, c.box + 2);
          return { ...c, box: nextBox };
        })
      );
      const intervalLabel =
        rating === "hard" ? "1 day" : rating === "good" ? "3 days" : "7 days";
      showToast(
        "Recall Recorded",
        `Next spaced review scheduled in ${intervalLabel}.`,
        "info"
      );
      setCurrentCardIndex((prev) => (prev + 1) % Math.max(1, flashcards.length));
    },
    [currentCardIndex, flashcards.length, showToast]
  );

  const addFlashcards = useCallback(
    (cards: Flashcard[]) => {
      setFlashcards((prev) => [...cards, ...prev]);
      setCurrentCardIndex(0);
      showToast(
        "Deck Updated",
        `Added ${cards.length} AI-generated cards to Active Recall Deck.`,
        "success"
      );
    },
    [showToast]
  );

  return (
    <AcademicContext.Provider
      value={{
        activePage,
        setActivePage,
        mobileNavOpen,
        setMobileNavOpen,
        selectedDocId,
        setSelectedDocId,
        aiPrefillPrompt,
        setAiPrefillPrompt,
        subjects,
        addSubject,
        updateSubject,
        deleteSubject,
        toggleSyllabusUnit,
        assignments,
        addAssignment,
        updateAssignment,
        toggleAssignmentComplete,
        deleteAssignment,
        prioritizeAssignmentsByAI,
        studyBlocks,
        selectedDay,
        setSelectedDay,
        timetableConfig,
        updateTimetableConfig,
        resetTimetableConfig,
        regenerateTimetable,
        toggleStudyBlockComplete,
        addRecommendedSlot,
        dismissAiInsight,
        aiInsightDismissed,
        aiSlotAdded,
        revisionSlots,
        updateRevisionSlotNotes,
        toggleRevisionSlotStatus,
        flashcards,
        currentCardIndex,
        setCurrentCardIndex,
        rateFlashcard,
        addFlashcards,
        resourceDocs: INITIAL_RESOURCE_DOCS,
        timerSeconds,
        timerRunning,
        toggleTimer,
        startFocusSession,
        dailyLoggedHours,
        streakDays,
        logManualStudyHours,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AcademicContext.Provider>
  );
};

export function useAcademic() {
  const ctx = useContext(AcademicContext);
  if (!ctx) {
    throw new Error("useAcademic must be used within AcademicProvider");
  }
  return ctx;
}
