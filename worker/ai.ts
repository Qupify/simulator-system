import { extractAiText } from "../shared/ai-text.ts";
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

const WHISPER = "@cf/openai/whisper-tiny-en";
const AURA = "@cf/deepgram/aura-2-en";
const MELO = "@cf/myshell-ai/melotts";

function decodeAudio(result: unknown): Uint8Array | null {
  if (result instanceof Uint8Array) return result;
  if (result instanceof ArrayBuffer) return new Uint8Array(result);
  if (typeof result === "string" && result.length > 16) {
    try {
      const binary = atob(result);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return bytes;
    } catch {
      return null;
    }
  }
  if (result && typeof result === "object" && "audio" in result) {
    return decodeAudio((result as { audio: unknown }).audio);
  }
  return null;
}

/** Aura 2 is the conversational voice. MeloTTS is the backup if Aura is unavailable. */
export async function speakProspect(ai: Ai, text: string): Promise<{ bytes: Uint8Array; contentType: string }> {
  const line = text.trim().slice(0, 500);
  try {
    const aura = await ai.run(AURA, { text: line, speaker: "asteria", encoding: "mp3" });
    const bytes = decodeAudio(aura);
    if (bytes && bytes.byteLength > 32) return { bytes, contentType: "audio/mpeg" };
  } catch (error) {
    console.error(JSON.stringify({ message: "aura_tts_failed", error: error instanceof Error ? error.message : String(error) }));
  }
  const melo = await ai.run(MELO, { prompt: line, lang: "en" });
  const bytes = decodeAudio(melo);
  if (!bytes || bytes.byteLength < 32) throw new Error("prospect_voice_empty");
  return { bytes, contentType: "audio/wav" };
}

export async function transcribeAudio(ai: Ai, bytes: Uint8Array): Promise<string> {
  const result = await ai.run(WHISPER, { audio: Array.from(bytes) });
  if (result && typeof result === "object" && "text" in result && typeof result.text === "string") {
    return result.text.trim();
  }
  return "";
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
