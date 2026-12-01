import React, { useMemo, useState } from "react";
import { useAcademic } from "../context/AcademicContext";

export const CodeDocsView: React.FC = () => {
  const {
    resourceDocs,
    selectedDocId,
    setSelectedDocId,
    showToast,
    setActivePage,
    setAiPrefillPrompt,
  } = useAcademic();

  const [filterType, setFilterType] = useState<"all" | "code" | "pdf" | "notes">(
    "all"
  );

  const filteredDocs = useMemo(
    () =>
      resourceDocs.filter(
        (d) => filterType === "all" || d.type === filterType
      ),
    [resourceDocs, filterType]
  );

  const activeDoc =
    resourceDocs.find((d) => d.id === selectedDocId) ?? filteredDocs[0];

  const handleCopy = async () => {
    if (!activeDoc) return;
    try {
      await navigator.clipboard.writeText(activeDoc.content);
      showToast(
        "Copied to Clipboard",
        `Copied ${activeDoc.title} contents.`,
        "success"
      );
    } catch {
      showToast("Copy Failed", "Clipboard permission unavailable.", "error");
    }
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold">
            Coursework Repository
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1.5">
            Code Snippets &amp; Syllabus Docs
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Reference implementations, lab simulation scripts, and condensed
            textbook study sheets.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface-container-lowest rounded-lg shadow-xs self-start">
          {(
            [
              { id: "all", label: "All Files" },
              { id: "code", label: "Code" },
              { id: "pdf", label: "PDF Notes" },
              { id: "notes", label: "Markdown" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterType(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
                filterType === t.id
                  ? "bg-primary text-on-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface font-medium"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left File List */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-4 shadow-sm space-y-2">
          {filteredDocs.map((doc) => {
            const active = activeDoc?.id === doc.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDocId(doc.id)}
                className={`w-full p-3.5 rounded-xl flex items-start gap-3 text-left transition-all ${
                  active
                    ? "bg-primary-fixed/60 ring-1 ring-primary/30"
                    : "bg-surface-container-low/60 hover:bg-surface-container-low"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    doc.type === "code"
                      ? "bg-tertiary-fixed text-on-tertiary-fixed"
                      : "bg-primary-fixed text-on-primary-fixed"
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">
                    {doc.type === "code"
                      ? "terminal"
                      : doc.type === "pdf"
                      ? "description"
                      : "article"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-on-surface truncate">
                      {doc.title}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-surface-container-highest text-secondary shrink-0">
                      {doc.subjectCode}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant truncate mt-0.5">
                    {doc.subtitle}
                  </p>
                  <p className="text-[10px] text-outline mt-1">
                    {doc.updatedAt}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right File Viewer */}
        {activeDoc && (
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-surface-container-low flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/30">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                    {activeDoc.subjectCode}
                  </span>
                  <span className="text-xs font-mono text-outline truncate">
                    {activeDoc.repoPath}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-on-surface mt-1">
                  {activeDoc.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <span className="material-symbols-outlined text-sm">
                    content_copy
                  </span>
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiPrefillPrompt(
                      `Walk me through ${activeDoc.title} (${activeDoc.subjectCode}) and test my understanding with 2 questions.`
                    );
                    setActivePage("ai-study-assistant");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-tertiary text-on-tertiary text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <span className="material-symbols-outlined text-sm">
                    neurology
                  </span>
                  Explain with AI
                </button>
              </div>
            </div>

            <div className="p-6">
              <pre
                className={`p-5 rounded-xl overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono ${
                  activeDoc.type === "code"
                    ? "bg-inverse-surface text-inverse-on-surface"
                    : "bg-surface-container-low text-on-surface whitespace-pre-wrap font-body"
                }`}
              >
                <code>{activeDoc.content}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
