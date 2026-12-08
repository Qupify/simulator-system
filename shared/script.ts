import type { Intent, ScriptNode, ScriptReply } from "./types.ts";

const INTENTS = [
  "rapport",
  "discovery",
  "pitch",
  "handle",
  "close",
  "info",
  "pushy",
  "unclear",
] as const satisfies readonly Intent[];

type ReplyMap = Partial<Record<Intent, readonly [string, string]>> & {
  fallback: readonly [string, string];
};

export function replies(map: ReplyMap): ScriptNode {
  const on: ScriptNode["on"] = {};
  for (const key of INTENTS) {
    const pair = map[key];
    if (pair) on[key] = { say: pair[0], next: pair[1] };
  }
  return {
    on,
    fallback: { say: map.fallback[0], next: map.fallback[1] },
  };
}

const PUSHY =
  /\b(idiot|stupid|shut up|you have to buy|sign today or|last chance|don't be dumb|dumbass)\b/i;
const CLOSE =
  /\b(book|schedule|calendar|invite|thursday|tuesday|wednesday|monday|friday|saturday|tomorrow|15 minutes|fifteen minutes|next step|pencil|what time|works for you|lock (it|a time|that))\b/i;
const INFO =
  /\b(send (you |over )?(an |the |some )?(email|info|information|recap|one-pager|write-?up)|i'?ll email|email you)\b/i;
const HANDLE =
  /\b(i (hear|understand|get) (you|that)|fair enough|that'?s fair|makes sense|other owners|not (here to |asking you to )?(replace|fire|rip out)|alongside|both of you|your partner|missed calls?|website (guy|person)|complement|cost of)\b/i;
const DISCOVERY_WORDS =
  /\b(how do you|what happens|who handles|currently|right now|walk me through|biggest|challenge|how many|what does|tell me|when someone|after hours|decision|what'?s getting in the way)\b/i;
const RAPPORT =
  /\b(thanks|thank you|appreciate|how are you|bad time|i'?ll be brief|congrats|quick question|i noticed|good morning|good afternoon|catch you|got a (minute|second)|between patients)\b/i;
const PITCH =
  /\b(gohighlevel|highlevel|we (build|help|set up)|our (agency|team)|automation|funnel|crm|pipeline|text (them|back)|booking link|loyaltypower|follow-up system|one login)\b/i;

export function classifyIntent(text: string): Intent {
  const trimmed = text.trim();
  if (!trimmed) return "unclear";
  if (PUSHY.test(trimmed)) return "pushy";

  const scores: Record<Intent, number> = {
    rapport: 0,
    discovery: 0,
    pitch: 0,
    handle: 0,
    close: 0,
    info: 0,
    pushy: 0,
    unclear: 0,
  };
  if (HANDLE.test(trimmed)) scores.handle += 4;
  if (DISCOVERY_WORDS.test(trimmed)) scores.discovery += trimmed.includes("?") ? 4 : 3;
  else if (trimmed.includes("?")) scores.discovery += 1;
  if (CLOSE.test(trimmed)) scores.close += 3;
  if (INFO.test(trimmed)) scores.info += 3;
  if (RAPPORT.test(trimmed)) scores.rapport += 2;
  if (PITCH.test(trimmed)) scores.pitch += 2;

  let best: Intent = "unclear";
  let bestScore = 0;
  for (const key of ["handle", "discovery", "close", "info", "rapport", "pitch"] as const) {
    if (scores[key] > bestScore) {
      best = key;
      bestScore = scores[key];
    }
  }
  return best;
}

export type Scriptable = {
  nodes: Record<string, ScriptNode>;
  startNode: string;
  wrapUp: string;
  closedLine: string;
};

export type AdvanceResult = {
  say: string;
  next: string;
  ended: boolean;
  intent: Intent;
};

export function advanceScript(
  scenario: Scriptable,
  nodeId: string,
  traineeText: string,
  traineeTurns: number,
): AdvanceResult {
  const intent = classifyIntent(traineeText);
  if (traineeTurns >= 9) {
    return { say: scenario.wrapUp, next: "end", ended: true, intent };
  }
  if (nodeId === "end") {
    return { say: scenario.closedLine, next: "end", ended: true, intent };
  }
  const node = scenario.nodes[nodeId] ?? scenario.nodes[scenario.startNode];
  if (!node) {
    return { say: scenario.closedLine, next: "end", ended: true, intent };
  }
  const chosen: ScriptReply = node.on[intent] ?? node.fallback;
  return {
    say: chosen.say,
    next: chosen.next,
    ended: chosen.next === "end",
    intent,
  };
}
