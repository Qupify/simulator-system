export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
  const data: unknown = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== "/api/auth/join" && path !== "/api/health") {
    window.dispatchEvent(new Event("lp7:unauthorized"));
  }
  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : "Request failed.";
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export type Trainee = { id: string; name: string; role?: "sales_agent" | "admin"; roleLabel?: string };

export type Level = "Foundation" | "Core" | "Advanced";

export type Dashboard = {
  trainee: Trainee;
  lessonsCompleted: number;
  lessonsTotal: number;
  quizzesTaken: number;
  quizAverage: number | null;
  simulationsCompleted: number;
  simulationAverage: number | null;
  modules: {
    id: string;
    title: string;
    level: Level;
    summary: string;
    lessonCount: number;
    lessonsDone: number;
    minutes: number;
    quizBest: number | null;
    quizTotal: number;
  }[];
  recentSimulations: {
    id: string;
    scenarioId: string;
    title: string;
    status: string;
    overall: number | null;
    source: string | null;
    startedAt: string;
  }[];
  next:
    | { kind: "lesson"; moduleId: string; moduleTitle: string; lessonId: string; lessonTitle: string }
    | { kind: "quiz"; moduleId: string; moduleTitle: string }
    | null;
};

export type ModuleDetail = {
  module: {
    id: string;
    title: string;
    summary: string;
    level: Level;
    practice: string;
    lessons: {
      id: string;
      title: string;
      minutes: number;
      objective: string;
      steps: { title: string; detail: string }[];
      tips: string[];
      completed: boolean;
    }[];
    quiz: { id: string; prompt: string; choices: string[] }[];
    quizBest: { score: number; total: number } | null;
    quizAttempts: number;
    practiceMissions: { id: string; title: string; area: string; areaLabel: string; summary: string }[];
    liveMissions: { id: string; title: string; area: string; mode: string; summary: string }[];
  };
};

export type LessonDetail = {
  module: { id: string; title: string };
  lesson: {
    id: string;
    title: string;
    minutes: number;
    objective: string;
    steps: { title: string; detail: string }[];
    tips: string[];
    completed: boolean;
  };
  next: { id: string; title: string } | null;
  quizId: string | null;
  missions: { id: string; title: string; area: string; areaLabel: string }[];
};

export type QuizResult = {
  score: number;
  total: number;
  percent: number;
  results: {
    id: string;
    prompt: string;
    correct: boolean;
    selected: number;
    correctIndex: number;
    correctChoice: string;
    explanation: string;
  }[];
};

export type PublicScenario = {
  id: string;
  title: string;
  difficulty: Level;
  minutes: number;
  summary: string;
  setting: string;
  persona: {
    name: string;
    role: string;
    business: string;
    temperament: string;
    context: string;
  };
  goals: string[];
  objectionFocus: string;
};

export type Scorecard = {
  rapport: number;
  discovery: number;
  objections: number;
  value: number;
  closing: number;
  overall: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  betterLines: { moment: string; line: string }[];
  evidence?: string[];
  source: "ai" | "rules";
};

export type Simulation = {
  id: string;
  status: string;
  startedAt: string;
  scenario: PublicScenario;
  drill?: { mode: "single" | "random" | "multi"; objections: string[] } | null;
  scriptGuide?: boolean;
  aiReplies: number;
  scriptReplies: number;
  messages: {
    id: string;
    role: "trainee" | "prospect";
    content: string;
    source: string;
    createdAt: string;
  }[];
  scorecard: Scorecard | null;
};

export type TeamResponse = {
  lessonsTotal: number;
  trainees: {
    id: string;
    name: string;
    createdAt: string;
    lastSeenAt: string;
    lessonsDone: number;
    quizAverage: number | null;
    simulationsCompleted: number;
    simulationAverage: number | null;
    missionsCompleted: number;
    missionAverage: number | null;
    livePassed: number;
    liveAverage: number | null;
    courseDone: number;
    courseTotal: number;
  }[];
  courseTotal: number;
};

export type TraineeDetail = {
  trainee: { id: string; name: string; createdAt: string; lastSeenAt: string };
  lessonsDone: number;
  lessonsTotal: number;
  modules: {
    id: string;
    title: string;
    lessonsDone: number;
    lessonCount: number;
    quizBest: number | null;
    quizTotal: number;
  }[];
  quizzes: { id: string; moduleId: string; moduleTitle: string; score: number; total: number; createdAt: string }[];
  simulations: {
    id: string;
    scenarioId: string;
    title: string;
    rapport: number | null;
    discovery: number | null;
    objections: number | null;
    value: number | null;
    closing: number | null;
    overall: number | null;
    source: string | null;
    startedAt: string;
  }[];
  missions: {
    id: string;
    missionId: string;
    title: string;
    score: number;
    seconds: number;
    hints: number;
    mistakes: number;
    completedAt: string;
  }[];
  liveMissions: {
    id: string;
    missionId: string;
    title: string;
    marker: string;
    mode: string;
    status: string;
    score: number | null;
    detail: string | null;
    startedAt: string;
    completedAt: string | null;
  }[];
  course: { id: string; title: string; kind: string; status: string; bestScore: number | null; attempts: number }[];
};

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join("");
}
