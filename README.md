# SmartStudy AI — Autonomous Academic OS

SmartStudy AI is a full-stack collegiate academic planner and study workspace. It unifies coursework management, automated spaced-repetition timetable generation, assignment deadline tracking, active-recall flashcards, progress analytics, a code/notes repository, and a context-aware Gemini AI study tutor in a single interface.

---

## Technologies Used

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI & Typography:** Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`), Material Symbols Outlined, `lucide-react`, `motion`
- **Backend:** Node.js, Express 4 (`express`), `tsx`, `dotenv`
- **AI Integration:** `@google/genai` TypeScript SDK (`gemini-4-hydrogen` via server-side `/api/ai/tutor` and `/api/ai/flashcards` endpoints)
- **State & Exports:** Client-side `localStorage` persistence (`smartstudy_ai_state_v1`) and `.ics` (iCalendar) schedule export

---

## Features

- **Academic Overview Dashboard**
  - Live Pomodoro focus countdown timer with pause/resume controls and manual study-hour logging.
  - Spaced Revision Flow with editable session notes and quick deck preparation.
  - Daily study goal ring, streak counter, active course/task KPI bento cards, and urgent deliverables checklist.
  - Interactive Active Recall Flashcard widget with Leitner box spacing (`Hard 1d`, `Good 3d`, `Easy 7d`).
  - Smart AI insight banner that inserts targeted revision blocks directly into your schedule.

- **Collegiate Subjects & Syllabus Hub**
  - Full CRUD to enroll, edit, and drop courses across departments (`CompSci`, `Mathematics`, `Physics`, `Humanities`).
  - Live search (`⌘F` / `Ctrl+F`), department filters, semester selector, and Grid/List view toggle.
  - Interactive Courseware drawer with unit-by-unit completion checkboxes that recalculate subject mastery and overall academic health.
  - Export enrolled exam dates to `.ics` calendar format.

- **Adaptive Smart Timetable Generator**
  - Configurable daily target hours (`2.0h–8.0h`), cognitive strategy (`Spaced Repetition`, `Exam Proximity Buffer`, `Difficulty-Weighted`), break architecture (`Pomodoro 50/10`, `Standard 90/15`), and weekday/weekend distribution rules.
  - Generates a clash-free 7-day study plan (`Mon–Sun`) with dynamic Subject Balance Index weights.
  - Day switcher tabs, compact view mode, session completion tracking, block inspection drawer, and weekly `.ics` calendar export.

- **Assignment & Deadline Matrix**
  - Create, edit, complete, and delete assignments with course weight, estimated hours, urgency levels (`Critical`, `Medium`, `Low`), and submission notes.
  - Live KPI metrics (`Semester Pace`, `Critical Threat`, `Active Grade At-Stake`, `Submitted Returns`).
  - Filter by status tab (`All`, `Pending`, `In Progress`, `Completed`), search query, subject, and urgency, plus collapsible completed archive.
  - **AI Study Allocator** to sort deliverables by deadline criticality and grade weight, and one-click focus session launching.

- **AI Assistant & Recall Studio**
  - Server-side Gemini tutor chat aware of your enrolled subjects, syllabus progress, and pending deadlines.
  - Structured AI Flashcard Generator that creates custom recall cards for any course/topic and saves them directly to your Dashboard deck.

- **Progress Tracker & Code/Docs Repository**
  - Subject readiness bars, weekly focus volume chart, and Leitner box distribution analytics.
  - Built-in code and markdown viewer (`avl_tree_balancer.py`, `maxwell_fdtd_waveguide.py`, `adam_vs_rmsprop.py`, study summaries) with copy-to-clipboard and direct "Explain with AI" handoff.
  - Global `⌘K` / `Ctrl+K` command search and upcoming-deadline notifications popover in the top header.

---

## Execution Instructions

### Prerequisites
- **Node.js** v18+ (v20+ recommended) and **npm**
- A **Gemini API Key** (required for the AI Study Assistant and AI Flashcard Generator)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the project root based on `.env.example`:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### 3. Run in Development Mode
Starts the Express backend and Vite development middleware together on port `3000`:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Type-Check, Build, and Run in Production
```bash
# Run TypeScript type checking
npm run lint

# Build the frontend bundle into dist/
npm run build

# Start the production server on port 3000
npm start
```
