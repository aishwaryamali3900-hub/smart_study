import React, { useState } from "react";
import { useAcademic } from "../context/AcademicContext";

export const DashboardView: React.FC = () => {
  const {
    subjects,
    assignments,
    revisionSlots,
    flashcards,
    currentCardIndex,
    setCurrentCardIndex,
    rateFlashcard,
    resourceDocs,
    setSelectedDocId,
    setActivePage,
    toggleAssignmentComplete,
    timerSeconds,
    timerRunning,
    toggleTimer,
    startFocusSession,
    dailyLoggedHours,
    streakDays,
    logManualStudyHours,
    aiInsightDismissed,
    aiSlotAdded,
    addRecommendedSlot,
    dismissAiInsight,
    updateRevisionSlotNotes,
    toggleRevisionSlotStatus,
    regenerateTimetable,
    setAiPrefillPrompt,
  } = useAcademic();

  const [cardFlipped, setCardFlipped] = useState(false);
  const [notesModalSlotId, setNotesModalSlotId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [manualLogOpen, setManualLogOpen] = useState(false);
  const [manualHours, setManualHours] = useState("1.0");
  const [manualSubject, setManualSubject] = useState(
    subjects[0]?.code ?? "CS301"
  );
  const [manualNote, setManualNote] = useState("");

  const totalCredits = subjects.reduce((s, subj) => s + subj.credits, 0);
  const pendingAssignments = assignments.filter(
    (a) => a.status !== "completed"
  );
  const criticalCount = pendingAssignments.filter(
    (a) => a.urgency === "CRITICAL"
  ).length;
  const completedCount = assignments.filter(
    (a) => a.status === "completed"
  ).length;
  const completionPct =
    assignments.length > 0
      ? Math.round((completedCount / assignments.length) * 100)
      : 0;
  const dailyGoalPct = Math.min(
    100,
    Math.round((dailyLoggedHours / 5.0) * 100)
  );

  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  const timerFormatted = `${String(mins).padStart(2, "0")}:${String(
    secs
  ).padStart(2, "0")}`;

  const activeFlashcard = flashcards[currentCardIndex] ?? flashcards[0];

  const handleOpenNotes = (slotId: string, existingNotes: string) => {
    setNotesModalSlotId(slotId);
    setNotesDraft(existingNotes);
  };

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (notesModalSlotId) {
      updateRevisionSlotNotes(notesModalSlotId, notesDraft);
    }
    setNotesModalSlotId(null);
  };

  const handleLogManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseFloat(manualHours);
    if (!Number.isNaN(h) && h > 0) {
      logManualStudyHours(h, manualSubject, manualNote.trim());
    }
    setManualLogOpen(false);
    setManualNote("");
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Welcome Banner & Dynamic Midterms Counter */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-secondary to-tertiary text-on-primary p-6 sm:p-8 shadow-xl mb-8">
        <div className="absolute -right-12 -bottom-16 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -top-20 w-64 h-64 rounded-full bg-tertiary-container/30 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-on-primary-container font-medium">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-on-primary font-semibold tracking-wide">
                SEMESTER ACTIVE · WEEK 7
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-on-primary font-semibold tabular-nums">
                <span className="material-symbols-outlined text-sm">stars</span>
                Target GPA: 3.92 (Current: 3.88)
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl tracking-tight font-bold text-on-primary">
              Welcome back, Alex!
            </h1>
            <p className="text-sm sm:text-[15px] text-on-primary-container max-w-2xl leading-relaxed">
              Your cognitive load is optimal today. You have completed{" "}
              <strong className="text-white">
                {revisionSlots.filter((r) => r.status === "completed").length}{" "}
                focus block
              </strong>
              , with{" "}
              <strong className="text-white">
                {revisionSlots.filter((r) => r.status !== "completed").length}{" "}
                spaced-repetition slots
              </strong>{" "}
              remaining before your 6-day MAT210 prep target.
            </p>
          </div>

          {/* Midterm Countdown Metric */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-xl shrink-0">
            <div className="flex items-center gap-3.5 pr-2">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-on-primary">
                <span className="material-symbols-outlined text-2xl">
                  alarm_on
                </span>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-on-primary-container font-semibold">
                  Midterms Gate
                </div>
                <div className="font-display text-xl font-bold text-white flex items-baseline gap-1.5 tabular-nums">
                  <span>12</span>
                  <span className="text-xs font-normal text-on-primary-container">
                    Days Rem.
                  </span>
                </div>
              </div>
            </div>
            <div className="h-10 w-[1px] bg-white/20 hidden sm:block" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startFocusSession("MAT210 Discrete Math")}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-surface-container-lowest text-primary text-sm font-semibold hover:bg-surface-container-high transition-all shadow-md flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-lg">
                  play_circle
                </span>
                Start Focus
              </button>
            </div>
          </div>
        </div>

        {/* Quick Action Launchpad */}
        <div className="relative z-10 mt-6 pt-5 bg-white/10 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] font-semibold tracking-wider uppercase text-on-primary-container">
            Academic Quickflow:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActivePage("subjects")}
              className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">
                add_circle
              </span>
              Add Subject
            </button>
            <button
              type="button"
              onClick={() => setActivePage("assignments-and-deadlines")}
              className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">
                post_add
              </span>
              Add Assignment
            </button>
            <button
              type="button"
              onClick={() => {
                regenerateTimetable("Schedule Regenerated");
                setActivePage("smart-timetable");
              }}
              className="px-3.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">bolt</span>
              Generate Timetable
            </button>
            <button
              type="button"
              onClick={() => {
                setAiPrefillPrompt(
                  "Help me build a 45-minute study plan for MAT210 Graph Coloring & CS301 B-Tree Indexing."
                );
                setActivePage("ai-study-assistant");
              }}
              className="px-3.5 py-1.5 rounded-lg bg-tertiary-container hover:bg-tertiary-container/80 text-on-tertiary-container text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">
                smart_toy
              </span>
              Ask AI Tutor
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1: Subjects */}
        <div
          onClick={() => setActivePage("subjects")}
          className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Active Subjects
            </span>
            <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
              <span className="material-symbols-outlined text-xl">
                menu_book
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-on-surface tabular-nums">
                {subjects.length}
              </span>
              <span className="text-xs text-on-surface-variant">Courses</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-on-surface-variant">
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container-highest text-secondary font-semibold">
                +2 Lab Sections
              </span>
              <span className="tabular-nums">{totalCredits}.0 Credits</span>
            </div>
          </div>
        </div>

        {/* Card 2: Assignments */}
        <div
          onClick={() => setActivePage("assignments-and-deadlines")}
          className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Pending Tasks
            </span>
            <div className="w-10 h-10 rounded-xl bg-error-container flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-xl">
                notification_important
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-on-surface tabular-nums">
                {pendingAssignments.length}
              </span>
              <span className="text-xs text-on-surface-variant">
                Due this cycle
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-on-surface-variant">
              <span className="px-2.5 py-0.5 rounded-full bg-error text-on-error font-semibold tabular-nums">
                {criticalCount} Critical
              </span>
              <span>Next in 18 hrs</span>
            </div>
          </div>
        </div>

        {/* Card 3: Completion Rate */}
        <div
          onClick={() => setActivePage("progress-tracker")}
          className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Task Completion
            </span>
            <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-xl">
                task_alt
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-on-surface tabular-nums">
                  {completionPct}%
                </span>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {completedCount} / {assignments.length}
                </span>
              </div>
              <span className="inline-flex items-center text-emerald-600 text-xs font-semibold tabular-nums">
                <span className="material-symbols-outlined text-sm">
                  trending_up
                </span>{" "}
                +14%
              </span>
            </div>
            <div className="w-full bg-surface-container-highest rounded-full h-2 mt-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 4: Daily Goal & Streak */}
        <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-on-surface-variant">
              Daily Goal
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
              <span className="material-symbols-outlined material-symbols-filled text-xl">
                local_fire_department
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-display text-3xl font-bold text-on-surface">
                  {dailyLoggedHours.toFixed(1)}
                </span>
                <span className="text-xs text-on-surface-variant">/ 5.0h</span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold tabular-nums">
                <span>{streakDays} Day Streak</span>
              </div>
            </div>
            {/* Progress Ring Graphic (SVG) */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-surface-container-highest"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-primary stroke-current transition-all duration-500"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  strokeDasharray={`${dailyGoalPct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-primary tabular-nums">
                {dailyGoalPct}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time AI Insight Banner */}
      {!aiInsightDismissed && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-tertiary-fixed via-surface-container-lowest to-surface-container-low shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 shadow-md">
              <span className="material-symbols-outlined text-xl">
                psychology
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-bold uppercase tracking-wider text-tertiary">
                  Smart Recommendation
                </span>
                <span className="text-outline">·</span>
                <span className="text-on-surface-variant font-medium">
                  Spaced Retention Engine
                </span>
              </div>
              <p className="text-sm text-on-surface mt-1 font-medium">
                Exam in{" "}
                <span className="text-primary font-semibold">
                  MAT210 Discrete Math
                </span>{" "}
                is in 6 days. Your mastery in{" "}
                <em>Graph Coloring &amp; Probability</em> dropped to 64%.
                Allocate 45 mins extra tonight.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={aiSlotAdded}
              onClick={addRecommendedSlot}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 shadow-sm whitespace-nowrap ${
                aiSlotAdded
                  ? "bg-emerald-600 text-white cursor-default"
                  : "bg-tertiary text-on-tertiary hover:bg-tertiary/90"
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {aiSlotAdded ? "done" : "schedule_send"}
              </span>
              {aiSlotAdded ? "Added to 07:30 PM" : "Add to Timetable"}
            </button>
            <button
              type="button"
              onClick={dismissAiInsight}
              className="px-3 py-2 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-on-surface-variant text-xs font-medium transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Primary Dynamic Workspace: Schedule & Urgent Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Cols: Today's Spaced Revision Schedule + Resources */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-on-surface">
                  Spaced Revision Flow
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Curated sessions based on the Ebbinghaus forgetting curve
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-semibold whitespace-nowrap shrink-0">
                Today, Oct 24
              </span>
            </div>

            {/* Schedule Items */}
            <div className="space-y-4">
              {revisionSlots.map((slot) => {
                const isCompleted = slot.status === "completed";
                const isActive = slot.status === "active";

                if (isCompleted) {
                  return (
                    <div
                      key={slot.id}
                      className="p-4 rounded-xl bg-surface-container-low transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => toggleRevisionSlotStatus(slot.id)}
                          title="Toggle session status"
                          className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5"
                        >
                          <span className="material-symbols-outlined material-symbols-filled text-lg">
                            check
                          </span>
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-on-surface-variant tabular-nums">
                              {slot.timeRange}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold">
                              {slot.subjectCode}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold mt-1 line-through text-on-surface-variant/70">
                            {slot.title}
                          </h3>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            {slot.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          Completed
                        </span>
                      </div>
                    </div>
                  );
                }

                if (isActive) {
                  return (
                    <div
                      key={slot.id}
                      className="p-4 rounded-xl bg-surface-container-lowest shadow-md border border-primary/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={toggleTimer}
                          className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-0.5"
                        >
                          <span className="material-symbols-outlined text-lg">
                            {timerRunning ? "play_arrow" : "pause"}
                          </span>
                        </button>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold text-primary tabular-nums">
                              {slot.timeRange}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold">
                              {slot.subjectCode}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-on-surface mt-1">
                            {slot.title}
                          </h3>
                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <div className="flex items-center gap-1 text-on-surface-variant text-xs">
                              <span className="material-symbols-outlined text-sm text-secondary">
                                timer
                              </span>
                              <span className="font-semibold text-secondary font-mono tabular-nums">
                                {timerFormatted} remaining
                              </span>
                            </div>
                            <span className="text-on-surface-variant">·</span>
                            <span className="text-xs text-on-surface-variant">
                              {slot.subtitle}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={toggleTimer}
                          className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-xs font-semibold hover:bg-primary transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <span className="material-symbols-outlined text-base">
                            {timerRunning ? "pause" : "play_arrow"}
                          </span>
                          {timerRunning ? "Pause" : "Resume"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenNotes(slot.id, slot.notes ?? "")
                          }
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-medium transition-colors"
                        >
                          Notes
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={slot.id}
                    className="p-4 rounded-xl bg-surface-container-low transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-lg">
                          hourglass_empty
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-medium text-on-surface-variant tabular-nums">
                            {slot.timeRange}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold">
                            {slot.subjectCode}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-on-surface mt-1">
                          {slot.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {slot.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const matchIdx = flashcards.findIndex(
                            (f) => f.subjectCode === slot.subjectCode
                          );
                          if (matchIdx >= 0) {
                            setCurrentCardIndex(matchIdx);
                            setCardFlipped(false);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-highest text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-medium transition-colors whitespace-nowrap"
                      >
                        Prepare Deck
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Session Logger Footer Bar */}
            <div className="mt-6 pt-4 bg-surface-container-low -mx-6 -mb-6 px-6 py-4 rounded-b-2xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-on-surface-variant text-xs">
                <span className="material-symbols-outlined text-base text-primary">
                  auto_graph
                </span>
                Optimal retention peak expected at 07:30 PM
              </div>
              <button
                type="button"
                onClick={() => setManualLogOpen(true)}
                className="text-primary hover:text-secondary text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                Log Manual Study
                <span className="material-symbols-outlined text-base">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {/* Curated Research Materials */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-on-surface">
                Curated Research Materials
              </h3>
              <span className="text-xs text-on-surface-variant font-medium">
                Updated 2h ago
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {resourceDocs.slice(0, 2).map((doc, idx) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setSelectedDocId(doc.id);
                    setActivePage("code-and-github-docs");
                  }}
                  className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all flex items-center gap-3 group text-left"
                >
                  <div
                    className={`w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center transition-colors shrink-0 ${
                      idx === 0
                        ? "text-primary group-hover:bg-primary group-hover:text-on-primary"
                        : "text-tertiary group-hover:bg-tertiary group-hover:text-on-tertiary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">
                      {doc.type === "code" ? "terminal" : "description"}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-on-surface truncate">
                      {doc.title}
                    </h4>
                    <p className="text-xs text-on-surface-variant truncate">
                      {doc.subtitle}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-outline text-lg group-hover:text-primary transition-colors shrink-0">
                    open_in_new
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Urgent Assignments & AI Deck Companion */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Urgent Deadlines Tracker */}
          <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-xl font-bold text-on-surface">
                  Urgent Deliverables
                </h2>
                <span className="w-6 h-6 rounded-full bg-error text-on-error flex items-center justify-center text-xs font-bold tabular-nums">
                  {pendingAssignments.slice(0, 3).length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePage("assignments-and-deadlines")}
                className="text-xs text-primary font-semibold hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-3.5">
              {assignments.slice(0, 3).map((task) => {
                const isDone = task.status === "completed";
                const isCrit = task.urgency === "CRITICAL";
                const isMed = task.urgency === "MEDIUM";

                return (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl bg-surface-container-low transition-all ${
                      isDone ? "opacity-65" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          id={`dash-task-${task.id}`}
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggleAssignmentComplete(task.id)}
                          className="mt-1 w-4 h-4 rounded accent-primary cursor-pointer shrink-0"
                        />
                        <div className="min-w-0">
                          <label
                            htmlFor={`dash-task-${task.id}`}
                            className={`text-sm font-bold text-on-surface cursor-pointer block ${
                              isDone ? "line-through text-on-surface-variant" : ""
                            }`}
                          >
                            {task.subjectCode}: {task.title}
                          </label>
                          <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-1">
                            {task.notes}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                          isCrit
                            ? "bg-error-container text-error"
                            : isMed
                            ? "bg-surface-container-highest text-secondary"
                            : "bg-surface-container-highest text-on-surface-variant font-medium"
                        }`}
                      >
                        {isCrit
                          ? "18h left"
                          : isMed
                          ? "Tomorrow"
                          : "In 4 days"}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-on-surface-variant text-[11px]">
                      <span className="font-medium tabular-nums">
                        {task.progress === 10
                          ? "Not Started"
                          : `Progress: ${task.progress}%`}
                      </span>
                      <span
                        className={`font-semibold ${
                          isCrit
                            ? "text-error"
                            : isMed
                            ? "text-secondary"
                            : "text-on-surface-variant"
                        }`}
                      >
                        {isCrit
                          ? "Critical Urgency"
                          : isMed
                          ? "Medium Priority"
                          : "Normal"}
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-highest rounded-full h-1.5 mt-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isCrit
                            ? "bg-error"
                            : isMed
                            ? "bg-secondary"
                            : "bg-outline"
                        }`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Active Recall Flashcard Preview */}
          {activeFlashcard && (
            <div className="p-6 rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-xl">
                    psychology_alt
                  </span>
                  <h3 className="font-display text-lg font-bold text-on-surface">
                    Active Recall Flashcard
                  </h3>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-semibold tabular-nums">
                  Card {currentCardIndex + 1} / {flashcards.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((f) => !f)}
                className="p-6 rounded-xl bg-surface-container-low text-center min-h-[150px] flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-surface-container w-full"
              >
                <span className="text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold mb-2">
                  {activeFlashcard.subjectLabel}
                </span>
                <p className="font-display text-base sm:text-lg font-semibold text-on-surface leading-snug">
                  {cardFlipped
                    ? activeFlashcard.answer
                    : activeFlashcard.question}
                </p>
                <span
                  className={`text-xs mt-3 flex items-center gap-1 ${
                    cardFlipped
                      ? "text-emerald-600 font-semibold"
                      : "text-primary font-medium"
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {cardFlipped ? "check_circle" : "touch_app"}
                  </span>
                  {cardFlipped ? activeFlashcard.hint : "Click to flip answer"}
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    rateFlashcard("hard");
                  }}
                  className="py-2 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-error text-xs font-semibold transition-colors"
                >
                  Hard (1d)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    rateFlashcard("good");
                  }}
                  className="py-2 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-secondary text-xs font-semibold transition-colors"
                >
                  Good (3d)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    rateFlashcard("easy");
                  }}
                  className="py-2 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-emerald-600 text-xs font-semibold transition-colors"
                >
                  Easy (7d)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Session Notes Modal */}
      {notesModalSlotId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
          onClick={() => setNotesModalSlotId(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-on-surface">
                Active Session Notes
              </h3>
              <button
                type="button"
                onClick={() => setNotesModalSlotId(null)}
                className="p-1 rounded-lg hover:bg-surface-container-low text-outline"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveNotes} className="space-y-4">
              <textarea
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Write key formulas, theorem edge-cases, or active recall cues..."
                className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNotesModalSlotId(null)}
                  className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold"
                >
                  Save Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Study Logger Modal */}
      {manualLogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
          onClick={() => setManualLogOpen(false)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-on-surface">
                Log Manual Study Session
              </h3>
              <button
                type="button"
                onClick={() => setManualLogOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-container-low text-outline"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleLogManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Subject
                  </label>
                  <select
                    value={manualSubject}
                    onChange={(e) => setManualSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {subjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Duration (Hours)
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    max="8"
                    step="0.5"
                    value={manualHours}
                    onChange={(e) => setManualHours(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Topic Covered
                </label>
                <input
                  type="text"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="e.g. Solved 12 Graph Coloring exercises"
                  className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setManualLogOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold"
                >
                  Log Study Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
