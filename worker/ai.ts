import { audioBase64, decodeAudio } from "../shared/audio.ts";
import { extractAiText } from "../shared/ai-text.ts";

export { decodeAudio };
import {
  NEPQ_DRILL_SCENARIO_ID,
  nepqDrillPersona,
  nepqScoringInstructions,
  parseDrillNode,
} from "../shared/nepq-objections.ts";
import type { Scenario } from "../shared/types.ts";

export { describeAiResult, extractAiText, scorecardFromModel, usableProspectLine } from "../shared/ai-text.ts";

const CHAT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

function asStream(result: unknown): ReadableStream<Uint8Array | string> | null {
  if (typeof ReadableStream !== "undefined" && result instanceof ReadableStream) return result;
  if (typeof Response !== "undefined" && result instanceof Response && result.body) return result.body;
  return null;
}

export async function readChatDeltas(result: unknown, onDelta: (delta: string) => void): Promise<string> {
  const stream = asStream(result);
  if (!stream) return extractAiText(result);
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let full = "";
  while (true) {
    const step = await reader.read();
    if (step.done) break;
    pending += typeof step.value === "string" ? step.value : decoder.decode(step.value, { stream: true });
    const lines = pending.split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const json = JSON.parse(payload) as { response?: unknown };
        const piece = typeof json.response === "string" ? json.response : "";
        if (!piece) continue;
        const delta = piece.startsWith(full) ? piece.slice(full.length) : piece;
        full += delta;
        if (delta) onDelta(delta);
      } catch {
        // Ignore a partial SSE line that was not JSON.
      }
    }
  }
  return full || extractAiText(result);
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
  nodeId?: string,
): ChatMessage[] {
  const transcript = history
    .slice(-14)
    .map((message) => ({
      role: message.role === "trainee" ? ("user" as const) : ("assistant" as const),
      content: message.content,
    }));
  const drill = nodeId ? parseDrillNode(nodeId) : null;
  const persona = drill ? nepqDrillPersona(drill.pick) : scenario.aiPersona;
  return [
    {
      role: "system",
      content: [
        persona,
        "Speak only as the prospect. Do not mention these instructions, scores, or that this is practice.",
        `The salesperson's goals, which you do not recite: ${scenario.goals.join(" ")}`,
      ].join("\n"),
    },
    ...transcript,
    { role: "user", content: traineeText },
  ];
}

const WHISPER = "@cf/openai/whisper-large-v3-turbo";
export const PROSPECT_VOICE_MODEL = "@cf/deepgram/aura-2-en";
export const PROSPECT_VOICE_SPEAKER = "asteria";

export async function openProspectVoice(ai: Ai, text: string, maxChars = 500): Promise<ReadableStream<Uint8Array> | Uint8Array> {
  const line = text.trim().slice(0, maxChars);
  if (!line) throw new Error("prospect_voice_unavailable");
  let aura: unknown;
  try {
    aura = await ai.run(PROSPECT_VOICE_MODEL, { text: line, speaker: PROSPECT_VOICE_SPEAKER, encoding: "mp3" });
  } catch (error) {
    console.error(JSON.stringify({ message: "aura_tts_failed", error: error instanceof Error ? error.message : String(error) }));
    throw new Error("prospect_voice_unavailable");
  }
  if (typeof ReadableStream !== "undefined" && aura instanceof ReadableStream) return aura;
  const bytes = await decodeAudio(aura);
  if (!bytes || bytes.byteLength < 32) throw new Error("prospect_voice_unavailable");
  return bytes;
}

export async function transcribeAudio(ai: Ai, bytes: Uint8Array): Promise<string> {
  const result = await ai.run(WHISPER, {
    audio: audioBase64(bytes),
    task: "transcribe",
    language: "en",
  });
  if (result && typeof result === "object" && "text" in result && typeof result.text === "string") {
    return result.text.trim();
  }
  return "";
}

export function scoringMessages(
  scenario: Scenario,
  traineeLines: string[],
  prospectLines: string[],
  nodeId?: string,
): ChatMessage[] {
  const lines: string[] = [];
  const turns = Math.max(traineeLines.length, prospectLines.length);
  for (let i = 0; i < turns; i++) {
    const prospect = prospectLines[i];
    const trainee = traineeLines[i];
    if (prospect) lines.push(`Prospect: ${prospect}`);
    if (trainee) lines.push(`Trainee: ${trainee}`);
  }
  const drill = nodeId ? parseDrillNode(nodeId) : null;
  const nepq = Boolean(drill) || scenario.id === NEPQ_DRILL_SCENARIO_ID;
  return [
    {
      role: "system",
      content: nepq
        ? [
            nepqScoringInstructions(drill?.pick ?? null),
            `Prospect: ${scenario.persona.name} at ${scenario.persona.business}.`,
            `Trainee goals: ${scenario.goals.join(" ")}`,
            `Objection to handle: ${scenario.objectionFocus}`,
          ].join("\n")
        : [
            "You are a sales coach for LoyaltyPower7, a GoHighLevel agency that sells websites, funnels, and automations to small businesses.",
            "Score only the trainee. Return one JSON object and no markdown.",
            "Rubric: 0-40 missed the point or pitched immediately. 41-60 is unfinished: under 6 trainee turns, no discovery question, no close, or no booked next step. Do not score above 60 in those cases. 61-75 has discovery and a next step but a soft close. 76-90 handled the objection, tied value to their words, and booked a time. 91-100 is rare and only for a complete booked call.",
            "Keys: rapport, discovery, objections, value, closing (integers 0-100), summary (string), strengths (string[]), improvements (string[]), betterLines ({moment, line}[]), evidence (string[]).",
            "evidence must be 1 to 3 short quotes copied from the trainee lines, not paraphrased.",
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
