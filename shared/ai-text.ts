import type { BetterLine, Scorecard } from "./types.ts";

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

function textFromParts(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map((part) => textFromParts(part)).join("");
  if (!value || typeof value !== "object") return "";
  const record = value as Record<string, unknown>;
  if (typeof record.text === "string") return record.text;
  if (typeof record.content === "string") return record.content;
  return "";
}

/** Workers AI types `response` as a string. Llama 3.3 still returns a parsed object when the completion is JSON. */
export function extractAiText(result: unknown): string {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return "";
  const record = result as Record<string, unknown>;
  if ("response" in record) {
    const response = record.response;
    if (typeof response === "string") return response;
    if (response && typeof response === "object") return JSON.stringify(response);
  }
  const nested = record.result;
  if (nested && nested !== result) {
    const inner = extractAiText(nested);
    if (inner) return inner;
  }
  return textFromParts(result);
}

export function describeAiResult(result: unknown): string {
  if (typeof result === "string") return "string";
  if (!result || typeof result !== "object") return typeof result;
  const response = (result as { response?: unknown }).response;
  if (Array.isArray(response)) return "response:array";
  if (response === null) return "response:null";
  return `response:${typeof response}`;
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
  if (rapport === null || discovery === null || objections === null || value === null || closing === null) return null;
  const summary = typeof record.summary === "string" ? record.summary.trim() : "";
  if (!summary) return null;
  const betterLines = asLines(record.betterLines).slice(0, 3);
  const evidence = asStrings(record.evidence).slice(0, 3);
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
    evidence,
    source: "ai",
  };
}
