import {
  Assignment,
  DayKey,
  StudyBlock,
  Subject,
  TimetableConfig,
} from "../types/academic";

const SUBJECT_VISUALS: Record<
  string,
  { colorKey: "blue" | "purple" | "amber" | "emerald"; icon: string }
> = {
  CS301: { colorKey: "blue", icon: "account_tree" },
  MAT210: { colorKey: "purple", icon: "functions" },
  PHY102: { colorKey: "amber", icon: "science" },
  AI401: { colorKey: "emerald", icon: "memory" },
  SWE250: { colorKey: "blue", icon: "integration_instructions" },
  ENG105: { colorKey: "purple", icon: "edit_note" },
};

const TOPIC_LIBRARY: Record<string, string[]> = {
  CS301: [
    "Red-Black Trees, AVL Self-Balancing Invariants & Deletion Proofs",
    "B+ Tree Split/Merge Node Algorithms & Concurrent Lock Latches",
    "Amortized Potential Method & Fibonacci Heap Cascading Cuts",
    "Dynamic Graph Connectivity & Suffix Array LCP Construction",
  ],
  MAT210: [
    "Graph Theory, Eulerian Paths & Hamiltonian Cycles Induction",
    "Chromatic Polynomials, Brooks' Theorem & Planar Duals",
    "Strong Induction & Linear Homogeneous Recurrence Relations",
    "Discrete Probability, Expectation Linearity & Markov Chains",
  ],
  PHY102: [
    "Oscillatory Motion & Damped Pendulums Simulation Writeup",
    "Gauss's Law Flux Symmetry & Cylindrical Boundary Integrals",
    "FDTD Numerical Waveguides & Maxwell Boundary Conditions",
    "Faraday Induction, Lenz's Law & RLC Resonance Curves",
  ],
  AI401: [
    "Gradient Descent Optimizers: Adam vs RMSProp Mathematics",
    "Backpropagation Through Computational Graphs & Regularization",
    "Probabilistic Graphical Models & Exact Variable Elimination",
    "Markov Decision Processes, Bellman Backup & Q-Learning",
  ],
  SWE250: [
    "Microservices C4 Architecture & RabbitMQ Event Bus Patterns",
    "Sprint Backlog Gherkin Acceptance Criteria & Story Sizing",
    "Contract Testing, CI/CD Pipelines & Canary Rollbacks",
  ],
  ENG105: [
    "IEEE Citation Rigor & Technical Abstract Conciseness",
    "Distributed Consensus Whitepaper Structure & Peer Critique",
  ],
};

function addMinutes(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m + mins;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export function computeSubjectWeights(
  subjects: Subject[],
  assignments: Assignment[],
  strategy: TimetableConfig["strategy"]
): Array<{ subject: Subject; percent: number }> {
  const active = subjects.slice(0, 4);
  if (active.length === 0) return [];

  const scores = active.map((subj) => {
    const pendingCount = assignments.filter(
      (a) => a.subjectCode === subj.code && a.status !== "completed"
    ).length;
    const masteryPct =
      subj.totalUnits > 0 ? subj.completedUnits / subj.totalUnits : 0.5;

    if (strategy === "proximity") {
      return Math.max(10, 45 - subj.daysRemaining) + pendingCount * 8;
    }
    if (strategy === "difficulty") {
      return subj.difficulty * 10 + subj.credits * 4 + (1 - masteryPct) * 20;
    }
    // spaced repetition default
    return (1 - masteryPct) * 30 + subj.difficulty * 5 + pendingCount * 6 + 15;
  });

  const sum = scores.reduce((acc, v) => acc + v, 0) || 1;
  const rawPercents = scores.map((s) => Math.round((s / sum) * 100));
  const diff = 100 - rawPercents.reduce((a, b) => a + b, 0);
  if (rawPercents.length > 0) {
    rawPercents[0] += diff;
  }

  return active.map((subject, idx) => ({
    subject,
    percent: rawPercents[idx],
  }));
}

export function generateWeeklyTimetable(
  subjects: Subject[],
  assignments: Assignment[],
  config: TimetableConfig
): StudyBlock[] {
  const days: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const blocks: StudyBlock[] = [];
  const pool = subjects.length > 0 ? subjects : [];
  if (pool.length === 0) return blocks;

  // Order subjects by selected strategy priority
  const weighted = computeSubjectWeights(pool, assignments, config.strategy);
  const orderedSubjects =
    weighted.length > 0
      ? [...weighted].sort((a, b) => b.percent - a.percent).map((w) => w.subject)
      : pool;

  const blockDuration = config.breakMode === "pomodoro" ? 60 : 90;
  const breakDuration = config.breakMode === "pomodoro" ? 10 : 15;

  days.forEach((dayKey, dayIdx) => {
    const isWeekend = dayKey === "sat" || dayKey === "sun";
    const targetHours = isWeekend
      ? config.weekendRecovery
        ? Math.min(2, config.dailyHours)
        : config.dailyHours
      : config.weekdayIntensity
      ? config.dailyHours
      : Math.max(2, config.dailyHours - 1);

    const totalMinutes = Math.round(targetHours * 60);
    let remainingMinutes = totalMinutes;
    let cursorTime = isWeekend ? "10:00" : "08:30";
    let slotIdx = 0;

    while (remainingMinutes >= 45 && slotIdx < 5) {
      const subj = orderedSubjects[(dayIdx + slotIdx) % orderedSubjects.length];
      const dur = Math.min(blockDuration, remainingMinutes);
      const endTime = addMinutes(cursorTime, dur);
      const visuals = SUBJECT_VISUALS[subj.code] ?? {
        colorKey: (["blue", "purple", "amber", "emerald"] as const)[
          slotIdx % 4
        ],
        icon: "menu_book",
      };
      const topics = TOPIC_LIBRARY[subj.code] ?? [
        `${subj.name} Core Synthesis & Problem Solving`,
      ];
      const topic = topics[(dayIdx + slotIdx) % topics.length];
      const relatedPending = assignments.find(
        (a) => a.subjectCode === subj.code && a.status !== "completed"
      );

      const leitnerBox =
        config.strategy === "spaced"
          ? `Leitner Box ${((dayIdx + slotIdx) % 3) + 1}`
          : config.strategy === "proximity"
          ? `Exam T-${subj.daysRemaining}d`
          : `Difficulty ${subj.difficulty}/5`;

      blocks.push({
        id: `${dayKey}-${slotIdx}-${subj.code}`,
        dayKey,
        startTime: cursorTime,
        endTime,
        subjectCode: subj.code,
        subjectTitle: `${subj.code}: ${subj.name.split("&")[0].trim()}`,
        blockLabel:
          dur >= 90
            ? "90 Min Block"
            : dur >= 60
            ? "60 Min Synthesis"
            : `${dur} Min Drill`,
        leitnerBox,
        topic: `Topic: ${topic}`,
        metaLeft: relatedPending
          ? `Due: ${relatedPending.dueLabel}`
          : `Mastery: ${Math.round(
              (subj.completedUnits / Math.max(1, subj.totalUnits)) * 100
            )}%`,
        metaRight:
          subj.daysRemaining <= 18
            ? "Exam Weight: Heavy"
            : `Credits: ${subj.credits}.0`,
        colorKey: visuals.colorKey,
        icon: visuals.icon,
        completed: false,
      });

      remainingMinutes -= dur;
      cursorTime = endTime;

      if (slotIdx === 0 && remainingMinutes >= 45) {
        const breakEnd = addMinutes(cursorTime, breakDuration);
        blocks.push({
          id: `${dayKey}-break-${slotIdx}`,
          dayKey,
          startTime: cursorTime,
          endTime: breakEnd,
          isBreak: true,
          breakType: "recovery",
          breakTitle: "Cognitive Decompression Window",
          breakDuration: `${breakDuration} Min Recovery`,
          breakTip: "Tip: 20-20-20 eye rest & hydration reset",
          completed: false,
        });
        cursorTime = breakEnd;
      } else if (slotIdx === 1) {
        cursorTime = "14:00";
      } else {
        cursorTime = addMinutes(cursorTime, 30);
      }

      slotIdx++;
    }

    blocks.push({
      id: `${dayKey}-winddown`,
      dayKey,
      startTime: "20:00",
      endTime: "20:30",
      isBreak: true,
      breakType: "winddown",
      breakTitle: "Evening Review & Algorithm Feedback",
      breakDuration: "30 Min",
      breakTip:
        "Auto-evaluates difficulty ratings to recalculate next day's slots",
      completed: false,
    });
  });

  return blocks;
}

export function generateICS(
  calendarName: string,
  events: Array<{
    uid: string;
    summary: string;
    description: string;
    dateStr: string;
    startTime?: string;
    endTime?: string;
  }>
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SmartStudy AI//Academic OS//EN",
    `X-WR-CALNAME:${calendarName}`,
  ];

  events.forEach((ev) => {
    const cleanDate = ev.dateStr.replace(/-/g, "");
    const start = (ev.startTime ?? "09:00").replace(":", "") + "00";
    const end = (ev.endTime ?? "10:30").replace(":", "") + "00";
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${ev.uid}@smartstudy.ai`);
    lines.push(`DTSTART:${cleanDate}T${start}`);
    lines.push(`DTEND:${cleanDate}T${end}`);
    lines.push(`SUMMARY:${ev.summary.replace(/\n/g, " ")}`);
    lines.push(`DESCRIPTION:${ev.description.replace(/\n/g, " ")}`);
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/calendar"
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
