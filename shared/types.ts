export type Level = "Foundation" | "Core" | "Advanced";

export type Step = {
  title: string;
  detail: string;
};

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  objective: string;
  steps: Step[];
  tips: string[];
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};

export type Module = {
  id: string;
  title: string;
  summary: string;
  level: Level;
  practice: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
};

export type Intent =
  | "rapport"
  | "discovery"
  | "pitch"
  | "handle"
  | "close"
  | "info"
  | "pushy"
  | "unclear";

export type ScriptReply = {
  say: string;
  next: string;
};

export type ScriptNode = {
  on: Partial<Record<Intent, ScriptReply>>;
  fallback: ScriptReply;
};

export type BetterLine = {
  moment: string;
  line: string;
};

export type Scenario = {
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
  openingLine: string;
  startNode: string;
  wrapUp: string;
  closedLine: string;
  nodes: Record<string, ScriptNode>;
  aiPersona: string;
  suggestedLines: BetterLine[];
};

export type PublicQuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
};

export type PublicLesson = {
  id: string;
  title: string;
  minutes: number;
  objective: string;
  steps: Step[];
  tips: string[];
};

export type PublicModule = {
  id: string;
  title: string;
  summary: string;
  level: Level;
  practice: string;
  lessons: PublicLesson[];
  quiz: PublicQuizQuestion[];
};

export type PublicScenario = {
  id: string;
  title: string;
  difficulty: Level;
  minutes: number;
  summary: string;
  setting: string;
  persona: Scenario["persona"];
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
  betterLines: BetterLine[];
  evidence?: string[];
  source: "ai" | "rules";
};
