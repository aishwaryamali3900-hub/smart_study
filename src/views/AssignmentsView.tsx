import React, { useMemo, useState } from "react";
import { useAcademic } from "../context/AcademicContext";
import {
  Assignment,
  AssignmentStatus,
  AssignmentUrgency,
} from "../types/academic";

export const AssignmentsView: React.FC = () => {
  const {
    subjects,
    assignments,
    addAssignment,
    updateAssignment,
    toggleAssignmentComplete,
    deleteAssignment,
    prioritizeAssignmentsByAI,
    startFocusSession,
  } = useAcademic();

  const [activeTab, setActiveTab] = useState<
    "all" | "pending" | "in-progress" | "completed"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState("ALL");
  const [completedCollapsed, setCompletedCollapsed] = useState(false);
  const [allocating, setAllocating] = useState(false);

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formSubject, setFormSubject] = useState("CS301");
  const [formPriority, setFormPriority] =
    useState<AssignmentUrgency>("MEDIUM");
  const [formStatus, setFormStatus] = useState<AssignmentStatus>("pending");
  const [formDueDate, setFormDueDate] = useState("2025-10-28");
  const [formDueTime, setFormDueTime] = useState("23:59");
  const [formWeight, setFormWeight] = useState("10");
  const [formHours, setFormHours] = useState("4");
  const [formNotes, setFormNotes] = useState("");

  const stats = useMemo(() => {
    const total = assignments.length;
    const completed = assignments.filter((a) => a.status === "completed");
    const pendingGroup = assignments.filter((a) => a.status !== "completed");
    const inProgress = assignments.filter((a) => a.status === "in-progress");
    const critical = pendingGroup.filter((a) => a.urgency === "CRITICAL");
    const pct =
      total === 0 ? 0 : Math.round((completed.length / total) * 1000) / 10;
    const activeWeight = pendingGroup.reduce((s, a) => s + a.weight, 0);

    return {
      total,
      completedCount: completed.length,
      pendingGroupCount: pendingGroup.length,
      inProgressCount: inProgress.length,
      criticalCount: critical.length,
      topCritical: critical[0] ?? pendingGroup[0],
      pct,
      activeWeight,
    };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.notes.toLowerCase().includes(q) ||
        a.subjectCode.toLowerCase().includes(q);
      const matchesSubj =
        subjectFilter === "ALL" || a.subjectCode === subjectFilter;
      const matchesUrg =
        urgencyFilter === "ALL" || a.urgency === urgencyFilter;
      let matchesTab = true;
      if (activeTab === "pending") {
        matchesTab = a.status === "pending" || a.status === "in-progress";
      } else if (activeTab === "in-progress") {
        matchesTab = a.status === "in-progress";
      } else if (activeTab === "completed") {
        matchesTab = a.status === "completed";
      }
      return matchesSearch && matchesSubj && matchesUrg && matchesTab;
    });
  }, [assignments, searchQuery, subjectFilter, urgencyFilter, activeTab]);

  const visiblePending = filteredAssignments.filter(
    (a) => a.status !== "completed"
  );
  const visibleCompleted = filteredAssignments.filter(
    (a) => a.status === "completed"
  );

  const openAddModal = () => {
    setEditingId(null);
    setFormTitle("");
    setFormSubject(subjects[0]?.code ?? "CS301");
    setFormPriority("MEDIUM");
    setFormStatus("pending");
    setFormDueDate("2025-10-28");
    setFormDueTime("23:59");
    setFormWeight("10");
    setFormHours("4");
    setFormNotes("");
    setModalOpen(true);
  };

  const openEditModal = (task: Assignment) => {
    setEditingId(task.id);
    setFormTitle(task.title);
    setFormSubject(task.subjectCode);
    setFormPriority(task.urgency);
    setFormStatus(task.status);
    setFormDueDate(task.dueDate);
    setFormDueTime(task.dueTime);
    setFormWeight(String(task.weight));
    setFormHours(String(task.estimatedHours));
    setFormNotes(task.notes);
    setModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    if (!title) return;

    const weightNum = Math.max(1, Math.min(100, Number(formWeight) || 10));
    const hoursNum = Math.max(0.5, Number(formHours) || 3);
    const notesText =
      formNotes.trim() || "No additional syllabus notes attached.";

    if (editingId) {
      updateAssignment(editingId, {
        title,
        subjectCode: formSubject,
        urgency: formPriority,
        status: formStatus,
        dueDate: formDueDate,
        dueTime: formDueTime,
        dueLabel: `${formDueDate} · ${formDueTime}`,
        weight: weightNum,
        estimatedHours: hoursNum,
        notes: notesText,
      });
    } else {
      const newTask: Assignment = {
        id: String(Date.now()),
        title,
        subjectCode: formSubject,
        urgency: formPriority,
        status: formStatus,
        progress: formStatus === "completed" ? 100 : formStatus === "in-progress" ? 40 : 10,
        weight: weightNum,
        estimatedHours: hoursNum,
        dueDate: formDueDate,
        dueTime: formDueTime,
        dueLabel: formDueDate,
        dateDisplay: "Upcoming",
        notes: notesText,
      };
      addAssignment(newTask);
    }

    setModalOpen(false);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSubjectFilter("ALL");
    setUrgencyFilter("ALL");
    setActiveTab("all");
  };

  const handleBatchOptimize = () => {
    setAllocating(true);
    setTimeout(() => {
      prioritizeAssignmentsByAI();
      setAllocating(false);
    }, 550);
  };

  return (
    <div className="flex flex-col w-full pb-16">
      {/* Top Architectural Summary & Action Hub */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
            <span className="text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold">
              Academic Orbit · Fall &apos;25
            </span>
            <span className="text-xs text-on-surface-variant flex items-center gap-1 font-medium">
              <span className="material-symbols-outlined text-sm text-primary">
                schedule
              </span>
              Synced live
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
            Assignment &amp; Deadline Matrix
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Autonomous academic deliverables queue with dynamic cognitive load
            balancing &amp; milestone velocity.
          </p>
        </div>

        {/* Quick Action Hub */}
        <div className="flex items-center gap-3 w-full xl:w-auto">
          <button
            type="button"
            onClick={openAddModal}
            className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold shadow-md hover:shadow-lg hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-lg">add_task</span>
            <span>+ Add Assignment</span>
          </button>
          <button
            type="button"
            onClick={handleBatchOptimize}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface text-sm font-semibold hover:bg-surface-container-highest transition-all shadow-sm whitespace-nowrap"
          >
            <span
              className={`material-symbols-outlined text-tertiary text-lg ${
                allocating ? "animate-spin" : ""
              }`}
            >
              {allocating ? "sync" : "neurology"}
            </span>
            <span className="hidden sm:inline">
              {allocating ? "Re-ordering..." : "AI Study Allocator"}
            </span>
          </button>
        </div>
      </div>

      {/* Realtime Analytics / Cognitive Load Bento Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Stat 1: Completion */}
        <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-semibold">
              Semester Pace
            </span>
            <div className="h-8 w-8 rounded-lg bg-primary-fixed/40 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-lg">
                donut_large
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <span className="font-display text-3xl font-bold text-on-surface leading-none tabular-nums">
                {stats.pct}%
              </span>
              <span className="text-[11px] text-outline block mt-1 tabular-nums">
                {stats.completedCount} of {stats.total} total tasks finalized
              </span>
            </div>
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-surface-container-high"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <path
                className="text-primary transition-all duration-500"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                strokeDasharray={`${stats.pct}, 100`}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
          </div>
          <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>

        {/* Stat 2: Critical Deadlines */}
        <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-error font-semibold">
              Critical Threat (&lt;24h)
            </span>
            <div className="h-8 w-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">
                alarm_on
              </span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-error leading-none tabular-nums">
                {stats.criticalCount}
              </span>
              <span className="text-xs text-on-surface-variant">
                Urgent Deliverable
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-2 line-clamp-1">
              {stats.topCritical
                ? `${stats.topCritical.subjectCode} ${stats.topCritical.title}`
                : "No critical deadlines"}
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[11px] text-error font-bold px-2 py-0.5 rounded bg-error-container tabular-nums">
              {stats.criticalCount > 0
                ? "26h 14m remaining"
                : "All clear for 24h"}
            </span>
          </div>
        </div>

        {/* Stat 3: Accumulated Weight Pressure */}
        <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-semibold">
              Active Grade At-Stake
            </span>
            <div className="h-8 w-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">percent</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-on-surface leading-none tabular-nums">
                {stats.activeWeight}%
              </span>
              <span className="text-xs text-on-surface-variant tabular-nums">
                across {stats.pendingGroupCount} pending
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Average cohort prep score: 92.4%
            </p>
          </div>
          <div className="flex items-center gap-1 mt-2 text-secondary text-[11px] font-semibold">
            <span className="material-symbols-outlined text-sm">
              trending_up
            </span>
            High leverage window
          </div>
        </div>

        {/* Stat 4: Grade Precision Average */}
        <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-semibold">
              Submitted Returns
            </span>
            <div className="h-8 w-8 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">
                verified
              </span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-tertiary leading-none tabular-nums">
                96.5
              </span>
              <span className="text-xs text-on-surface-variant">/ 100 avg</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              2 graded · 1 pending grading
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-surface-container-highest text-tertiary font-bold">
              Top 3% percentile
            </span>
          </div>
        </div>
      </div>

      {/* Operational Filter Toolbar */}
      <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* View Tabs */}
        <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-lg overflow-x-auto">
          {(
            [
              { id: "all", label: "All Assignments", count: stats.total },
              {
                id: "pending",
                label: "Pending",
                count: stats.pendingGroupCount,
              },
              {
                id: "in-progress",
                label: "In Progress",
                count: stats.inProgressCount,
              },
              {
                id: "completed",
                label: "Completed",
                count: stats.completedCount,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs transition-all whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? "font-semibold bg-surface-container-lowest text-primary shadow-sm"
                    : "font-medium text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab.label}{" "}
                <span className="ml-1 opacity-80">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Search & Dropdowns */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-base">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, keywords..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline text-xs focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="relative">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-9 pl-3 pr-8 rounded-lg bg-surface-container-low text-on-surface text-xs font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} · {s.name.split(" ")[0]}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-base">
              expand_more
            </span>
          </div>

          <div className="relative">
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="h-9 pl-3 pr-8 rounded-lg bg-surface-container-low text-on-surface text-xs font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="ALL">All Urgencies</option>
              <option value="CRITICAL">Critical (&lt; 24h)</option>
              <option value="MEDIUM">Medium (&lt; 5d)</option>
              <option value="LOW">Low (&gt; 5d)</option>
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-base">
              tune
            </span>
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            title="Reset Filters"
            className="h-9 w-9 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-base">
              filter_alt_off
            </span>
          </button>
        </div>
      </div>

      {/* Primary Workspace Content (Segmented Sections) */}
      <div className="flex flex-col gap-8">
        {/* Empty State */}
        {visiblePending.length === 0 && visibleCompleted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-surface-container-lowest rounded-xl shadow-sm">
            <div className="h-16 w-16 rounded-full bg-surface-container-high flex items-center justify-center text-outline mb-4">
              <span className="material-symbols-outlined text-3xl">inbox</span>
            </div>
            <h3 className="font-display text-lg font-bold text-on-surface">
              No Assignments Found
            </h3>
            <p className="text-sm text-on-surface-variant max-w-sm mt-1">
              Try clearing your filters, searching for alternate terms, or
              creating a brand new task.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 px-4 py-2 rounded-lg bg-surface-container-high text-primary text-xs font-semibold hover:bg-surface-container-highest transition-colors"
            >
              Clear All Search Filters
            </button>
          </div>
        )}

        {/* Section 1: Pending & Due Soon */}
        {visiblePending.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-on-surface">
                  Queue · Due Soon &amp; In Flight
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold tabular-nums">
                  {visiblePending.length} Items
                </span>
              </div>
              <span className="text-xs text-on-surface-variant">
                Sorted by Chronological Criticality
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {visiblePending.map((task) => {
                const isCrit = task.urgency === "CRITICAL";
                const isInProg = task.status === "in-progress";

                return (
                  <div
                    key={task.id}
                    className="group rounded-xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleAssignmentComplete(task.id)}
                        title="Mark Done"
                        className={`mt-0.5 h-6 w-6 rounded-md flex items-center justify-center transition-all shrink-0 ${
                          isInProg
                            ? "bg-secondary-fixed-dim text-secondary hover:bg-primary hover:text-white"
                            : "bg-surface-container-high text-on-surface-variant hover:bg-primary hover:text-white"
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-sm font-bold ${
                            isInProg
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-70"
                          }`}
                        >
                          {isInProg ? "rotate_right" : "check"}
                        </span>
                      </button>

                      <div className="flex flex-col min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                              isCrit
                                ? "bg-error-container text-on-error-container"
                                : isInProg
                                ? "bg-tertiary-fixed text-on-tertiary-fixed"
                                : task.urgency === "MEDIUM"
                                ? "bg-secondary-fixed text-on-secondary-fixed"
                                : "bg-primary-fixed text-on-primary-fixed"
                            }`}
                          >
                            <span className="material-symbols-outlined text-xs">
                              {isCrit
                                ? "warning"
                                : isInProg
                                ? "pending"
                                : task.urgency === "MEDIUM"
                                ? "hourglass_top"
                                : "schedule"}
                            </span>
                            {isCrit
                              ? "Critical · 26 hrs left"
                              : isInProg
                              ? `In Progress · ${task.progress}% Drafted`
                              : task.urgency === "MEDIUM"
                              ? "Medium Priority"
                              : "Low Urgency"}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-container text-secondary">
                            {task.subjectCode}
                          </span>
                          <span className="text-[11px] text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded tabular-nums">
                            Weight: {task.weight}%
                          </span>
                          <span className="text-[11px] text-primary font-medium flex items-center gap-1 tabular-nums">
                            <span className="material-symbols-outlined text-xs">
                              timer
                            </span>
                            Est. {task.estimatedHours}h
                          </span>
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                          {task.subjectCode}: {task.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">
                          {task.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end shrink-0 pt-2 md:pt-0">
                      <div className="flex flex-col md:text-right">
                        <span
                          className={`text-xs font-semibold ${
                            isCrit ? "text-error" : "text-on-surface"
                          }`}
                        >
                          {task.dueLabel}
                        </span>
                        <span className="text-[11px] text-outline tabular-nums">
                          {task.dateDisplay}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          title="Edit Assignment"
                          className="h-8 w-8 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
                        >
                          <span className="material-symbols-outlined text-base">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAssignment(task.id)}
                          title="Delete"
                          className="h-8 w-8 rounded-lg bg-surface-container-low hover:bg-error-container hover:text-on-error-container text-on-surface-variant flex items-center justify-center transition-colors"
                        >
                          <span className="material-symbols-outlined text-base">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 2: Completed Archive */}
        {visibleCompleted.length > 0 && (
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-lg">
                  check_circle
                </span>
                <h2 className="font-display text-lg font-bold text-on-surface">
                  Archived &amp; Evaluated
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold tabular-nums">
                  {visibleCompleted.length} Completed
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCompletedCollapsed((c) => !c)}
                className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline"
              >
                <span>
                  {completedCollapsed ? "Expand Section" : "Collapse Section"}
                </span>
                <span className="material-symbols-outlined text-sm">
                  {completedCollapsed ? "expand_more" : "expand_less"}
                </span>
              </button>
            </div>

            {!completedCollapsed && (
              <div className="flex flex-col gap-3">
                {visibleCompleted.map((task) => (
                  <div
                    key={task.id}
                    className="group rounded-xl bg-surface-container-low/60 p-5 shadow-sm transition-all duration-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 opacity-85 hover:opacity-100"
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleAssignmentComplete(task.id)}
                        title="Mark Incomplete"
                        className="mt-0.5 h-6 w-6 rounded-md bg-emerald-600 text-on-primary flex items-center justify-center transition-all shrink-0"
                      >
                        <span className="material-symbols-outlined text-sm font-bold">
                          check
                        </span>
                      </button>

                      <div className="flex flex-col min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">
                              verified
                            </span>
                            {task.dueLabel}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-container text-secondary">
                            {task.subjectCode}
                          </span>
                          <span className="text-[11px] text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded tabular-nums">
                            Weight: {task.weight}%
                          </span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold line-through decoration-outline decoration-2 text-on-surface/75 truncate">
                          {task.subjectCode}: {task.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">
                          {task.notes}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end shrink-0 pt-2 md:pt-0">
                      <div className="flex flex-col md:text-right">
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {task.grade ?? "Submitted"}
                        </span>
                        <span className="text-[11px] text-outline mt-0.5">
                          {task.feedback ?? "Turned in on-time"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteAssignment(task.id)}
                        title="Delete"
                        className="h-8 w-8 rounded-lg bg-surface-container-low hover:bg-error-container hover:text-on-error-container text-on-surface-variant flex items-center justify-center transition-colors"
                      >
                        <span className="material-symbols-outlined text-base">
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smart Study Recommendation Floating Banner */}
      {stats.topCritical && (
        <div className="mt-10 rounded-xl bg-gradient-to-r from-primary/10 via-secondary/10 to-tertiary/10 p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shadow-sm shrink-0">
              <span className="material-symbols-outlined text-xl">
                psychology
              </span>
            </div>
            <div>
              <h4 className="text-sm font-bold text-on-surface">
                AI Study Session Suggestion
              </h4>
              <p className="text-xs text-on-surface-variant">
                Dedicate the next 50-minute focus cycle to{" "}
                <span className="font-semibold text-primary">
                  {stats.topCritical.subjectCode} {stats.topCritical.title}
                </span>{" "}
                to alleviate {stats.topCritical.weight}% grade exposure.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              startFocusSession(
                `${stats.topCritical.subjectCode} ${stats.topCritical.title}`
              )
            }
            className="px-4 py-2 rounded-lg bg-surface-container-lowest text-primary text-xs font-semibold shadow-sm hover:shadow hover:bg-surface transition-all whitespace-nowrap shrink-0"
          >
            Launch Focused Session →
          </button>
        </div>
      )}

      {/* Modal / Quick Add & Edit Drawer Overlay */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">
                    edit_note
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-on-surface leading-tight">
                    {editingId ? "Edit Assignment" : "Create New Assignment"}
                  </h3>
                  <p className="text-[11px] text-on-surface-variant">
                    Fill parameters to update syllabus schedule
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 rounded-lg hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="p-6 flex flex-col gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Assignment Title <span className="text-error">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Distributed Consensus Raft Algorithm"
                  className="w-full h-10 px-3.5 rounded-lg bg-surface text-on-surface text-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Subject / Module *
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface text-on-surface text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-sm cursor-pointer"
                  >
                    {subjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} · {s.name.split(" ")[0]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Priority Urgency *
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) =>
                      setFormPriority(e.target.value as AssignmentUrgency)
                    }
                    className="w-full h-10 px-3 rounded-lg bg-surface text-on-surface text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-sm cursor-pointer"
                  >
                    <option value="CRITICAL">High / Critical (&lt;24h)</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Due Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Time *
                  </label>
                  <input
                    required
                    type="time"
                    value={formDueTime}
                    onChange={(e) => setFormDueTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as AssignmentStatus)
                    }
                    className="w-full h-10 px-3 rounded-lg bg-surface text-on-surface text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Grade Weight (% of Final)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Est. Hours Required
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={formHours}
                    onChange={(e) => setFormHours(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Submission Link &amp; Key Details
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Gradescope submission link or repo branch details..."
                  className="w-full p-3 rounded-lg bg-surface text-on-surface text-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 mt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface text-sm font-semibold hover:bg-surface-container-highest transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold shadow-md hover:bg-primary-container transition-all"
                >
                  Save Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
