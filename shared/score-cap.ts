import { nepqPracticeCap } from "./nepq-scoring.ts";
import type { NepqDrillPick } from "./nepq-objections.ts";
import type { Scorecard } from "./types.ts";

function discoveryQuestions(lines: string[]): number {
  return lines.filter((line) => /\?/.test(line) && /\b(what|how|who|when|where|why|which|tell me|walk me)\b/i.test(line)).length;
}

function bookedNextStep(lines: string[]): boolean {
  return lines.some((line) =>
    /\b(book|schedule|calendar|appointment|thursday|tomorrow|monday|tuesday|wednesday|friday|next week|what time|15[- ]minute)\b/i.test(line),
  );
}

function attemptedClose(lines: string[]): boolean {
  return lines.some((line) =>
    /\b(move forward|get started|sign|agreement|invoice|ready to|shall we|send the (agreement|contract)|do we have a deal)\b/i.test(line),
  );
}

/** Short or unfinished calls cannot clear 60, even if the model is generous. */
export function practiceCap(traineeLines: string[]): number {
  if (traineeLines.length < 6) return 60;
  if (discoveryQuestions(traineeLines) < 1) return 60;
  if (!bookedNextStep(traineeLines)) return 60;
  if (!attemptedClose(traineeLines)) return 60;
  return 100;
}

export function applyScoreCap<T extends Scorecard>(card: T, traineeLines: string[], pick?: NepqDrillPick | null): T {
  const cap = pick ? nepqPracticeCap(traineeLines, pick) : practiceCap(traineeLines);
  if (card.overall <= cap) return card;
  const ratio = cap / Math.max(card.overall, 1);
  const scale = (value: number) => Math.max(0, Math.min(cap, Math.round(value * ratio)));
  return {
    ...card,
    rapport: scale(card.rapport),
    discovery: scale(card.discovery),
    objections: scale(card.objections),
    value: scale(card.value),
    closing: scale(card.closing),
    overall: cap,
  };
}
