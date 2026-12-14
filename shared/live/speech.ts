import { getLiveMission } from "./missions.ts";
import { canAccessLiveArea, type TraineeRole } from "../roles.ts";
import type { LiveMission } from "./types.ts";

export type SpeechPart = { step: string; text: string };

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

export function missionSpeechParts(mission: Pick<LiveMission, "title" | "summary" | "steps" | "warning">): SpeechPart[] {
  const parts: SpeechPart[] = [
    { step: "0", text: speechText(`${mission.title}. ${mission.summary}`) },
    ...mission.steps.map((step, index) => ({
      step: String(index + 1),
      text: speechText(`Step ${index + 1}. ${step}`),
    })),
  ];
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
