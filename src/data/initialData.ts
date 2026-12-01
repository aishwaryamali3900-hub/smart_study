import {
  Assignment,
  DayKey,
  Flashcard,
  ResourceDoc,
  RevisionSlot,
  StudyBlock,
  Subject,
  TimetableConfig,
} from "../types/academic";

export const BRAND_LOGO_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrBRLlnMx64DgQdaFI1eybN23Jx-Pnu4xXtHDt2G2_i9ZG1DpvRtxjvtMs-OammVdbyqOSAaHXueJAnDEo6GQFB3As0hBSDgA0c3j5laLwc66ixC_h0WxDMig_d4mW_eU8Lz5gy82YsDiuqTYGVLMsA7kLZSwfllks-EH1yKyUwOKtbHqDDwIaXX6-ddpHSdX9uLCJynATe8iVHTYizS5pCR6pbCC0HKtjF1YKo-3-8";

export const USER_AVATAR_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCghMk9kQc8m7U1RRBj110xmlWI8RN56QVmR4AZmdvSQsM7Y7kfP9T__5ODdouAsycWzCjGkMmuicIRNUaRQiymSyPXh3bq_y5CFZKDdm6HKj2c6qqZdyChw9_g8iX1wve2f-4Lu72-mtXQveMeRA-yYuUIAFjQV0DNiXuQaYJmzjVNO1OcJsNt9SwRWRcAZAbAN8hC-AXe6YmTl9XeqHXCpppK_mpHUUvnO2WNoY0";

export const DAY_META: Array<{ key: DayKey; short: string; date: string; full: string }> = [
  { key: "mon", short: "Mon", date: "Oct 20", full: "Monday, October 20" },
  { key: "tue", short: "Tue", date: "Oct 21", full: "Tuesday, October 21" },
  { key: "wed", short: "Wed", date: "Oct 22", full: "Wednesday, October 22" },
  { key: "thu", short: "Thu", date: "Oct 23", full: "Thursday, October 23" },
  { key: "fri", short: "Fri", date: "Oct 24", full: "Friday, October 24" },
  { key: "sat", short: "Sat", date: "Oct 25", full: "Saturday, October 25" },
  { key: "sun", short: "Sun", date: "Oct 26", full: "Sunday, October 26" },
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    code: "CS301",
    name: "Advanced Data Structures & Algorithms",
    instructor: "Prof. Dr. Aris Thorne",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA6db-dX8BeraLioaY6xdQkwBgpxmIXX9Wl5eJbq18GffpfpN9eT6wi4C9diBz3E8vzwqRxDsNMrZfH0GagTavrSk76BXNDIJsX5Kjq_dswfhlaZkzglzzXeMp-daLJffEB-VtLJO7GdWvikj-LdtxEzw8vmq3aJTq_hDXANFom16NU2M3go4ITSTqjKWqnd8faoIirdAL86YZaQWzG4lTSzu-HAT-otUNvnpRSTmM",
    department: "CS",
    departmentLabel: "Dept. of Computer Science & AI",
    credits: 4,
    targetGrade: "A",
    completedUnits: 5,
    totalUnits: 6,
    examDate: "2025-11-14",
    daysRemaining: 14,
    difficulty: 5,
    semester: "fall25",
    colorKey: "blue",
    units: [
      { id: "cs301-1", title: "Unit 1: Asymptotic & Amortized Analysis", topics: "Aggregate, Accounting, Potential Method", completed: true, mastery: 94 },
      { id: "cs301-2", title: "Unit 2: Balanced Binary Search Trees", topics: "AVL Rotations, Red-Black Tree Invariants", completed: true, mastery: 92 },
      { id: "cs301-3", title: "Unit 3: B-Trees & Disk-Backed Indexing", topics: "B+ Tree Splits, Buffer Pool Latching", completed: true, mastery: 81 },
      { id: "cs301-4", title: "Unit 4: Priority Queues & Fibonacci Heaps", topics: "Cascading Cuts, Decrease-Key Bounds", completed: true, mastery: 79 },
      { id: "cs301-5", title: "Unit 5: Dynamic Graph Connectivity", topics: "Union-Find Path Compression, Euler Tour Trees", completed: true, mastery: 76 },
      { id: "cs301-6", title: "Unit 6: String Matching & Suffix Automata", topics: "KMP Prefix Function, Suffix Arrays, LCP", completed: false, mastery: 42 },
    ],
  },
  {
    code: "MAT210",
    name: "Discrete Mathematics & Logic",
    instructor: "Prof. Elena Rostova",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAXP5Y5EuJsgdBgQFvtjK9cmQ4DJm7XD3hOyVMCoBiZTRmA0-n0VRfCunIA_KApTIQnFZ0OBbGJG-1kNagH47nHHjfkaEDSkHW5w35XxvMoyXV4znohG2IpMS1h4mLjZAIEklbua3LfkXedFtnP2ZRbaLcHyh_ZenuPZAaM1glcDgZ2iab9iOpGXXNKuB5Ha5NAJJJwpHJWbaaAcbQuFo7jr8VlKU2_m-2upB0uPrA",
    department: "Math",
    departmentLabel: "Dept. of Mathematics & Combinatorics",
    credits: 3,
    targetGrade: "A",
    completedUnits: 3,
    totalUnits: 5,
    examDate: "2025-11-18",
    daysRemaining: 18,
    difficulty: 4,
    semester: "fall25",
    colorKey: "purple",
    units: [
      { id: "mat210-1", title: "Unit 1: Propositional & Predicate Logic", topics: "Natural Deduction, Quantifier Scoping", completed: true, mastery: 91 },
      { id: "mat210-2", title: "Unit 2: Structural Induction & Recurrences", topics: "Strong Induction, Generating Functions", completed: true, mastery: 85 },
      { id: "mat210-3", title: "Unit 3: Eulerian Paths & Planar Graphs", topics: "Fleury's Algorithm, Kuratowski's Theorem", completed: true, mastery: 78 },
      { id: "mat210-4", title: "Unit 4: Graph Coloring & Chromatic Bounds", topics: "Brooks' Theorem, Chromatic Polynomials", completed: false, mastery: 64 },
      { id: "mat210-5", title: "Unit 5: Discrete Probability & Markov Chains", topics: "Expectation Linearity, Chernoff Bounds", completed: false, mastery: 52 },
    ],
  },
  {
    code: "PHY102",
    name: "Electromagnetism & Applied Optics",
    instructor: "Prof. Marcus Vance",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA1gfpT9uD8zN27oLprvSnlDsxPTbuPf12wzonMEGKcJZzK3BZ11vESwE4RdY7dvh3I93RgSDURKfpaauiuadPc6ZLdsi3XHEWIq7dzlU49pbkAt6Fw37HQkKw05zzTgC_L1nQ49UVLO6XyCAOZQ24nNhrNUWhNLHoiC4tVFCYLTZ7ZBt1R6rIz68qtRYBRRVomZkRa0r9HraOEzev2oGhpb4NwhTQMAHriMmwFRb0",
    department: "Physics",
    departmentLabel: "Dept. of Applied Physics",
    credits: 4,
    targetGrade: "B+",
    completedUnits: 2,
    totalUnits: 6,
    examDate: "2025-11-22",
    daysRemaining: 22,
    difficulty: 4,
    semester: "fall25",
    colorKey: "amber",
    units: [
      { id: "phy102-1", title: "Unit 1: Electrostatics & Gauss's Law", topics: "Flux Symmetry, Cylindrical & Spherical Boundaries", completed: true, mastery: 74 },
      { id: "phy102-2", title: "Unit 2: Magnetostatics & Biot-Savart", topics: "Ampere's Law, Vector Potential", completed: true, mastery: 68 },
      { id: "phy102-3", title: "Unit 3: Faraday Induction & Maxwell Equations", topics: "Displacement Current, FDTD Waveguides", completed: false, mastery: 54 },
      { id: "phy102-4", title: "Unit 4: Oscillatory Motion & Damped Systems", topics: "RLC Resonance, Damped Pendulum Simulation", completed: false, mastery: 45 },
      { id: "phy102-5", title: "Unit 5: Electromagnetic Wave Propagation", topics: "Poynting Vector, Fresnel Reflection", completed: false, mastery: 30 },
      { id: "phy102-6", title: "Unit 6: Diffraction & Interferometry", topics: "Fraunhofer Diffraction, Michelson Optics", completed: false, mastery: 20 },
    ],
  },
  {
    code: "SWE250",
    name: "Software Engineering & Agile Architecture",
    instructor: "Prof. Sarah Jenkins",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDl9f8au_wRYtjGT4zJadyTGrOoQKiX3ZY42666fbggU-JJsdr8OplG_iGqZ7_Ez3xRz5qLBORdlrjmy79AAOHxU4G1BAJwOfh5S8Z79QqnzfEQSKC8uXGZopzaREraubmtrESS0zTGfbWQfwNpZ3mzXaaRJmbwH5zJD-VgnaJf6ae3xh7uc-Qlpgl-sEJ_T-KeAd8JKOfIXHwRgL0vgXML9qhNNnDITo9Bk7DiJHU",
    department: "CS",
    departmentLabel: "Software Systems Institute",
    credits: 3,
    targetGrade: "A+",
    completedUnits: 4,
    totalUnits: 5,
    examDate: "2025-11-28",
    daysRemaining: 28,
    difficulty: 3,
    semester: "fall25",
    colorKey: "emerald",
    units: [
      { id: "swe250-1", title: "Unit 1: C4 Architecture & Domain Modeling", topics: "Bounded Contexts, Event-Driven Microservices", completed: true, mastery: 96 },
      { id: "swe250-2", title: "Unit 2: Agile Sprint Planning & Estimation", topics: "Story Points, Gherkin Acceptance Criteria", completed: true, mastery: 92 },
      { id: "swe250-3", title: "Unit 3: Automated Testing & CI/CD Pipelines", topics: "Property Testing, Contract Verification", completed: true, mastery: 88 },
      { id: "swe250-4", title: "Unit 4: Distributed Messaging & RabbitMQ", topics: "Dead Letter Exchanges, Idempotent Consumers", completed: true, mastery: 84 },
      { id: "swe250-5", title: "Unit 5: Observability & Incident Postmortems", topics: "OpenTelemetry Tracing, SLO Error Budgets", completed: false, mastery: 65 },
    ],
  },
  {
    code: "AI401",
    name: "Introduction to Artificial Intelligence",
    instructor: "Prof. Kenji Sato",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuApAvFepycnurN2FPlrXJ6PHVEl3CzayXVg6zL8K3dnVZofXqF654Q01-cUFBWJVqqLnt5ueaxpIT734n-bH4IfaINWhat9pGOQJbWI1TRDG-AY7ZQ2oPYLE_LpVL6QOk8acoHTquemuJRD8u3qGlQODFeDyakI21C2d-NIMD0zb0qKG2w4xlOIwmGbD-HJV7uoC9o1CmFRLa1Z6UyyiBoIak7k5OmDfH3VDOzAEWg",
    department: "CS",
    departmentLabel: "Cognitive Science & Neural Computing",
    credits: 4,
    targetGrade: "A",
    completedUnits: 3,
    totalUnits: 6,
    examDate: "2025-12-02",
    daysRemaining: 32,
    difficulty: 5,
    semester: "fall25",
    colorKey: "emerald",
    units: [
      { id: "ai401-1", title: "Unit 1: Heuristic Search & Adversarial Games", topics: "A* Admissibility, Alpha-Beta Pruning", completed: true, mastery: 90 },
      { id: "ai401-2", title: "Unit 2: Linear Models & Vectorized Gradient Descent", topics: "Logistic Loss, ROC-AUC Validation", completed: true, mastery: 95 },
      { id: "ai401-3", title: "Unit 3: Optimizers: Adam, RMSProp & Momentum", topics: "Bias Correction, Adaptive Learning Rates", completed: true, mastery: 89 },
      { id: "ai401-4", title: "Unit 4: Probabilistic Graphical Models", topics: "Bayes Nets, Variable Elimination", completed: false, mastery: 58 },
      { id: "ai401-5", title: "Unit 5: Markov Decision Processes & RL", topics: "Bellman Optimality, Q-Learning", completed: false, mastery: 44 },
      { id: "ai401-6", title: "Unit 6: Deep Representation & Attention", topics: "Backprop Through Time, Self-Attention", completed: false, mastery: 38 },
    ],
  },
  {
    code: "ENG105",
    name: "Technical & Scholarly Communications",
    instructor: "Prof. Claire Adams",
    instructorAvatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDtwdysZ8Wvah1sYibmEAaUe3ehKNoeiWFcyhwz8-MbPp3T1ImpzzYgrswBqn8JoBUDipymx0q7efKC3WU6e0D6xgkOhTRXf-9UXo2kfrQCW_5Uhu3UpIK9uRkk5KZWEVw_c1nnj0avg3JkcmCQPRaO6JMWYducsuS0RTFHdGfpeLZg3CLtSqRyx-DWY1l18czIy6jKYFzuVbyArNEB3sp87ArEP7gvaIBTevZ_Djo",
    department: "Humanities",
    departmentLabel: "Dept. of English & Research Writing",
    credits: 2,
    targetGrade: "A",
    completedUnits: 4,
    totalUnits: 4,
    examDate: "2025-12-06",
    daysRemaining: 36,
    difficulty: 2,
    semester: "fall25",
    colorKey: "indigo",
    units: [
      { id: "eng105-1", title: "Unit 1: IEEE Citation & Technical Clarity", topics: "Abstract Structure, Concise Active Voice", completed: true, mastery: 96 },
      { id: "eng105-2", title: "Unit 2: Peer Review & Methodological Critique", topics: "Evaluating Empirical Validity", completed: true, mastery: 95 },
      { id: "eng105-3", title: "Unit 3: Systems Architecture Whitepapers", topics: "Trade-off Matrices, Consensus Framing", completed: true, mastery: 88 },
      { id: "eng105-4", title: "Unit 4: Oral Technical Defense & Posters", topics: "Visual Hierarchy for Data Figures", completed: true, mastery: 85 },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: "1",
    title: "Balanced B-Tree Indexer Implementation",
    subjectCode: "CS301",
    urgency: "CRITICAL",
    status: "pending",
    progress: 80,
    weight: 15,
    estimatedHours: 6,
    dueDate: "2025-10-24",
    dueTime: "23:59",
    dueLabel: "Tomorrow, 11:59 PM",
    dateDisplay: "Oct 24, 2025",
    notes:
      "Implement disk-backed B+ tree variant with split/merge node algorithms and concurrent lock latches. Includes Google Benchmark suites.",
  },
  {
    id: "2",
    title: "Graph Theory & Eulerian Paths Problem Set",
    subjectCode: "MAT210",
    urgency: "MEDIUM",
    status: "pending",
    progress: 10,
    weight: 10,
    estimatedHours: 4,
    dueDate: "2025-10-26",
    dueTime: "17:00",
    dueLabel: "Friday, 5:00 PM",
    dateDisplay: "Oct 26, 2025",
    notes:
      "Rigorous inductive proofs of Fleury's Algorithm and bridge detection invariants. LaTeX format submission required on Gradescope.",
  },
  {
    id: "3",
    title: "Maxwell Equations Numerical Lab Report",
    subjectCode: "PHY102",
    urgency: "MEDIUM",
    status: "in-progress",
    progress: 60,
    weight: 12,
    estimatedHours: 5,
    dueDate: "2025-10-28",
    dueTime: "23:59",
    dueLabel: "Sunday, 11:59 PM",
    dateDisplay: "In 5 days",
    notes:
      "FDTD Python simulations computing boundary condition fields in dielectric waveguides. Graphs rendered in Matplotlib.",
  },
  {
    id: "4",
    title: "Sprint Backlog & Jira User Stories",
    subjectCode: "SWE250",
    urgency: "LOW",
    status: "pending",
    progress: 25,
    weight: 8,
    estimatedHours: 3,
    dueDate: "2025-11-01",
    dueTime: "12:00",
    dueLabel: "Next Wed, 12:00 PM",
    dateDisplay: "Nov 1, 2025",
    notes:
      "Refine epics, acceptance criteria with Gherkin scenarios (Given-When-Then), and story point sizing for Sprint 3.",
  },
  {
    id: "5",
    title: "Amortized Complexity Analysis Online Quiz",
    subjectCode: "CS301",
    urgency: "LOW",
    status: "in-progress",
    progress: 45,
    weight: 5,
    estimatedHours: 2,
    dueDate: "2025-11-02",
    dueTime: "23:59",
    dueLabel: "In 9 days",
    dateDisplay: "Nov 2, 2025",
    notes:
      "Potential method and aggregate accounting calculations for dynamic resizing arrays and splay trees.",
  },
  {
    id: "6",
    title: "Perceptron & Logistic Regression Notebook",
    subjectCode: "AI401",
    urgency: "LOW",
    status: "completed",
    progress: 100,
    weight: 10,
    estimatedHours: 4,
    dueDate: "2025-10-18",
    dueTime: "23:59",
    dueLabel: "Submitted 2 days ago",
    dateDisplay: "Oct 18, 2025",
    notes:
      "Vectorized gradient descent implementations from scratch using pure NumPy with ROC-AUC curve validations.",
    grade: "Grade: 98/100 (A+)",
    feedback: "Feedback: Flawless convergence plot",
  },
  {
    id: "7",
    title: "Peer Review Memo on Whitepaper",
    subjectCode: "ENG105",
    urgency: "LOW",
    status: "completed",
    progress: 100,
    weight: 5,
    estimatedHours: 2,
    dueDate: "2025-10-16",
    dueTime: "17:00",
    dueLabel: "Submitted 4 days ago",
    dateDisplay: "Oct 16, 2025",
    notes:
      "Constructive critique of quantum encryption whitepaper, focusing on technical clarity and IEEE citation standards.",
    grade: "Grade: 95/100",
    feedback: "Submitted via Canvas",
  },
  {
    id: "8",
    title: "Microservices C4 Architecture Blueprint",
    subjectCode: "SWE250",
    urgency: "LOW",
    status: "completed",
    progress: 100,
    weight: 5,
    estimatedHours: 3,
    dueDate: "2025-10-15",
    dueTime: "23:59",
    dueLabel: "Awaiting Grading",
    dateDisplay: "Oct 15, 2025",
    notes:
      "Context and Container level diagrams modeling asynchronous event bus integration with RabbitMQ.",
    grade: "Grading in Progress",
    feedback: "Turned in on-time",
  },
];

export const INITIAL_REVISION_SLOTS: RevisionSlot[] = [
  {
    id: "rev-1",
    timeRange: "09:00 - 10:30 AM",
    subjectCode: "CS301",
    title: "Data Structures: AVL Trees & Rotations",
    subtitle: "Recall Score: 92% • 18 Practice Problems verified",
    status: "completed",
    notes: "Verify LL, RR, LR, RL double rotation height-balance updates in O(1) per rotation.",
  },
  {
    id: "rev-2",
    timeRange: "02:00 - 03:30 PM (NOW)",
    subjectCode: "MAT210",
    title: "Discrete Mathematics: Graph Chromatic Numbers",
    subtitle: "Active Recall Deck (24 Cards)",
    status: "active",
    deckCards: 24,
    notes: "Focus on Brooks' Theorem edge cases (complete graphs Kn and odd cycles C2k+1) and bipartite 2-colorability proofs.",
  },
  {
    id: "rev-3",
    timeRange: "05:00 - 06:15 PM",
    subjectCode: "PHY102",
    title: "Electromagnetism: Gauss's Law & Flux Symmetry",
    subtitle: "Key focus: Cylindrical boundary integrals • Formula flashcards",
    status: "upcoming",
    notes: "Review Gaussian pillbox vs coaxial cylinder charge enclosure r < R and r > R derivations.",
  },
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: "fc-1",
    subjectCode: "CS301",
    subjectLabel: "Subject: CS301 (Data Structures)",
    question: "What is the maximum height of an AVL tree with n nodes?",
    answer: "≈ 1.44 · log₂(n + 2) − 0.328 (Strict bound: O(log n))",
    hint: "Answer verified by Cormen • Derived from Fibonacci tree N(h) = F(h+3) - 1",
    box: 2,
  },
  {
    id: "fc-2",
    subjectCode: "MAT210",
    subjectLabel: "Subject: MAT210 (Discrete Math)",
    question: "When does a connected graph G admit an Eulerian circuit?",
    answer: "If and only if every vertex in G has an even degree.",
    hint: "Euler's Theorem • An Eulerian trail (not closed) allows exactly 0 or 2 odd-degree vertices.",
    box: 3,
  },
  {
    id: "fc-3",
    subjectCode: "PHY102",
    subjectLabel: "Subject: PHY102 (Electromagnetism)",
    question: "What is the electric field E(r) inside a uniformly charged solid non-conducting sphere of radius R?",
    answer: "E(r) = (ρ · r) / (3ε₀) = (Q · r) / (4πε₀ R³) radially outward",
    hint: "Gauss's Law • Enclosed charge scales as (r/R)³ while surface area scales as r².",
    box: 1,
  },
  {
    id: "fc-4",
    subjectCode: "AI401",
    subjectLabel: "Subject: AI401 (Machine Learning)",
    question: "Why does the Adam optimizer apply bias correction m̂ₜ = mₜ / (1 − β₁ᵗ)?",
    answer: "To counteract the zero-initialization bias of first and second moment estimates during early steps.",
    hint: "Without bias correction, m₁ and v₁ are pulled sharply toward 0 when β₁, β₂ are near 1.",
    box: 2,
  },
];

export const INITIAL_TIMETABLE_CONFIG: TimetableConfig = {
  dailyHours: 4.5,
  strategy: "spaced",
  breakMode: "pomodoro",
  weekdayIntensity: true,
  weekendRecovery: true,
  compactMode: false,
};

export const INITIAL_STUDY_BLOCKS: StudyBlock[] = [
  // Monday Oct 20 (matches Smart_Automated_Timetable_Generator.html)
  {
    id: "mon-1",
    dayKey: "mon",
    startTime: "08:30",
    endTime: "10:00",
    subjectCode: "CS301",
    subjectTitle: "CS301: Data Structures",
    blockLabel: "90 Min Block",
    leitnerBox: "Leitner Box 2",
    topic: "Topic: Red-Black Trees, AVL Self-Balancing Invariants & Deletion Proofs",
    metaLeft: "Pre-quiz recall: 78%",
    metaRight: "Exam Weight: Heavy",
    colorKey: "blue",
    icon: "account_tree",
    completed: false,
  },
  {
    id: "mon-break-1",
    dayKey: "mon",
    startTime: "10:00",
    endTime: "10:15",
    isBreak: true,
    breakType: "recovery",
    breakTitle: "Cognitive Decompression Window",
    breakDuration: "15 Min Recovery",
    breakTip: "Tip: 20-20-20 eye rest & hydration reset",
    completed: false,
  },
  {
    id: "mon-2",
    dayKey: "mon",
    startTime: "10:15",
    endTime: "11:45",
    subjectCode: "MAT210",
    subjectTitle: "MAT210: Discrete Mathematics",
    blockLabel: "90 Min Block",
    leitnerBox: "Leitner Box 3",
    topic: "Topic: Graph Theory, Eulerian Paths & Hamiltonian Cycles Induction",
    metaLeft: "Confidence: 91% (High Stability)",
    metaRight: "Interval: +7 Days",
    colorKey: "purple",
    icon: "functions",
    completed: false,
  },
  {
    id: "mon-3",
    dayKey: "mon",
    startTime: "14:00",
    endTime: "15:30",
    subjectCode: "PHY102",
    subjectTitle: "PHY102: Physics Lab",
    blockLabel: "90 Min Block",
    leitnerBox: "Leitner Box 1",
    topic: "Topic: Oscillatory Motion & Damped Pendulums Simulation Writeup",
    metaLeft: "Due in 48h (Report Draft)",
    metaRight: "3 Data Sheets attached",
    colorKey: "amber",
    icon: "science",
    completed: false,
  },
  {
    id: "mon-4",
    dayKey: "mon",
    startTime: "16:30",
    endTime: "17:30",
    subjectCode: "AI401",
    subjectTitle: "AI401: Machine Learning",
    blockLabel: "60 Min Synthesis",
    leitnerBox: "Leitner Box 2",
    topic: "Topic: Gradient Descent Optimizers: Adam vs RMSProp Mathematics",
    metaLeft: "PyTorch Notebook Sync",
    metaRight: "Quiz accuracy: 89%",
    colorKey: "emerald",
    icon: "memory",
    completed: false,
  },
  {
    id: "mon-winddown",
    dayKey: "mon",
    startTime: "20:00",
    endTime: "20:30",
    isBreak: true,
    breakType: "winddown",
    breakTitle: "Evening Review & Algorithm Feedback",
    breakDuration: "30 Min",
    breakTip: "Auto-evaluates difficulty ratings to recalculate Tuesday's slots",
    completed: false,
  },
];

export const INITIAL_RESOURCE_DOCS: ResourceDoc[] = [
  {
    id: "doc-1",
    title: "Algorithms_v4_Sedgewick.pdf",
    subtitle: "Ch. 3 Balanced Search Trees",
    subjectCode: "CS301",
    type: "pdf",
    updatedAt: "Updated 2h ago",
    repoPath: "docs/cs301/Algorithms_v4_Ch3_Balanced_Trees.md",
    content: `# Ch. 3 Balanced Search Trees — Study Summary

## 1. AVL Tree Height Invariant
For every node v in an AVL tree, the heights of its left and right subtrees differ by at most 1:
  |height(v.left) - height(v.right)| <= 1

Minimum nodes N(h) for height h satisfies N(h) = 1 + N(h-1) + N(h-2) = F(h+3) - 1.
Therefore h < 1.44 * log2(n + 2) - 0.328.

## 2. Red-Black Tree Invariants (2-3 Tree Isomorphism)
1. Every node is either red or black; root and NIL leaves are black.
2. No two red nodes are adjacent (a red node cannot have a red parent).
3. Every simple path from any node to a descendant NIL leaf contains the same number of black nodes (black-height bh).

## 3. B+ Tree Split / Merge Thresholds
For order M:
- Internal keys: ceil(M/2) - 1 to M - 1
- Leaf records: floor(M/2) to M - 1
- Concurrent latch crabbing releases parent latch once child is safe (not full on insert, > half-full on delete).`,
  },
  {
    id: "doc-2",
    title: "avl_tree_balancer.py",
    subtitle: "Self-balancing Python Test Suite",
    subjectCode: "CS301",
    type: "code",
    language: "python",
    updatedAt: "Updated 2h ago",
    repoPath: "src/cs301/avl_tree_balancer.py",
    content: `class AVLNode:
    def __init__(self, key: int):
        self.key = key
        self.left: AVLNode | None = None
        self.right: AVLNode | None = None
        self.height: int = 1


def height(node: AVLNode | None) -> int:
    return node.height if node else 0


def balance_factor(node: AVLNode | None) -> int:
    return height(node.left) - height(node.right) if node else 0


def rotate_right(y: AVLNode) -> AVLNode:
    x = y.left
    assert x is not None
    t2 = x.right
    x.right = y
    y.left = t2
    y.height = 1 + max(height(y.left), height(y.right))
    x.height = 1 + max(height(x.left), height(x.right))
    return x


def rotate_left(x: AVLNode) -> AVLNode:
    y = x.right
    assert y is not None
    t2 = y.left
    y.left = x
    x.right = t2
    x.height = 1 + max(height(x.left), height(x.right))
    y.height = 1 + max(height(y.left), height(y.right))
    return y


def insert(node: AVLNode | None, key: int) -> AVLNode:
    if node is None:
        return AVLNode(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node

    node.height = 1 + max(height(node.left), height(node.right))
    bf = balance_factor(node)

    # Left-Left & Left-Right
    if bf > 1 and node.left is not None:
        if key > node.left.key:
            node.left = rotate_left(node.left)
        return rotate_right(node)

    # Right-Right & Right-Left
    if bf < -1 and node.right is not None:
        if key < node.right.key:
            node.right = rotate_right(node.right)
        return rotate_left(node)

    return node`,
  },
  {
    id: "doc-3",
    title: "graph_chromatic_proofs.md",
    subtitle: "MAT210 Brooks' Theorem & Induction",
    subjectCode: "MAT210",
    type: "notes",
    updatedAt: "Updated yesterday",
    repoPath: "notes/mat210/graph_chromatic_proofs.md",
    content: `# Graph Coloring & Chromatic Number χ(G)

## Brooks' Theorem
For any connected undirected graph G with maximum degree Δ(G):
  χ(G) <= Δ(G)
unless G is a complete graph K_n or an odd cycle C_{2k+1}, in which case χ(G) = Δ(G) + 1.

## Greedy Coloring Ordering
Order vertices v_1, ..., v_n such that each v_i (except v_1) has at least one neighbor after it in a spanning tree BFS reverse order. Then every vertex has at most Δ - 1 already-colored neighbors when colored (except possibly the root if non-adjacent neighbors can share a color).

## Exam Checklist
- Verify base case (n = 3) for Eulerian circuit induction.
- Prove a graph is bipartite iff it contains no odd-length cycle.`,
  },
  {
    id: "doc-4",
    title: "maxwell_fdtd_waveguide.py",
    subtitle: "PHY102 1D FDTD Dielectric Simulation",
    subjectCode: "PHY102",
    type: "code",
    language: "python",
    updatedAt: "Updated 3d ago",
    repoPath: "labs/phy102/maxwell_fdtd_waveguide.py",
    content: `import numpy as np

# 1D Yee-grid FDTD update for E_z and H_y in dielectric medium
NZ = 200
STEPS = 450
imp0 = 377.0

ez = np.zeros(NZ)
hy = np.zeros(NZ)
eps_r = np.ones(NZ)
eps_r[100:] = 2.25  # Dielectric slab boundary at index 100

for t in range(STEPS):
    # Update magnetic field H_y
    hy[:-1] += (ez[1:] - ez[:-1]) / imp0
    # Update electric field E_z with relative permittivity
    ez[1:] += (hy[1:] - hy[:-1]) * imp0 / eps_r[1:]
    # Gaussian pulse source at z = 25
    ez[25] += np.exp(-0.5 * ((t - 30.0) / 8.0) ** 2)`,
  },
  {
    id: "doc-5",
    title: "adam_vs_rmsprop.py",
    subtitle: "AI401 Vectorized Optimizer Benchmark",
    subjectCode: "AI401",
    type: "code",
    language: "python",
    updatedAt: "Updated 4d ago",
    repoPath: "notebooks/ai401/adam_vs_rmsprop.py",
    content: `import numpy as np

def adam_step(params, grads, m, v, t, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8):
    m = b1 * m + (1.0 - b1) * grads
    v = b2 * v + (1.0 - b2) * (grads ** 2)
    m_hat = m / (1.0 - b1 ** t)
    v_hat = v / (1.0 - b2 ** t)
    params = params - lr * m_hat / (np.sqrt(v_hat) + eps)
    return params, m, v`,
  },
];
