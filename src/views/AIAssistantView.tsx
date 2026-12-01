import React, { useEffect, useRef, useState } from "react";
import { useAcademic } from "../context/AcademicContext";
import { Flashcard } from "../types/academic";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

export const AIAssistantView: React.FC = () => {
  const {
    subjects,
    assignments,
    aiPrefillPrompt,
    setAiPrefillPrompt,
    addFlashcards,
    showToast,
  } = useAcademic();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "model",
      text: "Welcome to SmartStudy AI Tutor. I have context on your 6 Fall 2025 courses, upcoming exams, and pending deliverables. Ask for a proof walkthrough, algorithm trace, or exam crunch plan.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Flashcard Generator state
  const [cardSubject, setCardSubject] = useState(subjects[0]?.code ?? "MAT210");
  const [cardTopic, setCardTopic] = useState("Graph Coloring & Brooks' Theorem");
  const [generatingCards, setGeneratingCards] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [previewCards, setPreviewCards] = useState<Flashcard[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (aiPrefillPrompt) {
      setInput(aiPrefillPrompt);
      setAiPrefillPrompt(null);
    }
  }, [aiPrefillPrompt, setAiPrefillPrompt]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingChat]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loadingChat) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setChatError(null);
    setLoadingChat(true);

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          context: {
            subjects: subjects.map((s) => ({
              code: s.code,
              name: s.name,
              completedUnits: s.completedUnits,
              totalUnits: s.totalUnits,
              examDate: s.examDate,
            })),
            assignments: assignments.map((a) => ({
              title: a.title,
              subjectCode: a.subjectCode,
              urgency: a.urgency,
              status: a.status,
              dueLabel: a.dueLabel,
            })),
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: "model",
          text: data.reply || "No response received.",
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to reach AI Tutor.";
      setChatError(errMsg);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleGenerateFlashcards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardTopic.trim() || generatingCards) return;

    const subj = subjects.find((s) => s.code === cardSubject);
    setGeneratingCards(true);
    setCardError(null);

    try {
      const res = await fetch("/api/ai/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectCode: cardSubject,
          subjectName: subj?.name ?? cardSubject,
          topic: cardTopic.trim(),
          count: 4,
        }),
      });

      const data = (await res.json()) as {
        cards?: Array<{ question: string; answer: string; hint: string }>;
        error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const formatted: Flashcard[] = (data.cards ?? []).map((c, idx) => ({
        id: `ai-fc-${Date.now()}-${idx}`,
        subjectCode: cardSubject,
        subjectLabel: `Subject: ${cardSubject} (${
          subj?.name.split(" ")[0] ?? "Course"
        })`,
        question: c.question,
        answer: c.answer,
        hint: c.hint,
        box: 1,
      }));

      setPreviewCards(formatted);
      showToast(
        "Flashcards Generated",
        `Created ${formatted.length} cards for ${cardSubject}.`,
        "success"
      );
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to generate flashcards.";
      setCardError(errMsg);
    } finally {
      setGeneratingCards(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">
            Gemini Academic Tutor
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1.5">
            AI Study Assistant &amp; Recall Studio
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Context-aware explanations, proof checking, and active-recall deck
            synthesis across your Fall 2025 courses.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Tutor Chat */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl shadow-sm flex flex-col h-[620px] overflow-hidden">
          <div className="px-6 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">
                  neurology
                </span>
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-on-surface">
                  Interactive Course Tutor
                </h2>
                <p className="text-[11px] text-on-surface-variant">
                  Aware of {subjects.length} subjects &amp;{" "}
                  {assignments.filter((a) => a.status !== "completed").length}{" "}
                  pending tasks
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMessages(messages.slice(0, 1))}
              className="text-xs text-outline hover:text-on-surface font-medium"
            >
              Clear Chat
            </button>
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-6 py-3 bg-surface-container-low/40 flex items-center gap-2 overflow-x-auto border-b border-outline-variant/20">
            {[
              "Explain B+ Tree node splits vs AVL rotations",
              "Quiz me on Brooks' Theorem in MAT210",
              "How should I prioritize CS301 vs PHY102 tonight?",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-xs text-primary font-medium whitespace-nowrap shadow-xs transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-primary text-on-primary rounded-br-sm"
                      : "bg-surface-container-low text-on-surface rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loadingChat && (
              <div className="flex justify-start">
                <div className="bg-surface-container-low text-on-surface-variant rounded-2xl px-4 py-3 text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm animate-spin">
                    sync
                  </span>
                  Synthesizing academic explanation...
                </div>
              </div>
            )}

            {chatError && (
              <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs flex items-start gap-2">
                <span className="material-symbols-outlined text-base shrink-0">
                  error
                </span>
                <div>
                  <p className="font-bold">AI Request Error</p>
                  <p className="mt-0.5">{chatError}</p>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 bg-surface-container-low border-t border-outline-variant/30 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about algorithms, proofs, physics, or your schedule..."
              className="flex-1 h-11 px-4 rounded-xl bg-surface-container-lowest text-on-surface text-sm placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
            />
            <button
              type="submit"
              disabled={loadingChat || !input.trim()}
              className="h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container disabled:opacity-50 transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>Send</span>
              <span className="material-symbols-outlined text-base">send</span>
            </button>
          </form>
        </div>

        {/* Right 5 Cols: Active Recall Flashcard Synthesizer */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl shadow-sm p-6 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">
                psychology_alt
              </span>
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                AI Flashcard Generator
              </h2>
              <p className="text-xs text-on-surface-variant">
                Build active-recall cards and push to your Dashboard deck
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerateFlashcards} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Target Course
              </label>
              <select
                value={cardSubject}
                onChange={(e) => setCardSubject(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {subjects.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Syllabus Topic
              </label>
              <input
                type="text"
                value={cardTopic}
                onChange={(e) => setCardTopic(e.target.value)}
                placeholder="e.g. Red-Black Tree Rotations"
                className="w-full h-10 px-3.5 rounded-lg bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <button
              type="submit"
              disabled={generatingCards || !cardTopic.trim()}
              className="w-full py-2.5 rounded-lg bg-tertiary text-on-tertiary text-xs font-semibold hover:bg-tertiary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              <span
                className={`material-symbols-outlined text-base ${
                  generatingCards ? "animate-spin" : ""
                }`}
              >
                {generatingCards ? "sync" : "auto_awesome"}
              </span>
              {generatingCards
                ? "Generating 4 Recall Cards..."
                : "Generate 4 Flashcards"}
            </button>
          </form>

          {cardError && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs">
              {cardError}
            </div>
          )}

          {previewCards.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-outline-variant/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface">
                  Generated Preview ({previewCards.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    addFlashcards(previewCards);
                    setPreviewCards([]);
                  }}
                  className="px-3 py-1 rounded-lg bg-primary text-on-primary text-xs font-semibold"
                >
                  Save to Deck
                </button>
              </div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {previewCards.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-surface-container-low text-xs space-y-1"
                  >
                    <p className="font-bold text-on-surface">{c.question}</p>
                    <p className="text-primary font-medium">{c.answer}</p>
                    <p className="text-[11px] text-on-surface-variant">
                      Hint: {c.hint}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
