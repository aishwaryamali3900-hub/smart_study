import React from "react";
import { useAcademic } from "../context/AcademicContext";
import { BRAND_LOGO_URL } from "../data/initialData";
import { NavPage } from "../types/academic";

interface NavItem {
  id: NavPage;
  label: string;
  icon: string;
  iconColor: string;
  badgeText?: string;
  badgeClass?: string;
}

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    mobileNavOpen,
    setMobileNavOpen,
    subjects,
    assignments,
  } = useAcademic();

  const pendingCount = assignments.filter(
    (a) => a.status !== "completed"
  ).length;
  const criticalOrDueCount = assignments.filter(
    (a) => a.status !== "completed" && a.urgency !== "LOW"
  ).length;

  const avgMastery =
    subjects.length > 0
      ? Math.round(
          subjects.reduce(
            (sum, s) => sum + (s.completedUnits / Math.max(1, s.totalUnits)) * 100,
            0
          ) / subjects.length
        )
      : 84;

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "insights",
      iconColor: "text-primary",
      badgeText: "Live",
      badgeClass:
        "bg-surface-container-highest text-on-surface-variant group-hover:bg-surface-container-lowest",
    },
    {
      id: "subjects",
      label: "Subjects",
      icon: "menu_book",
      iconColor: "text-secondary",
      badgeText: `${subjects.length} Active`,
      badgeClass: "bg-secondary-fixed text-on-secondary-fixed font-semibold",
    },
    {
      id: "smart-timetable",
      label: "Smart Timetable",
      icon: "calendar_month",
      iconColor: "text-primary",
      badgeText: "v3 Algo",
      badgeClass: "bg-surface-container-highest text-on-surface-variant",
    },
    {
      id: "assignments-and-deadlines",
      label: "Assignments",
      icon: "assignment",
      iconColor: "text-tertiary",
      badgeText: `${criticalOrDueCount > 0 ? criticalOrDueCount : pendingCount} Due`,
      badgeClass:
        pendingCount > 0
          ? "bg-error text-on-error font-semibold rounded-full"
          : "bg-emerald-100 text-emerald-800 font-semibold rounded-full",
    },
    {
      id: "ai-study-assistant",
      label: "AI Assistant",
      icon: "neurology",
      iconColor: "text-tertiary",
      badgeText: "Tutor",
      badgeClass: "bg-tertiary-fixed text-on-tertiary-fixed font-semibold",
    },
    {
      id: "progress-tracker",
      label: "Progress Tracker",
      icon: "stacked_line_chart",
      iconColor: "text-primary",
      badgeText: `${avgMastery}%`,
      badgeClass: "bg-surface-container-highest text-on-surface-variant tabular-nums",
    },
    {
      id: "code-and-github-docs",
      label: "Code & Docs",
      icon: "code",
      iconColor: "text-on-surface-variant",
      badgeText: "Repo",
      badgeClass: "bg-surface-container-highest text-on-surface-variant",
    },
  ];

  const handleSelect = (id: NavPage) => {
    setActivePage(id);
    setMobileNavOpen(false);
  };

  return (
    <>
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-on-surface/35 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col justify-between shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-6">
            <button
              type="button"
              onClick={() => handleSelect("dashboard")}
              className="flex items-center gap-3 text-left"
            >
              <img
                src={BRAND_LOGO_URL}
                alt="Smart Study Planner Emblem"
                referrerPolicy="no-referrer"
                className="h-8 w-8 object-contain rounded-lg"
              />
              <div className="flex flex-col">
                <span className="font-display text-lg tracking-tight text-primary font-bold leading-tight">
                  SmartStudy AI
                </span>
                <span className="text-[11px] text-on-surface-variant font-medium tracking-wide">
                  Autonomous Academic OS
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* Academic Space Banner */}
          <div className="px-4 py-2">
            <div className="px-3 py-2 rounded-xl bg-surface-container-highest/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-lg">
                  school
                </span>
                <span className="text-xs text-on-surface font-semibold">
                  Academic Space
                </span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-semibold">
                Fall &apos;25
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 px-4 py-3" aria-label="Primary">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group text-left ${
                    isActive
                      ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`material-symbols-outlined text-xl shrink-0 ${
                        isActive ? "text-white" : item.iconColor
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="text-sm font-semibold truncate whitespace-nowrap">
                      {item.label}
                    </span>
                  </div>
                  {item.badgeText && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap ${
                        isActive
                          ? "bg-white/20 text-white font-semibold"
                          : item.badgeClass
                      }`}
                    >
                      {item.badgeText}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Workspace Summary Card */}
        <div className="p-4 flex flex-col gap-2.5 bg-surface-container/70 mx-3 mb-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Study Workspace
            </span>
            <span className="material-symbols-outlined text-sm text-secondary">
              cloud_done
            </span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-emerald-600">
                save
              </span>
              <span className="text-xs text-on-surface">Auto-Saved</span>
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium">
              Local Sync
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-tertiary">
                neurology
              </span>
              <span className="text-xs text-on-surface">AI Study Tutor</span>
            </div>
            <span className="text-[11px] text-on-surface-variant font-medium">
              Gemini Ready
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
