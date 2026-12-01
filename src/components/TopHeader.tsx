import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAcademic } from "../context/AcademicContext";
import { USER_AVATAR_URL } from "../data/initialData";
import { Avatar } from "./Avatar";

export const TopHeader: React.FC = () => {
  const {
    subjects,
    assignments,
    resourceDocs,
    setActivePage,
    setSelectedDocId,
    setMobileNavOpen,
  } = useAcademic();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const notifBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        notifBoxRef.current &&
        !notifBoxRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const subjectMatches = subjects
      .filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.instructor.toLowerCase().includes(q)
      )
      .map((s) => ({
        id: `subj-${s.code}`,
        category: "Subject",
        title: `${s.code}: ${s.name}`,
        subtitle: `${s.instructor} · ${s.completedUnits}/${s.totalUnits} units`,
        icon: "menu_book",
        action: () => setActivePage("subjects"),
      }));

    const assignmentMatches = assignments
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subjectCode.toLowerCase().includes(q) ||
          a.notes.toLowerCase().includes(q)
      )
      .map((a) => ({
        id: `assign-${a.id}`,
        category: "Assignment",
        title: `${a.subjectCode}: ${a.title}`,
        subtitle: `Due ${a.dueLabel} · ${a.weight}% weight`,
        icon: "assignment",
        action: () => setActivePage("assignments-and-deadlines"),
      }));

    const docMatches = resourceDocs
      .filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.subtitle.toLowerCase().includes(q) ||
          d.subjectCode.toLowerCase().includes(q)
      )
      .map((d) => ({
        id: `doc-${d.id}`,
        category: "Code & Docs",
        title: d.title,
        subtitle: `${d.subjectCode} · ${d.subtitle}`,
        icon: d.type === "code" ? "terminal" : "description",
        action: () => {
          setSelectedDocId(d.id);
          setActivePage("code-and-github-docs");
        },
      }));

    return [...subjectMatches, ...assignmentMatches, ...docMatches].slice(0, 7);
  }, [searchQuery, subjects, assignments, resourceDocs, setActivePage, setSelectedDocId]);

  const urgentDeadlines = useMemo(
    () =>
      assignments
        .filter((a) => a.status !== "completed")
        .slice(0, 4),
    [assignments]
  );

  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 flex items-center justify-between px-4 sm:px-8 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-3 sm:gap-6 flex-1 min-w-0">
        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden h-10 w-10 flex items-center justify-center rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high shrink-0"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>

        {/* Global Search */}
        <div ref={searchBoxRef} className="relative w-full max-w-xs sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
            search
          </span>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search syllabus, lectures, code snippets..."
            className="w-full h-10 pl-9 pr-12 rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
          />
          <span className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-outline px-1.5 py-0.5 rounded bg-surface-container-high pointer-events-none">
            ⌘K
          </span>

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-12 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 overflow-hidden z-50">
              {searchResults.length === 0 ? (
                <div className="p-4 text-xs text-on-surface-variant text-center">
                  No matches for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <div className="py-1.5 max-h-80 overflow-y-auto">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        res.action();
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 hover:bg-surface-container-low text-left transition-colors"
                    >
                      <span className="material-symbols-outlined text-primary text-lg mt-0.5 shrink-0">
                        {res.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-on-surface truncate">
                            {res.title}
                          </span>
                          <span className="text-[10px] font-semibold text-secondary shrink-0">
                            {res.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                          {res.subtitle}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Semester Tag */}
        <button
          type="button"
          onClick={() => setActivePage("subjects")}
          className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-secondary text-base">
            event_note
          </span>
          <span className="text-xs font-semibold text-on-surface whitespace-nowrap">
            Fall 2025 Semester
          </span>
        </button>
      </div>

      {/* Right Zone: Notifications & User Profile */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <div ref={notifBoxRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            aria-label="Notifications"
            className="relative h-10 w-10 flex items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-xl">
              notifications
            </span>
            {urgentDeadlines.length > 0 && (
              <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-error ring-2 ring-surface" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 overflow-hidden z-50">
              <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between">
                <span className="font-display text-xs font-bold text-on-surface">
                  Upcoming Deadlines
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setActivePage("assignments-and-deadlines");
                  }}
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  Open Matrix
                </button>
              </div>
              <div className="divide-y divide-outline-variant/30 max-h-72 overflow-y-auto">
                {urgentDeadlines.length === 0 ? (
                  <p className="p-4 text-xs text-on-surface-variant text-center">
                    All pending assignments are completed.
                  </p>
                ) : (
                  urgentDeadlines.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setActivePage("assignments-and-deadlines");
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-surface-container-low transition-colors flex items-start gap-3"
                    >
                      <span
                        className={`material-symbols-outlined text-base mt-0.5 ${
                          item.urgency === "CRITICAL"
                            ? "text-error"
                            : "text-secondary"
                        }`}
                      >
                        {item.urgency === "CRITICAL"
                          ? "alarm_on"
                          : "assignment"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-on-surface truncate">
                          {item.subjectCode}: {item.title}
                        </p>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Due {item.dueLabel} · Weight {item.weight}%
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-[1px] bg-outline-variant/60 hidden sm:block" />

        <div className="flex items-center gap-3 pl-1">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-semibold text-on-surface leading-tight">
              Alex Chen
            </span>
            <span className="text-[11px] text-primary font-medium leading-tight">
              CS &amp; AI Scholar
            </span>
          </div>
          <Avatar
            src={USER_AVATAR_URL}
            alt="Alex Chen Profile"
            name="Alex Chen"
            className="w-9 h-9 rounded-full ring-2 ring-primary/20"
          />
        </div>
      </div>
    </header>
  );
};
