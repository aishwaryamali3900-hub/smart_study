import React, { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "../components/Avatar";
import { ConfirmModal } from "../components/ConfirmModal";
import { useAcademic } from "../context/AcademicContext";
import { USER_AVATAR_URL } from "../data/initialData";
import { Department, Subject } from "../types/academic";
import { downloadTextFile, generateICS } from "../utils/timetableAlgorithm";

const DIFFICULTY_LABELS: Record<number, string> = {
  1: "1 / 5 (Introductory)",
  2: "2 / 5 (Moderate)",
  3: "3 / 5 (Intermediate)",
  4: "4 / 5 (Challenging)",
  5: "5 / 5 (Rigorous / Advanced)",
};

export const SubjectsView: React.FC = () => {
  const {
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    toggleSyllabusUnit,
    showToast,
    setActivePage,
    setAiPrefillPrompt,
  } = useAcademic();

  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState<"all" | Department>("all");
  const [semesterFilter, setSemesterFilter] = useState<
    "fall25" | "spring25" | "fall24"
  >("fall25");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [openMenuCode, setOpenMenuCode] = useState<string | null>(null);

  // Courseware Drawer State
  const [coursewareCode, setCoursewareCode] = useState<string | null>(null);

  // Add/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOriginalCode, setEditingOriginalCode] = useState<string | null>(
    null
  );
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formInstructor, setFormInstructor] = useState("");
  const [formDept, setFormDept] = useState<Department>("CS");
  const [formCredits, setFormCredits] = useState("4");
  const [formTargetGrade, setFormTargetGrade] = useState("A");
  const [formUnitsCount, setFormUnitsCount] = useState("6");
  const [formExamDate, setFormExamDate] = useState("2025-11-25");
  const [formDifficulty, setFormDifficulty] = useState(4);

  // Confirm Drop Subject Modal
  const [dropTargetCode, setDropTargetCode] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setModalOpen(false);
        setCoursewareCode(null);
        setOpenMenuCode(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = () => setOpenMenuCode(null);
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, []);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return subjects.filter((s) => {
      const matchesDept = deptFilter === "all" || s.department === deptFilter;
      const matchesSearch =
        !q ||
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.instructor.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [subjects, deptFilter, searchQuery]);

  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);
  const totalUnits = subjects.reduce((sum, s) => sum + s.totalUnits, 0);
  const avgMastery =
    subjects.length > 0
      ? (
          subjects.reduce(
            (sum, s) =>
              sum + (s.completedUnits / Math.max(1, s.totalUnits)) * 100,
            0
          ) / subjects.length
        ).toFixed(1)
      : "0.0";

  const activeCourseware = subjects.find((s) => s.code === coursewareCode);

  const openAddModal = () => {
    setEditingOriginalCode(null);
    setFormName("");
    setFormCode("");
    setFormInstructor("");
    setFormDept("CS");
    setFormCredits("4");
    setFormTargetGrade("A");
    setFormUnitsCount("6");
    setFormExamDate("2025-11-25");
    setFormDifficulty(4);
    setModalOpen(true);
  };

  const openEditModal = (subj: Subject) => {
    setEditingOriginalCode(subj.code);
    setFormName(subj.name);
    setFormCode(subj.code);
    setFormInstructor(subj.instructor);
    setFormDept(subj.department);
    setFormCredits(String(subj.credits));
    setFormTargetGrade(subj.targetGrade);
    setFormUnitsCount(String(subj.totalUnits));
    setFormExamDate(subj.examDate);
    setFormDifficulty(subj.difficulty);
    setModalOpen(true);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = formCode.toUpperCase().trim();
    const cleanName = formName.trim();
    const cleanInstructor = formInstructor.trim();
    if (!cleanCode || !cleanName || !cleanInstructor) return;

    const unitsNum = Math.max(1, Math.min(20, Number(formUnitsCount) || 6));
    const creditsNum = Math.max(1, Math.min(12, Number(formCredits) || 4));
    const deptLabels: Record<Department, string> = {
      CS: "Dept. of Computer Science & AI",
      Math: "Dept. of Mathematics & Combinatorics",
      Physics: "Dept. of Applied Physics",
      Humanities: "Dept. of Humanities & Writing",
    };

    if (editingOriginalCode) {
      const existing = subjects.find((s) => s.code === editingOriginalCode);
      if (!existing) return;
      updateSubject(editingOriginalCode, {
        ...existing,
        code: cleanCode,
        name: cleanName,
        instructor: cleanInstructor,
        department: formDept,
        departmentLabel: deptLabels[formDept],
        credits: creditsNum,
        targetGrade: formTargetGrade,
        totalUnits: unitsNum,
        examDate: formExamDate,
        difficulty: formDifficulty,
      });
    } else {
      const generatedUnits = Array.from({ length: unitsNum }, (_, idx) => ({
        id: `${cleanCode.toLowerCase()}-${idx + 1}`,
        title: `Unit ${idx + 1}: Core Module & Problem Sets`,
        topics: "Foundational concepts, proofs, and applied exercises",
        completed: false,
        mastery: 35,
      }));
      const newSubj: Subject = {
        code: cleanCode,
        name: cleanName,
        instructor: cleanInstructor,
        instructorAvatar: USER_AVATAR_URL,
        department: formDept,
        departmentLabel: deptLabels[formDept],
        credits: creditsNum,
        targetGrade: formTargetGrade,
        completedUnits: 0,
        totalUnits: unitsNum,
        examDate: formExamDate,
        daysRemaining: 21,
        difficulty: formDifficulty,
        semester: semesterFilter,
        colorKey:
          formDept === "Math"
            ? "purple"
            : formDept === "Physics"
            ? "amber"
            : "blue",
        units: generatedUnits,
      };
      addSubject(newSubj);
    }

    setModalOpen(false);
  };

  const handleExportSyllabus = () => {
    const ics = generateICS(
      "Fall 2025 Exam & Coursework Schedule",
      subjects.map((s) => ({
        uid: `exam-${s.code}`,
        summary: `${s.code} Final Exam: ${s.name}`,
        description: `Instructor: ${s.instructor} | Credits: ${s.credits} | Target: ${s.targetGrade}`,
        dateStr: s.examDate,
        startTime: "09:00",
        endTime: "12:00",
      }))
    );
    downloadTextFile("fall_2025_academic_schedule.ics", ics);
    showToast(
      "Schedule Exported",
      "Downloaded fall_2025_academic_schedule.ics with all exam dates.",
      "success"
    );
  };

  const getProgressColor = (pct: number) => {
    if (pct >= 80) return { text: "text-emerald-600", bar: "bg-emerald-500" };
    if (pct >= 65) return { text: "text-primary", bar: "bg-primary" };
    if (pct >= 45) return { text: "text-secondary", bar: "bg-secondary" };
    return { text: "text-amber-600", bar: "bg-amber-500" };
  };

  return (
    <div className="flex flex-col w-full pb-16 relative">
      {/* Header Banner & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6">
        <div className="flex flex-col">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[11px] uppercase tracking-widest text-primary font-bold px-2 py-0.5 rounded bg-primary-fixed">
              Active Curriculum
            </span>
            <span className="text-xs text-on-surface-variant font-medium">
              Fall Semester 2025 · Phase II
            </span>
          </div>
          <div className="flex items-baseline gap-3 mt-1.5 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl text-on-surface font-extrabold tracking-tight">
              Collegiate Subjects &amp; Syllabus Hub
            </h1>
            <span className="text-xs text-on-surface-variant font-medium tabular-nums">
              ({subjects.length} Enrolled Courses)
            </span>
          </div>
        </div>

        {/* Right Side Global Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleExportSyllabus}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-all shadow-sm text-sm font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-lg text-secondary">
              sim_card_download
            </span>
            <span>Export Schedule</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-all shadow-md group text-sm font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-xl transition-transform group-hover:rotate-90">
              add_circle
            </span>
            <span>Enroll New Subject</span>
          </button>
        </div>
      </div>

      {/* Search, Segment, and Filter Toolbar */}
      <div className="bg-surface-container-lowest rounded-xl p-3 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1">
          <div className="relative w-full max-w-md">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">
              search
            </span>
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by subject title, code (e.g. CS301), or faculty..."
              className="w-full h-11 pl-10 pr-14 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline text-xs sm:text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
            />
            <div className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-1 pointer-events-none">
              <kbd className="text-[11px] bg-surface-container-high text-on-surface-variant px-1.5 py-0.5 rounded font-semibold">
                ⌘F
              </kbd>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
            {(
              [
                { id: "all", label: "All Fields" },
                { id: "CS", label: "CompSci" },
                { id: "Math", label: "Mathematics" },
                { id: "Physics", label: "Physics" },
                { id: "Humanities", label: "Humanities" },
              ] as const
            ).map((dept) => {
              const active = deptFilter === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setDeptFilter(dept.id)}
                  className={`px-3 py-1.5 rounded-md text-xs transition-all whitespace-nowrap ${
                    active
                      ? "bg-surface-container-lowest text-primary font-semibold shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface font-medium"
                  }`}
                >
                  {dept.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Layout Toggles & Semesters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end shrink-0">
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg text-on-surface">
            <span className="material-symbols-outlined text-secondary text-base">
              school
            </span>
            <select
              value={semesterFilter}
              onChange={(e) => {
                const val = e.target.value as "fall25" | "spring25" | "fall24";
                setSemesterFilter(val);
                showToast(
                  "Semester Context Updated",
                  `Viewing ${
                    val === "fall25"
                      ? "Semester 5 (Fall 2025)"
                      : val === "spring25"
                      ? "Semester 4 (Spring 2025)"
                      : "Semester 3 (Fall 2024)"
                  }.`,
                  "info"
                );
              }}
              className="bg-transparent text-xs text-on-surface font-semibold focus:outline-none cursor-pointer"
            >
              <option value="fall25">Semester 5 (Fall 2025)</option>
              <option value="spring25">Semester 4 (Spring 2025)</option>
              <option value="fall24">Semester 3 (Fall 2024)</option>
            </select>
          </div>
          <div className="flex items-center bg-surface-container-low rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid View"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-surface-container-lowest text-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                grid_view
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List View"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-surface-container-lowest text-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                view_list
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Subject Grid / List */}
      {filteredSubjects.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl p-12 text-center shadow-sm">
          <span className="material-symbols-outlined text-4xl text-outline mb-2">
            menu_book
          </span>
          <h3 className="font-display text-lg font-bold text-on-surface">
            No Matching Courses
          </h3>
          <p className="text-sm text-on-surface-variant mt-1">
            Adjust your department filter or search query, or enroll a new
            subject.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setDeptFilter("all");
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-surface-container-high text-primary text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              : "flex flex-col gap-4"
          }
        >
          {filteredSubjects.map((subj) => {
            const pct = Math.round(
              (subj.completedUnits / Math.max(1, subj.totalUnits)) * 100
            );
            const progColor = getProgressColor(pct);
            const codeBadgeClass =
              subj.colorKey === "purple"
                ? "bg-secondary-fixed text-on-secondary-fixed"
                : subj.colorKey === "amber"
                ? "bg-tertiary-fixed text-on-tertiary-fixed"
                : subj.colorKey === "indigo"
                ? "bg-surface-container-high text-on-surface"
                : "bg-primary-fixed text-on-primary-fixed";

            return (
              <div
                key={subj.code}
                className={`group bg-surface-container-lowest rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex ${
                  viewMode === "grid"
                    ? "flex-col justify-between"
                    : "flex-col lg:flex-row lg:items-center justify-between gap-6"
                }`}
              >
                <div className={viewMode === "list" ? "flex-1 min-w-0" : ""}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded ${codeBadgeClass}`}
                      >
                        {subj.code}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-surface-container-high text-on-surface font-medium tabular-nums">
                        {subj.credits} Credits
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                        Goal: {subj.targetGrade}
                      </span>
                    </div>

                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuCode(
                            openMenuCode === subj.code ? null : subj.code
                          )
                        }
                        aria-label={`Actions for ${subj.code}`}
                        className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">
                          more_vert
                        </span>
                      </button>

                      {openMenuCode === subj.code && (
                        <div className="absolute right-0 top-8 w-44 bg-surface-container-lowest shadow-xl rounded-xl py-1.5 z-20 border border-outline-variant/40">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuCode(null);
                              openEditModal(subj);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-sm text-primary">
                              edit
                            </span>
                            Edit Subject
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuCode(null);
                              setCoursewareCode(subj.code);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-sm text-secondary">
                              menu_book
                            </span>
                            Syllabus Plan
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuCode(null);
                              setDropTargetCode(subj.code);
                            }}
                            className="w-full text-left px-3 py-2 text-xs font-medium text-error hover:bg-error-container/40 flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-sm">
                              delete
                            </span>
                            Drop Subject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display text-lg text-on-surface font-bold tracking-tight mb-2 group-hover:text-primary transition-colors">
                    {subj.name}
                  </h3>

                  {/* Professor Metadata */}
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar
                      src={subj.instructorAvatar}
                      alt={subj.instructor}
                      name={subj.instructor}
                      className="w-8 h-8 rounded-full"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold text-on-surface truncate">
                        {subj.instructor}
                      </span>
                      <span className="text-[11px] text-on-surface-variant truncate">
                        {subj.departmentLabel}
                      </span>
                    </div>
                  </div>

                  {/* Academic Progress & Units Metric */}
                  <div className="bg-surface-container-low rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-semibold text-on-surface">
                        Syllabus Completion
                      </span>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${progColor.text}`}
                      >
                        {subj.completedUnits} / {subj.totalUnits} Units ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className={`h-full ${progColor.bar} rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Course Meta Matrix */}
                  <div className="grid grid-cols-2 gap-2 text-on-surface-variant text-[11px] mb-4">
                    <div className="flex items-center gap-2 bg-surface-container-low/60 p-2 rounded-md">
                      <span className="material-symbols-outlined text-base text-secondary">
                        event
                      </span>
                      <div>
                        <p className="text-outline">Final Exam</p>
                        <p className="font-semibold text-on-surface tabular-nums">
                          {subj.examDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-surface-container-low/60 p-2 rounded-md">
                      <span className="material-symbols-outlined text-base text-tertiary">
                        analytics
                      </span>
                      <div>
                        <p className="text-outline">Difficulty</p>
                        <div className="flex items-center gap-0.5 text-secondary">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span
                              key={i}
                              className={`material-symbols-outlined text-xs ${
                                i < subj.difficulty
                                  ? "material-symbols-filled text-secondary"
                                  : "text-outline-variant"
                              }`}
                            >
                              star
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between pt-3 border-t border-outline-variant/25 ${
                    viewMode === "list"
                      ? "lg:border-t-0 lg:pt-0 lg:flex-col lg:items-end lg:gap-3 shrink-0"
                      : ""
                  }`}
                >
                  <span className="text-[11px] text-outline flex items-center gap-1 tabular-nums">
                    <span className="material-symbols-outlined text-sm">
                      schedule
                    </span>
                    {subj.daysRemaining} Days Remaining
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoursewareCode(subj.code)}
                    className="text-xs font-semibold text-primary hover:text-primary-container flex items-center gap-1 transition-transform group-hover:translate-x-0.5 whitespace-nowrap"
                  >
                    Open Courseware
                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Metric Insights Overlap Strip */}
      <div className="mt-8 bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col xl:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-2xl">
              auto_graph
            </span>
          </div>
          <div>
            <p className="font-display text-lg text-on-surface font-bold">
              Mid-Term Academic Health: Optimal
            </p>
            <p className="text-xs text-on-surface-variant tabular-nums">
              {avgMastery}% overall curriculum mastery verified across active
              syllabus units.
            </p>
          </div>
        </div>

        {/* Inline SVG Progress Radial Matrix */}
        <div className="flex items-center gap-8 flex-wrap">
          {subjects.slice(0, 2).map((subj, idx) => {
            const pct = Math.round(
              (subj.completedUnits / Math.max(1, subj.totalUnits)) * 100
            );
            return (
              <div key={subj.code} className="flex items-center gap-3">
                <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-surface-container-highest"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className={idx === 0 ? "text-primary" : "text-amber-500"}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray={`${pct}, 100`}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-on-surface">
                    {subj.code} Readiness
                  </span>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">
                    {pct}% Prepared
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Summary Collegiate Footer Bar */}
      <div className="mt-4 bg-surface-container-high rounded-xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">
              stars
            </span>
            <span className="text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Credits:
            </span>
            <span className="text-sm font-bold text-on-surface tabular-nums">
              {totalCredits} Credits
            </span>
          </div>
          <div className="h-4 w-[1px] bg-outline-variant/60 hidden md:block" />
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-xl">
              grade
            </span>
            <span className="text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Mean Target GPA:
            </span>
            <span className="text-sm font-bold text-primary tabular-nums">
              3.88 / 4.0
            </span>
          </div>
          <div className="h-4 w-[1px] bg-outline-variant/60 hidden md:block" />
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-xl">
              collections_bookmark
            </span>
            <span className="text-[11px] text-on-surface-variant uppercase tracking-wider font-semibold">
              Total Units:
            </span>
            <span className="text-sm font-bold text-on-surface tabular-nums">
              {totalUnits} Modules
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-lowest px-3 py-1.5 rounded-lg shadow-xs">
          <span className="material-symbols-outlined text-secondary text-lg">
            date_range
          </span>
          <span className="text-xs font-semibold text-on-surface">
            Exam Window:
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-bold">
            Nov 14 – Dec 06
          </span>
        </div>
      </div>

      {/* Courseware & Syllabus Unit Checklist Drawer */}
      {activeCourseware && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-on-surface/40 backdrop-blur-sm"
          onClick={() => setCoursewareCode(null)}
        >
          <div
            className="bg-surface-container-lowest w-full max-w-xl h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                    {activeCourseware.code}
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    {activeCourseware.instructor}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-on-surface mt-1">
                  {activeCourseware.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCoursewareCode(null)}
                className="h-9 w-9 rounded-lg flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-on-surface">
                    Syllabus Unit Mastery
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    Check off completed units to recalculate your readiness
                    score
                  </p>
                </div>
                <span className="font-display text-lg font-bold text-primary tabular-nums">
                  {activeCourseware.completedUnits} /{" "}
                  {activeCourseware.totalUnits}
                </span>
              </div>

              <div className="space-y-2.5">
                {activeCourseware.units.map((unit) => (
                  <label
                    key={unit.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
                      unit.completed
                        ? "bg-emerald-50/50 border-emerald-200/80"
                        : "bg-surface-container-lowest border-outline-variant/40 hover:bg-surface-container-low"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={unit.completed}
                      onChange={() =>
                        toggleSyllabusUnit(activeCourseware.code, unit.id)
                      }
                      className="mt-1 w-4 h-4 rounded accent-primary cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold ${
                            unit.completed
                              ? "line-through text-on-surface-variant"
                              : "text-on-surface"
                          }`}
                        >
                          {unit.title}
                        </span>
                        <span className="text-[11px] font-semibold text-primary tabular-nums shrink-0">
                          {unit.mastery}% recall
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1">
                        {unit.topics}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setAiPrefillPrompt(
                    `Quiz me on ${activeCourseware.code} (${activeCourseware.name}) focusing on incomplete syllabus units.`
                  );
                  setCoursewareCode(null);
                  setActivePage("ai-study-assistant");
                }}
                className="px-4 py-2 rounded-lg bg-tertiary text-on-tertiary text-xs font-semibold flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-base">
                  neurology
                </span>
                Quiz Me with AI Tutor
              </button>
              <button
                type="button"
                onClick={() => setCoursewareCode(null)}
                className="px-4 py-2 rounded-lg bg-surface-container-highest text-on-surface text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-surface-container-lowest rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">
                    menu_book
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-lg text-on-surface font-bold">
                    {editingOriginalCode
                      ? `Edit Academic Course (${editingOriginalCode})`
                      : "Enroll New Subject"}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Configure course credits, syllabus scope, and faculty info
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 w-9 rounded-lg flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form
              onSubmit={handleSaveSubject}
              className="p-6 overflow-y-auto flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Subject Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Distributed Operating Systems"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Course Code *
                  </label>
                  <input
                    required
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="CS420"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm placeholder:text-outline uppercase focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Primary Professor / Instructor *
                  </label>
                  <input
                    required
                    type="text"
                    value={formInstructor}
                    onChange={(e) => setFormInstructor(e.target.value)}
                    placeholder="Prof. Alexandra Rivera"
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Department
                  </label>
                  <select
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value as Department)}
                    className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none cursor-pointer"
                  >
                    <option value="CS">Computer Science</option>
                    <option value="Math">Mathematics</option>
                    <option value="Physics">Applied Physics</option>
                    <option value="Humanities">Humanities &amp; Social Sci</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={formCredits}
                    onChange={(e) => setFormCredits(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Target Grade
                  </label>
                  <select
                    value={formTargetGrade}
                    onChange={(e) => setFormTargetGrade(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none cursor-pointer"
                  >
                    <option value="A+">A+ (Honors - 4.0)</option>
                    <option value="A">A (Excellent - 3.8)</option>
                    <option value="B+">B+ (Good - 3.4)</option>
                    <option value="B">B (Satisfactory - 3.0)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Syllabus Units
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formUnitsCount}
                    onChange={(e) => setFormUnitsCount(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-on-surface">
                    Final Examination Date
                  </label>
                  <input
                    type="date"
                    value={formExamDate}
                    onChange={(e) => setFormExamDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-on-surface">
                      Difficulty Rating
                    </label>
                    <span className="text-xs font-bold text-secondary">
                      {DIFFICULTY_LABELS[formDifficulty]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formDifficulty}
                    onChange={(e) => setFormDifficulty(Number(e.target.value))}
                    className="w-full h-11 accent-primary cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-all shadow-md text-sm font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">save</span>
                  <span>Save Course Details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drop Subject Confirmation Modal */}
      <ConfirmModal
        open={Boolean(dropTargetCode)}
        title={`Drop Course ${dropTargetCode}?`}
        description="This removes the subject from your active semester curriculum and timetable generation pool."
        confirmLabel="Drop Subject"
        destructive
        onCancel={() => setDropTargetCode(null)}
        onConfirm={() => {
          if (dropTargetCode) {
            deleteSubject(dropTargetCode);
            setDropTargetCode(null);
          }
        }}
      />
    </div>
  );
};
