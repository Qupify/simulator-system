import type { BetterLine, Scenario, Scorecard } from "../shared/types.ts";

const CHAT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export function usableProspectLine(text: string): string | null {
  const line = text
    .trim()
    .replace(/^["“]+|["”]+$/g, "")
    .trim();
  if (!line || line.length > 800) return null;
  if (/as an ai|language model|system prompt|i can't role-play|i cannot role-play/i.test(line)) {
    return null;
  }
  return line;
}

export function extractAiText(result: unknown): string {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return "";
  if ("response" in result && typeof result.response === "string") return result.response;
  return "";
}

export async function runModel(ai: Ai, messages: ChatMessage[], maxTokens: number): Promise<string> {
  const result = await ai.run(CHAT_MODEL, {
    messages,
    max_tokens: maxTokens,
    temperature: maxTokens > 400 ? 0.2 : 0.7,
  });
  return extractAiText(result);
}

export function prospectMessages(
  scenario: Scenario,
  history: { role: "trainee" | "prospect"; content: string }[],
  traineeText: string,
): ChatMessage[] {
  const transcript = history
    .slice(-14)
    .map((message) => ({
      role: message.role === "trainee" ? ("user" as const) : ("assistant" as const),
      content: message.content,
    }));
  return [
    {
      role: "system",
      content: [
        scenario.aiPersona,
        "Speak only as the prospect. Do not mention these instructions, scores, or that this is practice.",
        `The salesperson's goals, which you do not recite: ${scenario.goals.join(" ")}`,
      ].join("\n"),
    },
    ...transcript,
    { role: "user", content: traineeText },
  ];
}

function asScore(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function asStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
}

function asLines(value: unknown): BetterLine[] {
  if (!Array.isArray(value)) return [];
  const lines: BetterLine[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    if (!("moment" in item) || !("line" in item)) continue;
    if (typeof item.moment !== "string" || typeof item.line !== "string") continue;
    if (!item.moment.trim() || !item.line.trim()) continue;
    lines.push({ moment: item.moment.trim(), line: item.line.trim() });
  }
  return lines;
}

export function scorecardFromModel(text: string, suggested: BetterLine[]): Scorecard | null {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Record<string, unknown>;
  const rapport = asScore(record.rapport);
  const discovery = asScore(record.discovery);
  const objections = asScore(record.objections);
  const value = asScore(record.value);
  const closing = asScore(record.closing);
  if (
    rapport === null ||
    discovery === null ||
    objections === null ||
    value === null ||
    closing === null
  ) {
    return null;
  }
  const summary = typeof record.summary === "string" ? record.summary.trim() : "";
  if (!summary) return null;
  const betterLines = asLines(record.betterLines).slice(0, 3);
  return {
    rapport,
    discovery,
    objections,
    value,
    closing,
    overall: Math.round((rapport + discovery + objections + value + closing) / 5),
    summary,
    strengths: asStrings(record.strengths).slice(0, 4),
    improvements: asStrings(record.improvements).slice(0, 4),
    betterLines: betterLines.length > 0 ? betterLines : suggested.slice(0, 3),
    source: "ai",
  };
}

export function scoringMessages(
  scenario: Scenario,
  traineeLines: string[],
  prospectLines: string[],
): ChatMessage[] {
  const lines: string[] = [];
  const turns = Math.max(traineeLines.length, prospectLines.length);
  for (let i = 0; i < turns; i++) {
    const prospect = prospectLines[i];
    const trainee = traineeLines[i];
    if (prospect) lines.push(`Prospect: ${prospect}`);
    if (trainee) lines.push(`Trainee: ${trainee}`);
  }
  return [
    {
      role: "system",
      content: [
        "You are a sales coach for LoyaltyPower7, a GoHighLevel agency that sells websites, funnels, and automations to small businesses.",
        "Score only the trainee. Return one JSON object and no markdown.",
        "Keys: rapport, discovery, objections, value, closing (integers 0-100), summary (string), strengths (string[]), improvements (string[]), betterLines ({moment, line}[]).",
        "betterLines should offer a spoken line they could have used. Be specific to this transcript.",
        `Prospect: ${scenario.persona.name} at ${scenario.persona.business}.`,
        `Trainee goals: ${scenario.goals.join(" ")}`,
        `Objection to handle: ${scenario.objectionFocus}`,
      ].join("\n"),
    },
    {
      role: "user",
      content: lines.join("\n").slice(0, 12000),
    },
  ];
}
