import { getLiveMission } from "./missions.ts";
import { canAccessLiveArea, type TraineeRole } from "../roles.ts";
import type { LiveMission } from "./types.ts";

export type SpeechPart = { step: string; text: string };

export const SPEECH_RATES = [1, 1.15, 1.25, 1.5] as const;
export const DEFAULT_SPEECH_RATE = 1.15;
export const SPEECH_RATE_KEY = "lp7-live-speech-rate";

export function parseSpeechRate(raw: string | null | undefined): number {
  const value = Number(raw);
  return (SPEECH_RATES as readonly number[]).includes(value) ? value : DEFAULT_SPEECH_RATE;
}

export function speechRateLabel(rate: number): string {
  if (rate === DEFAULT_SPEECH_RATE) return "Normal+";
  return `${rate}x`;
}

/** A cache miss while a clip is being stored comes back as 404 or 5xx. Try once more. */
export function shouldRetryMissionAudio(status: number): boolean {
  return status === 404 || status >= 500;
}

/** Bumped so clips cached by the bare request URL (before the intro was split) are never read. */
export const MISSION_AUDIO_CACHE_VERSION = "2";

/** Synthetic Cache API URL. The key follows the spoken words and the voice, not the request URL alone. */
export async function missionAudioCacheKey(requestUrl: string, text: string, voice: string): Promise<string> {
  const url = new URL(requestUrl);
  url.searchParams.delete("v");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${MISSION_AUDIO_CACHE_VERSION}\n${voice}\n${text}`),
  );
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 12);
  url.searchParams.set("v", `${MISSION_AUDIO_CACHE_VERSION}-${hex}`);
  return url.toString();
}

/** Drop markdown and turn menu arrows into words a voice can say. */
export function speechText(raw: string): string {
  return raw
    .replace(/\[[^\]]+\]\(([^)]+)\)/g, "$1")
    .replace(/[*_`#]+/g, "")
    .replace(/\s*(?:→|->|>)+\s*/g, ", then ")
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .trim();
}

function spokenSentence(raw: string): string {
  const text = speechText(raw);
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

export function missionSpeechParts(mission: Pick<LiveMission, "title" | "summary" | "steps" | "warning">): SpeechPart[] {
  const parts: SpeechPart[] = [{ step: "0", text: spokenSentence(mission.title) }];
  const summary = speechText(mission.summary);
  if (summary) parts.push({ step: "summary", text: summary });
  parts.push(
    ...mission.steps.map((step, index) => ({
      step: String(index + 1),
      text: speechText(`Step ${index + 1}. ${step}`),
    })),
  );
  if (mission.warning.trim()) parts.push({ step: "warning", text: speechText(mission.warning) });
  return parts;
}

export function speechPart(mission: Pick<LiveMission, "title" | "summary" | "steps" | "warning">, step: string): string | null {
  return missionSpeechParts(mission).find((part) => part.step === step)?.text ?? null;
}

export type AudioDecision =
  | { status: 200; text: string }
  | { status: 403; error: string }
  | { status: 404; error: string };

/** Auth and script for POST /api/live/missions/:id/audio. The route never reads client-supplied words. */
export function decideMissionAudio(role: TraineeRole, missionId: string, step: string): AudioDecision {
  const mission = getLiveMission(missionId);
  if (!mission) return { status: 404, error: "That live mission is not on the floor." };
  if (!canAccessLiveArea(role, mission.area)) return { status: 403, error: "Admin only." };
  const text = speechPart(mission, step);
  if (!text) return { status: 404, error: "That part is not in this mission." };
  return { status: 200, text };
}
