import React, { useMemo, useState } from "react";
import { useAcademic } from "../context/AcademicContext";
import { DAY_META } from "../data/initialData";
import { StudyBlock } from "../types/academic";
import {
  computeSubjectWeights,
  downloadTextFile,
  generateICS,
} from "../utils/timetableAlgorithm";

const BLOCK_COLORS = {
  blue: {
    bar: "bg-blue-600",
    iconBg: "bg-blue-600/10 text-blue-600",
    badge: "bg-blue-600/10 text-blue-700",
    dot: "bg-blue-600",
  },
  purple: {
    bar: "bg-purple-600",
    iconBg: "bg-purple-600/10 text-purple-600",
    badge: "bg-purple-600/10 text-purple-700",
    dot: "bg-purple-600",
  },
  amber: {
    bar: "bg-amber-500",
    iconBg: "bg-amber-500/10 text-amber-600",
    badge: "bg-amber-500/10 text-amber-700",
    dot: "bg-amber-500",
  },
  emerald: {
    bar: "bg-emerald-600",
    iconBg: "bg-emerald-600/10 text-emerald-600",
    badge: "bg-emerald-600/10 text-emerald-700",
    dot: "bg-emerald-600",
  },
};

export const TimetableView: React.FC = () => {
  const {
    subjects,
    assignments,
    studyBlocks,
    selectedDay,
    setSelectedDay,
    timetableConfig,
    updateTimetableConfig,
    resetTimetableConfig,
    regenerateTimetable,
    toggleStudyBlockComplete,
    flashcards,
    showToast,
    setActivePage,
    setAiPrefillPrompt,
  } = useAcademic();

  const [inspectedBlock, setInspectedBlock] = useState<StudyBlock | null>(null);

  const dayBlocks = useMemo(
    () => studyBlocks.filter((b) => b.dayKey === selectedDay),
    [studyBlocks, selectedDay]
  );

  const activeDayMeta =
    DAY_META.find((d) => d.key === selectedDay) ?? DAY_META[0];

  const weeklyAllocatedHours = useMemo(() => {
    const studyOnly = studyBlocks.filter((b) => !b.isBreak);
    const totalMins = studyOnly.reduce((acc, b) => {
      const [sh, sm] = b.startTime.split(":").map(Number);
      const [eh, em] = b.endTime.split(":").map(Number);
      return acc + Math.max(30, eh * 60 + em - (sh * 60 + sm));
    }, 0);
    return (totalMins / 60).toFixed(1);
  }, [studyBlocks]);

  const capacityPct = Math.min(
    100,
    Math.round((parseFloat(weeklyAllocatedHours) / 35) * 100)
  );

  const dayPlannedHours = useMemo(() => {
    const totalMins = dayBlocks
      .filter((b) => !b.isBreak)
      .reduce((acc, b) => {
        const [sh, sm] = b.startTime.split(":").map(Number);
        const [eh, em] = b.endTime.split(":").map(Number);
        return acc + Math.max(30, eh * 60 + em - (sh * 60 + sm));
      }, 0);
    return (totalMins / 60).toFixed(1);
  }, [dayBlocks]);

  const subjectWeights = useMemo(
    () =>
      computeSubjectWeights(subjects, assignments, timetableConfig.strategy),
    [subjects, assignments, timetableConfig.strategy]
  );

  const topTarget = subjectWeights[0]?.subject ?? subjects[0];

  const handleExportICS = () => {
    const dayDateMap: Record<string, string> = {
      mon: "2025-10-20",
      tue: "2025-10-21",
      wed: "2025-10-22",
      thu: "2025-10-23",
      fri: "2025-10-24",
      sat: "2025-10-25",
      sun: "2025-10-26",
    };
    const events = studyBlocks
      .filter((b) => !b.isBreak)
      .map((b) => ({
        uid: b.id,
        summary: b.subjectTitle ?? "Study Session",
        description: b.topic ?? "",
        dateStr: dayDateMap[b.dayKey] ?? "2025-10-20",
        startTime: b.startTime,
        endTime: b.endTime,
      }));
    const ics = generateICS("SmartStudy AI Weekly Timetable", events);
    downloadTextFile("smartstudy_weekly_timetable.ics", ics);
    showToast(
      "Export Ready",
      "Downloaded smartstudy_weekly_timetable.ics for iCal / Google Calendar.",
      "success"
    );
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Top Command & Analytics Strip */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Header Context Card */}
        <div className="xl:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col gap-2 relative z-10">
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-semibold">
                Optimization Core v3.4
              </span>
              <span className="text-outline">Leitner-Augmented</span>
            </div>
            <h1 className="font-display text-2xl text-on-surface font-bold tracking-tight">
              Adaptive Smart Timetable
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-sm leading-relaxed">
              Autonomous pacing calculated dynamically across {subjects.length}{" "}
              active modules, upcoming exams, and cognitive fatigue thresholds.
            </p>
          </div>
          <div className="pt-4 flex items-center gap-3 relative z-10">
            <button
              type="button"
              onClick={() => regenerateTimetable("Algorithm Executed")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-secondary to-tertiary text-on-primary text-sm font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.99] group whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">
                bolt
              </span>
              <span>Generate Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => regenerateTimetable("Parameters Recalculated")}
              title="Recalculate Constraints"
              className="p-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">sync</span>
            </button>
            <button
              type="button"
              onClick={handleExportICS}
              title="Export iCal / GCal"
              className="p-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">
                calendar_add_on
              </span>
            </button>
          </div>
        </div>

        {/* Analytics Metric 1: Scheduled Hours */}
        <div className="xl:col-span-3 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Weekly Allocation
            </span>
            <span className="p-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed material-symbols-outlined text-base">
              timelapse
            </span>
          </div>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="font-display text-3xl font-bold text-on-surface tracking-tight tabular-nums">
              {weeklyAllocatedHours}
            </span>
            <span className="text-xs text-on-surface-variant">
              hrs / 35 hr cap
            </span>
          </div>
          <div className="flex flex-col gap-1.5 pt-3">
            <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-300"
                style={{ width: `${capacityPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-outline tabular-nums">
              <span>{capacityPct}% of sustainable capacity</span>
              <span className="text-primary font-medium">
                {timetableConfig.dailyHours.toFixed(1)}h/day target
              </span>
            </div>
          </div>
        </div>

        {/* Analytics Metric 2: Priority Focus */}
        <div className="xl:col-span-3 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Top Loading Target
            </span>
            <span className="p-1.5 rounded-lg bg-error-container text-on-error-container material-symbols-outlined text-base">
              priority_high
            </span>
          </div>
          {topTarget && (
            <div className="pt-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-primary-container shrink-0" />
                <span className="font-display text-lg font-bold text-on-surface truncate">
                  {topTarget.code} ({topTarget.name.split(" ")[0]})
                </span>
              </div>
              <div className="flex items-center gap-3 pt-1.5 flex-wrap">
                <span className="text-[11px] px-2 py-0.5 rounded bg-error/10 text-error font-semibold tabular-nums">
                  Exam in {topTarget.daysRemaining} Days
                </span>
                <span className="text-[11px] text-on-surface-variant font-medium tabular-nums">
                  {subjectWeights[0]?.percent ?? 32}% weekly share
                </span>
              </div>
            </div>
          )}
          <div className="pt-3 flex items-center gap-1.5 text-on-surface-variant text-[11px]">
            <span className="material-symbols-outlined text-sm text-secondary">
              insights
            </span>
            <span>Algorithm weighted +35% for upcoming exam milestones</span>
          </div>
        </div>

        {/* Analytics Metric 3: Spaced Repetition Cadence */}
        <div className="xl:col-span-2 bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Repetition Cadence
            </span>
            <span className="p-1.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed material-symbols-outlined text-base">
              psychology
            </span>
          </div>
          <div className="pt-2">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-bold text-tertiary tracking-tight tabular-nums">
                3.2x
              </span>
              <span className="text-[11px] text-outline">/ subj / wk</span>
            </div>
            <p className="text-[11px] text-on-surface-variant pt-1 leading-snug">
              96% retention target on SuperMemo-2 curve
            </p>
          </div>
          <div className="pt-2 flex items-center gap-1 text-emerald-600 text-[11px] font-semibold">
            <span className="material-symbols-outlined text-sm">verified</span>
            <span>Optimal spaced gap</span>
          </div>
        </div>
      </div>

      {/* Main Work Area: Settings Drawer + Interactive Timetable Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Algorithm Controls & Constraint Adjusters */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-5">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">
                  tune
                </span>
                <span className="font-display text-lg font-bold text-on-surface">
                  Generator Engine
                </span>
              </div>
              <button
                type="button"
                onClick={resetTimetableConfig}
                className="text-xs text-outline hover:text-primary font-medium transition-colors"
              >
                Reset
              </button>
            </div>

            {/* Param 1: Daily Target Hours */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="hours-slider"
                  className="text-xs font-semibold text-on-surface"
                >
                  Daily Dedicated Time
                </label>
                <span className="text-xs px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-bold tabular-nums">
                  {timetableConfig.dailyHours.toFixed(1)} hrs/day
                </span>
              </div>
              <input
                id="hours-slider"
                type="range"
                min="2"
                max="8"
                step="0.5"
                value={timetableConfig.dailyHours}
                onChange={(e) =>
                  updateTimetableConfig({
                    dailyHours: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-primary h-1.5 bg-surface-container rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-outline px-0.5 tabular-nums">
                <span>2.0h</span>
                <span>4.5h (Reco)</span>
                <span>8.0h</span>
              </div>
            </div>

            {/* Param 2: Study Strategy Model */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-on-surface">
                Cognitive Strategy
              </span>
              <div className="grid grid-cols-1 gap-2">
                {(
                  [
                    {
                      id: "spaced",
                      title: "Spaced Repetition",
                      badge: "Best",
                      desc: "Distributes reviews based on retention decay curves.",
                      icon: "neurology",
                    },
                    {
                      id: "proximity",
                      title: "Exam Proximity Buffer",
                      desc: "Loads 65% of blocks into nearest 14-day milestones.",
                      icon: "hourglass_top",
                    },
                    {
                      id: "difficulty",
                      title: "Difficulty-Weighted",
                      desc: "Calculated by historical quiz accuracy and credit load.",
                      icon: "weight",
                    },
                  ] as const
                ).map((strat) => {
                  const active = timetableConfig.strategy === strat.id;
                  return (
                    <button
                      key={strat.id}
                      type="button"
                      onClick={() =>
                        updateTimetableConfig({ strategy: strat.id })
                      }
                      className={`flex items-start gap-3 p-3 rounded-lg text-left transition-all ${
                        active
                          ? "bg-surface-container-high/70 ring-1 ring-primary/25"
                          : "bg-surface-container-lowest hover:bg-surface-container"
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-xl mt-0.5 ${
                          active ? "text-primary" : "text-on-surface-variant"
                        }`}
                      >
                        {strat.icon}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                          {strat.title}
                          {"badge" in strat && strat.badge && (
                            <span className="px-1.5 py-0.2 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                              {strat.badge}
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                          {strat.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Param 3: Work-Rest Cadence */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-on-surface">
                Break Architecture
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateTimetableConfig({ breakMode: "pomodoro" })
                  }
                  className={`p-2.5 rounded-lg text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                    timetableConfig.breakMode === "pomodoro"
                      ? "bg-surface-container-high text-on-surface ring-1 ring-primary/25"
                      : "bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant"
                  }`}
                >
                  <span
                    className={`flex items-center gap-1 ${
                      timetableConfig.breakMode === "pomodoro"
                        ? "text-primary"
                        : ""
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">
                      timer
                    </span>
                    Pomodoro 50/10
                  </span>
                  <span className="text-outline text-[10px]">
                    High Intensity
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateTimetableConfig({ breakMode: "standard" })
                  }
                  className={`p-2.5 rounded-lg text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                    timetableConfig.breakMode === "standard"
                      ? "bg-surface-container-high text-on-surface ring-1 ring-primary/25"
                      : "bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant"
                  }`}
                >
                  <span
                    className={`flex items-center gap-1 ${
                      timetableConfig.breakMode === "standard"
                        ? "text-primary"
                        : ""
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">
                      snooze
                    </span>
                    Standard 90/15
                  </span>
                  <span className="text-outline text-[10px]">
                    Deep Work Blocks
                  </span>
                </button>
              </div>
            </div>

            {/* Param 4: Schedule Boundaries */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold text-on-surface">
                Day Distribution Rules
              </span>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-on-surface">
                    Weekday Intensity
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    Mon – Fri (Full Density)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={timetableConfig.weekdayIntensity}
                  onChange={(e) =>
                    updateTimetableConfig({
                      weekdayIntensity: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low cursor-pointer">
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-on-surface">
                    Weekend Recovery Mode
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    Sat – Sun (Max 2h Light Review)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={timetableConfig.weekendRecovery}
                  onChange={(e) =>
                    updateTimetableConfig({
                      weekendRecovery: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-primary cursor-pointer"
                />
              </label>
            </div>

            {/* Mini Subject Weights Legend */}
            <div className="pt-2 flex flex-col gap-2">
              <span className="text-[11px] uppercase tracking-wider text-outline font-semibold">
                Subject Balance Index
              </span>
              <div className="flex flex-col gap-1.5 text-xs">
                {subjectWeights.map((w, idx) => {
                  const dotColors = [
                    "bg-blue-600",
                    "bg-purple-600",
                    "bg-amber-500",
                    "bg-emerald-600",
                  ];
                  return (
                    <div
                      key={w.subject.code}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded shrink-0 ${
                            dotColors[idx % dotColors.length]
                          }`}
                        />
                        <span className="text-on-surface truncate">
                          {w.subject.code} {w.subject.name.split(" ")[0]}
                        </span>
                      </div>
                      <span className="font-medium text-on-surface-variant tabular-nums shrink-0">
                        {w.percent}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick AI Assistant Hint Card */}
          <div className="bg-gradient-to-br from-tertiary-container/20 via-surface-container-lowest to-secondary-container/10 p-4 rounded-xl shadow-sm flex items-start gap-3">
            <span className="material-symbols-outlined text-tertiary text-2xl shrink-0">
              auto_awesome
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-bold text-on-surface">
                Cognitive Load Advisory
              </span>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Physics Lab coincides with Discrete Math homework on Wednesday
                afternoons. Shifted CS301 memory drills to morning freshness
                windows.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Schedule Board */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
          {/* Day Switcher & Mode Controls */}
          <div className="bg-surface-container-lowest p-3 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 overflow-x-auto py-1">
              {DAY_META.map((day) => {
                const active = selectedDay === day.key;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDay(day.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-primary text-on-primary font-semibold shadow-sm"
                        : "hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-medium"
                    }`}
                  >
                    {day.short}{" "}
                    <span className="opacity-80 text-[11px] ml-0.5">
                      {day.date}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-[11px] font-medium text-on-surface-variant">
                <span className="material-symbols-outlined text-sm text-emerald-600">
                  verified
                </span>
                <span>Zero Clashes</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateTimetableConfig({
                    compactMode: !timetableConfig.compactMode,
                  })
                }
                title="Toggle Compact Mode"
                className={`p-1.5 rounded-lg transition-colors ${
                  timetableConfig.compactMode
                    ? "bg-primary-fixed text-on-primary-fixed"
                    : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  view_stream
                </span>
              </button>
            </div>
          </div>

          {/* Schedule Timeline Container */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col gap-4">
            {/* Timeline Header Meta */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <div className="flex items-center gap-3">
                <span className="font-display text-lg sm:text-xl font-bold text-on-surface">
                  {activeDayMeta.full}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold tabular-nums">
                  {dayPlannedHours} hrs planned
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-4 text-outline text-[11px] font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                  CS301
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" />
                  MAT210
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  PHY102
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                  AI401
                </span>
              </div>
            </div>

            {/* Timetable Stream */}
            <div className="flex flex-col gap-3.5 relative">
              {dayBlocks.map((block) => {
                if (block.isBreak) {
                  return (
                    <div key={block.id} className="flex items-start gap-4">
                      <div className="w-14 sm:w-16 pt-2 flex flex-col text-right shrink-0 tabular-nums">
                        <span className="text-[11px] font-semibold text-outline">
                          {block.startTime}
                        </span>
                        <span className="text-[11px] text-outline">
                          {block.endTime}
                        </span>
                      </div>
                      <div className="flex-1 bg-surface-container-low/70 p-3 rounded-xl flex items-center justify-between gap-3 text-on-surface-variant">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                            <span
                              className={`material-symbols-outlined text-lg ${
                                block.breakType === "winddown"
                                  ? "text-primary"
                                  : "text-outline"
                              }`}
                            >
                              {block.breakType === "winddown"
                                ? "insights"
                                : "local_cafe"}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                            <span className="text-xs font-semibold text-on-surface">
                              {block.breakTitle}
                            </span>
                            <span className="text-[11px] text-outline">
                              {block.breakDuration}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant truncate">
                              {block.breakTip}
                            </span>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-outline text-lg hidden sm:block shrink-0">
                          {block.breakType === "winddown"
                            ? "bedtime"
                            : "self_improvement"}
                        </span>
                      </div>
                    </div>
                  );
                }

                const palette =
                  BLOCK_COLORS[block.colorKey ?? "blue"] ?? BLOCK_COLORS.blue;

                return (
                  <div
                    key={block.id}
                    className={`flex items-start gap-4 group transition-opacity ${
                      block.completed ? "opacity-60" : ""
                    }`}
                  >
                    <div className="w-14 sm:w-16 pt-3 flex flex-col text-right shrink-0 tabular-nums">
                      <span className="text-xs font-bold text-on-surface">
                        {block.startTime}
                      </span>
                      <span className="text-[11px] text-outline">
                        {block.endTime}
                      </span>
                    </div>

                    <div
                      className={`flex-1 bg-surface-container-low hover:bg-surface-container ${
                        timetableConfig.compactMode ? "p-3" : "p-4"
                      } rounded-xl shadow-sm transition-all relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4`}
                    >
                      <div
                        className={`absolute left-0 top-0 bottom-0 w-1.5 ${palette.bar}`}
                      />
                      <div className="flex items-start gap-3.5 pl-2 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-lg ${palette.iconBg} flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          <span className="material-symbols-outlined text-2xl">
                            {block.icon ?? "menu_book"}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-sm font-bold text-on-surface ${
                                block.completed ? "line-through" : ""
                              }`}
                            >
                              {block.subjectTitle}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full ${palette.badge} text-[11px] font-bold`}
                            >
                              {block.blockLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant text-[11px] flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs text-primary">
                                inventory_2
                              </span>
                              {block.leitnerBox}
                            </span>
                          </div>

                          {!timetableConfig.compactMode && (
                            <>
                              <span className="text-xs sm:text-sm text-on-surface-variant font-medium mt-1">
                                {block.topic}
                              </span>
                              <div className="flex items-center gap-3 mt-2 text-on-surface-variant text-[11px] flex-wrap">
                                <span className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-sm text-secondary">
                                    assignment
                                  </span>
                                  {block.metaLeft}
                                </span>
                                <span>·</span>
                                <span className="flex items-center gap-1 text-primary">
                                  <span className="material-symbols-outlined text-sm">
                                    schedule
                                  </span>
                                  {block.metaRight}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Action & Status */}
                      <div className="flex items-center gap-3 pl-2 md:pl-0 shrink-0">
                        <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-[11px] cursor-pointer shadow-sm transition-all select-none">
                          <input
                            type="checkbox"
                            checked={block.completed}
                            onChange={() => toggleStudyBlockComplete(block.id)}
                            className="w-4 h-4 rounded accent-primary cursor-pointer"
                          />
                          <span
                            className={
                              block.completed
                                ? "text-emerald-600 font-semibold"
                                : ""
                            }
                          >
                            {block.completed ? "Completed" : "Mark Complete"}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setInspectedBlock(block)}
                          title="AI Summary & Flashcards"
                          className="p-2 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">
                            open_in_new
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Block Summary & Flashcards Drawer */}
      {inspectedBlock && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-on-surface/40 backdrop-blur-sm"
          onClick={() => setInspectedBlock(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                    {inspectedBlock.subjectCode} · {inspectedBlock.startTime}–
                    {inspectedBlock.endTime}
                  </span>
                  <h3 className="font-display text-lg font-bold text-on-surface mt-2">
                    {inspectedBlock.subjectTitle}
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {inspectedBlock.topic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedBlock(null)}
                  className="p-1.5 rounded-lg text-outline hover:bg-surface-container-low"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <p className="text-xs font-bold text-on-surface">
                  Linked Active Recall Cards
                </p>
                {flashcards
                  .filter((c) => c.subjectCode === inspectedBlock.subjectCode)
                  .map((card) => (
                    <div
                      key={card.id}
                      className="p-3 rounded-lg bg-surface-container-lowest shadow-xs text-xs space-y-1"
                    >
                      <p className="font-semibold text-on-surface">
                        {card.question}
                      </p>
                      <p className="text-primary font-medium">{card.answer}</p>
                    </div>
                  ))}
                {flashcards.filter(
                  (c) => c.subjectCode === inspectedBlock.subjectCode
                ).length === 0 && (
                  <p className="text-xs text-on-surface-variant">
                    No cards in this subject yet. Generate custom flashcards in
                    the AI Assistant.
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setAiPrefillPrompt(
                    `Summarize key exam takeaways and generate 3 practice questions for ${inspectedBlock.subjectTitle} (${inspectedBlock.topic}).`
                  );
                  setInspectedBlock(null);
                  setActivePage("ai-study-assistant");
                }}
                className="flex-1 py-2.5 rounded-lg bg-tertiary text-on-tertiary text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">
                  neurology
                </span>
                Open in AI Tutor
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleStudyBlockComplete(inspectedBlock.id);
                  setInspectedBlock(null);
                }}
                className="px-4 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-semibold"
              >
                {inspectedBlock.completed ? "Reopen" : "Complete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
