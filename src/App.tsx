import React from "react";
import { Sidebar } from "./components/Sidebar";
import { ToastContainer } from "./components/Toast";
import { TopHeader } from "./components/TopHeader";
import { AcademicProvider, useAcademic } from "./context/AcademicContext";
import { AIAssistantView } from "./views/AIAssistantView";
import { AssignmentsView } from "./views/AssignmentsView";
import { CodeDocsView } from "./views/CodeDocsView";
import { DashboardView } from "./views/DashboardView";
import { ProgressTrackerView } from "./views/ProgressTrackerView";
import { SubjectsView } from "./views/SubjectsView";
import { TimetableView } from "./views/TimetableView";

function AppShell() {
  const { activePage } = useAcademic();

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar />
      <div className="lg:pl-72 flex flex-col min-h-screen">
        <TopHeader />
        <main className="flex-1 pt-22 bg-surface px-4 sm:px-8 py-6 w-full">
          {activePage === "dashboard" && <DashboardView />}
          {activePage === "subjects" && <SubjectsView />}
          {activePage === "smart-timetable" && <TimetableView />}
          {activePage === "assignments-and-deadlines" && <AssignmentsView />}
          {activePage === "ai-study-assistant" && <AIAssistantView />}
          {activePage === "progress-tracker" && <ProgressTrackerView />}
          {activePage === "code-and-github-docs" && <CodeDocsView />}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AcademicProvider>
      <AppShell />
    </AcademicProvider>
  );
}
