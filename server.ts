import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // AI Study Tutor chat endpoint
  app.post("/api/ai/tutor", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.",
        });
        return;
      }

      const { message, history, context } = req.body as {
        message?: string;
        history?: Array<{ role: "user" | "model"; text: string }>;
        context?: {
          subjects?: Array<{
            code: string;
            name: string;
            completedUnits: number;
            totalUnits: number;
            examDate: string;
          }>;
          assignments?: Array<{
            title: string;
            subjectCode: string;
            urgency: string;
            status: string;
            dueLabel: string;
          }>;
        };
      };

      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "A prompt message is required." });
        return;
      }

      const contextSummary = context
        ? `\nStudent Academic Context (Fall 2025):\nSubjects: ${(context.subjects ?? [])
            .map(
              (s) =>
                `${s.code} (${s.name}) - ${s.completedUnits}/${s.totalUnits} units done, exam ${s.examDate}`
            )
            .join("; ")}\nActive Assignments: ${(context.assignments ?? [])
            .filter((a) => a.status !== "completed")
            .map((a) => `${a.title} [${a.subjectCode}, ${a.urgency}, due ${a.dueLabel}]`)
            .join("; ")}`
        : "";

      const conversationTurns = (history ?? [])
        .slice(-8)
        .map((turn) => `${turn.role === "user" ? "Student" : "Tutor"}: ${turn.text}`)
        .join("\n");

      const prompt = conversationTurns
        ? `${conversationTurns}\nStudent: ${message}`
        : message;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You are SmartStudy AI, a concise, rigorous collegiate academic tutor for computer science, mathematics, physics, and technical writing. Give clear explanations, step-by-step proofs or code intuition, and practical spaced-repetition study advice tailored to the student's enrolled courses. Keep answers well-structured with clean headings or bullet points." +
            contextSummary,
        },
      });

      res.json({ reply: response.text ?? "" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to reach Gemini API.";
      res.status(502).json({ error: msg });
    }
  });

  // AI Flashcard Generator endpoint
  app.post("/api/ai/flashcards", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.",
        });
        return;
      }

      const { subjectCode, subjectName, topic, count = 4 } = req.body as {
        subjectCode?: string;
        subjectName?: string;
        topic?: string;
        count?: number;
      };

      if (!subjectCode || !topic) {
        res
          .status(400)
          .json({ error: "subjectCode and topic are required." });
        return;
      }

      const safeCount = Math.min(Math.max(Number(count) || 4, 1), 8);

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Generate ${safeCount} high-yield active recall flashcards for collegiate course ${subjectCode} (${subjectName ?? subjectCode}) focused on: ${topic}. Each question should test conceptual understanding or problem-solving, and the answer should be concise and accurate.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: {
                  type: Type.STRING,
                  description: "The active recall question prompt.",
                },
                answer: {
                  type: Type.STRING,
                  description: "Concise, rigorous answer.",
                },
                hint: {
                  type: Type.STRING,
                  description: "Short memory cue or formula hint.",
                },
              },
              required: ["question", "answer", "hint"],
            },
          },
        },
      });

      const raw = (response.text ?? "[]").trim();
      const parsed = JSON.parse(raw) as Array<{
        question: string;
        answer: string;
        hint: string;
      }>;
      res.json({ cards: parsed });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to generate flashcards.";
      res.status(502).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SmartStudy AI server running on http://localhost:${PORT}`);
  });
}

startServer();
