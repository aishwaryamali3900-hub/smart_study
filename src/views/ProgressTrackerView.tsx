import React from "react";
import { useAcademic } from "../context/AcademicContext";

const WEEKLY_STUDY_HOURS = [
  { day: "Mon", hours: 4.5, target: 4.5 },
  { day: "Tue", hours: 4.0, target: 4.5 },
  { day: "Wed", hours: 5.2, target: 4.5 },
  { day: "Thu", hours: 3.8, target: 4.5 },
  { day: "Fri", hours: 4.6, target: 4.5 },
  { day: "Sat", hours: 2.0, target: 2.0 },
  { day: "Sun", hours: 1.9, target: 2.0 },
];

export const ProgressTrackerView: React.FC = () => {
  const {
    subjects,
    assignments,
    flashcards,
    dailyLoggedHours,
    streakDays,
    setActivePage,
  } = useAcademic();

  const overallMastery =
    subjects.length > 0
      ? Math.round(
          subjects.reduce(
            (sum, s) =>
              sum + (s.completedUnits / Math.max(1, s.totalUnits)) * 100,
            0
          ) / subjects.length
        )
      : 0;

  const completedTasks = assignments.filter(
    (a) => a.status === "completed"
  ).length;

  const leitnerBoxes = [1, 2, 3, 4, 5].map((boxNum) => ({
    box: boxNum,
    count: flashcards.filter((c) => c.box === boxNum).length,
  }));

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-bold">
            Telemetry &amp; Retention Analytics
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1.5">
            Academic Progress Tracker
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Syllabus velocity, Leitner spaced-repetition stability, and weekly
            focus distribution.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage("smart-timetable")}
          className="px-4 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          Adjust Study Pacing
        </button>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-on-surface-variant">
            Curriculum Mastery
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-primary tabular-nums">
              {overallMastery}%
            </span>
            <span className="text-xs text-emerald-600 font-semibold">
              +6.2% this week
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container-high mt-3 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${overallMastery}%` }}
            />
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-on-surface-variant">
            Projected Term GPA
          </span>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-3xl font-bold text-on-surface">
              3.88
            </span>
            <span className="text-xs text-on-surface-variant">
              / 3.92 target
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-3">
            96.5 avg across graded returns
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-on-surface-variant">
            Deliverables Cleared
          </span>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-3xl font-bold text-secondary">
              {completedTasks}
            </span>
            <span className="text-xs text-on-surface-variant">
              of {assignments.length} tasks
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-3">
            Zero late submissions this semester
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-on-surface-variant">
            Focus Consistency
          </span>
          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="font-display text-3xl font-bold text-tertiary">
              {streakDays} Days
            </span>
            <span className="text-xs text-on-surface-variant">
              {dailyLoggedHours.toFixed(1)}h today
            </span>
          </div>
          <p className="text-xs text-on-surface-variant mt-3">
            26.0h logged across current 7-day cycle
          </p>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Mastery Breakdown */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Subject Readiness &amp; Exam Horizon
              </h2>
              <p className="text-xs text-on-surface-variant">
                Calculated from completed syllabus units and active-recall
                scores
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {subjects.map((subj) => {
              const pct = Math.round(
                (subj.completedUnits / Math.max(1, subj.totalUnits)) * 100
              );
              return (
                <div
                  key={subj.code}
                  className="p-4 rounded-xl bg-surface-container-low space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed shrink-0">
                        {subj.code}
                      </span>
                      <span className="text-sm font-bold text-on-surface truncate">
                        {subj.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs tabular-nums">
                      <span className="text-on-surface-variant">
                        Exam in {subj.daysRemaining}d
                      </span>
                      <span className="font-bold text-primary">{pct}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 75
                          ? "bg-emerald-500"
                          : pct >= 55
                          ? "bg-primary"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Weekly Study Bar Chart + Leitner Distribution */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-on-surface">
              Weekly Focus Volume
            </h2>
            <p className="text-xs text-on-surface-variant mb-6">
              Logged deep-work hours vs daily sustainable target
            </p>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
              {WEEKLY_STUDY_HOURS.map((d) => {
                const heightPct = Math.min(100, Math.round((d.hours / 6) * 100));
                return (
                  <div
                    key={d.day}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="text-[11px] font-semibold text-on-surface tabular-nums">
                      {d.hours}h
                    </span>
                    <div className="w-full bg-surface-container-low rounded-lg h-28 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-gradient-to-t from-primary to-secondary rounded-lg transition-all duration-500"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-on-surface-variant">
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-on-surface">
              Leitner Spaced-Repetition Boxes
            </h2>
            <p className="text-xs text-on-surface-variant mb-4">
              Distribution of your {flashcards.length} active-recall cards by
              retention interval
            </p>
            <div className="space-y-2.5">
              {leitnerBoxes.map((b) => {
                const share =
                  flashcards.length > 0
                    ? Math.round((b.count / flashcards.length) * 100)
                    : 0;
                return (
                  <div
                    key={b.box}
                    className="flex items-center gap-3 text-xs tabular-nums"
                  >
                    <span className="w-16 font-semibold text-on-surface">
                      Box {b.box}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className="h-full bg-tertiary rounded-full"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-on-surface-variant font-medium">
                      {b.count} cards
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
