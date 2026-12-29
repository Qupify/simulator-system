import {
  drillOpeningLine,
  encodeDrillNode,
  getNepqObjection,
  NEPQ_DRILL_SCENARIO_ID,
  parseDrillNode,
  type NepqDrillPick,
  type NepqObjectionId,
} from "./nepq-objections.ts";
import type { AdvanceResult } from "./script.ts";
import type { Intent } from "./types.ts";

const DISCOUNT =
  /\b(discount|half off|lower (the )?price|cheaper|free seat|free ticket|on the house|i can drop|knock(?:ing)? off|no charge|comp(?:limentary)? seat)\b/i;
const VAGUE_CALLBACK = /\b(i'?ll call you|i will call you|call you later|i'?ll try you|call you back sometime)\b/i;
const ARGUE = /\b(you'?re wrong|but actually|you have to|you need to|that'?s not true|don'?t be silly|you should just)\b/i;
const AGREE =
  /\b(not a problem|for sure|i can (?:do that|appreciate)|makes sense|no problem|that'?s fair|i hear you|i understand|appreciate that)\b/i;
const CURIOUS =
  /\b(what (?:exactly|specifically|were you|happened|made you|do you mean|are you looking)|just curious|just so i|hoping to get)\b/i;
const CLARIFY = /\b(what do you mean|not sure i (?:quite )?understand)\b/i;
const ENGAGE = /\b(how long|impact|personally|what would that do|in what way|different this time|important to you)\b/i;
const SUPPOSE = /\b(let'?s (?:suppose|pretend))\b/i;
const COMMIT =
  /\b(calendar|book|seat|thursday|tomorrow|monday|tuesday|wednesday|friday|saturday|\d{1,2}(?::\d{2})?\s?(?:am|pm)|would that work|join(?:ed)? the session|exact time)\b/i;
const LET_GO = /\b(thank(?:s| you)|take care|no worries|appreciate your time|have a good)\b/i;

type DrillMove = "discount" | "vague" | "argue" | "letgo" | "commit" | "suppose" | "engage" | "clarify" | "curious" | "agree" | "other";

function classifyMove(text: string): DrillMove {
  if (DISCOUNT.test(text)) return "discount";
  if (VAGUE_CALLBACK.test(text)) return "vague";
  if (ARGUE.test(text)) return "argue";
  if (LET_GO.test(text) && !CURIOUS.test(text) && !COMMIT.test(text)) return "letgo";
  if (COMMIT.test(text)) return "commit";
  if (SUPPOSE.test(text)) return "suppose";
  if (ENGAGE.test(text)) return "engage";
  if (CLARIFY.test(text)) return "clarify";
  if (CURIOUS.test(text)) return "curious";
  if (AGREE.test(text)) return "agree";
  return "other";
}

function intentFor(move: DrillMove): Intent {
  if (move === "discount" || move === "argue") return "pushy";
  if (move === "vague") return "info";
  if (move === "commit") return "close";
  if (move === "agree" || move === "letgo") return "handle";
  if (move === "other") return "unclear";
  return "discovery";
}

function currentObjection(pick: NepqDrillPick, node: string): NepqObjectionId {
  const match = /^o(0[1-9])-/.exec(node);
  if (match && pick.ids.includes(match[1] as NepqObjectionId)) return match[1] as NepqObjectionId;
  return pick.ids[0] ?? "01";
}

function nextObjection(pick: NepqDrillPick, current: NepqObjectionId): NepqObjectionId | null {
  const index = pick.ids.indexOf(current);
  return pick.ids[index + 1] ?? null;
}

function openLine(id: NepqObjectionId): string {
  if (id === "01") return "Honestly? I hoped it would help me get past five clients. I've been stuck there almost a year.";
  if (id === "02") return "If we put a real time on the calendar, I can do that. I just don't want to chase anybody.";
  if (id === "03") return "Yeah, probably. If the money was there, I'd want this to actually get me clients.";
  if (id === "04") return "Mostly whether this is actually going to change the five-client stall, or if I'm just putting it off.";
  if (id === "05") return "They'll want to know what it costs and whether it actually helps me get clients.";
  if (id === "06") return "I'm looking for something that helps me get past five clients, not another PDF.";
  if (id === "07") return "The last one was a long pitch. Nobody asked what I was stuck on.";
  if (id === "08") return "I'd want to see someone like me, stuck at a handful of clients, actually getting help.";
  return "I registered because five clients is not a business. I'm just not sure this is for me.";
}

function closedLine(id: NepqObjectionId, move: DrillMove): string {
  if (move === "discount") return "If you have to drop the price or give me a free seat, I'm even less sure this is real.";
  if (move === "vague") return "If you just call me later, I'll miss it. I need a real time or I'm out.";
  if (move === "argue") return "Don't argue with me. That's how I hang up.";
  return getNepqObjection(id)?.prospectLine ?? "I'm not sure about this.";
}

export function isNepqDrillScenario(scenarioId: string): boolean {
  return scenarioId === NEPQ_DRILL_SCENARIO_ID;
}

export function startNepqDrillNode(pick: NepqDrillPick): string {
  return encodeDrillNode(pick, `o${pick.ids[0] ?? "01"}-start`);
}

export function advanceNepqDrill(nodeId: string, traineeText: string, traineeTurns: number): AdvanceResult {
  const parsed = parseDrillNode(nodeId);
  const pick = parsed?.pick ?? { mode: "single" as const, ids: ["01" as const] };
  const node = parsed?.node ?? `o${pick.ids[0] ?? "01"}-start`;
  const objectionId = currentObjection(pick, node);
  const move = classifyMove(traineeText);
  const intent = intentFor(move);
  const encode = (next: string) => encodeDrillNode(pick, next);

  if (traineeTurns >= 12 || node === "end") {
    return {
      say: "I need to go. If we're doing this, put a real time on the calendar.",
      next: encode("end"),
      ended: true,
      intent,
    };
  }

  if (move === "discount" || move === "vague" || move === "argue") {
    return { say: closedLine(objectionId, move), next: encode(`o${objectionId}-start`), ended: false, intent };
  }

  if (objectionId === "09" && move === "letgo" && (node.endsWith("-open") || node.endsWith("-start"))) {
    return {
      say: "Thanks. I appreciate you not pushing. Take care.",
      next: encode("end"),
      ended: true,
      intent,
    };
  }

  if (node.endsWith("-start")) {
    if (move === "agree" || move === "curious" || move === "clarify" || move === "engage") {
      return { say: openLine(objectionId), next: encode(`o${objectionId}-open`), ended: false, intent };
    }
    return { say: closedLine(objectionId, "other"), next: encode(`o${objectionId}-start`), ended: false, intent };
  }

  if (node.endsWith("-open")) {
    if (move === "suppose" || move === "engage" || move === "clarify" || move === "curious") {
      return {
        say: "If I could actually fix the five-client stall, I'd stop thinking about going back to a job.",
        next: encode(`o${objectionId}-ready`),
        ended: false,
        intent,
      };
    }
    if (move === "commit") {
      return finishOrAdvance(pick, objectionId, encode, intent);
    }
    return { say: openLine(objectionId), next: encode(`o${objectionId}-open`), ended: false, intent };
  }

  if (move === "commit" || move === "suppose") {
    return finishOrAdvance(pick, objectionId, encode, intent);
  }

  return {
    say: "I'm still here. Ask me what would actually change this.",
    next: encode(`o${objectionId}-ready`),
    ended: false,
    intent,
  };
}

function finishOrAdvance(
  pick: NepqDrillPick,
  objectionId: NepqObjectionId,
  encode: (next: string) => string,
  intent: Intent,
): AdvanceResult {
  const upcoming = nextObjection(pick, objectionId);
  if (upcoming) {
    const line = getNepqObjection(upcoming)?.prospectLine ?? "I'm not sure.";
    return {
      say: `Okay, that helps. One more thing though: ${line}`,
      next: encode(`o${upcoming}-start`),
      ended: false,
      intent,
    };
  }
  if (objectionId === "02") {
    return {
      say: "Thursday at 4 works. Put it on the calendar so neither of us has to chase.",
      next: encode("end"),
      ended: true,
      intent,
    };
  }
  if (objectionId === "09") {
    return {
      say: "Yeah. Thursday at 8. I'll take the seat.",
      next: encode("end"),
      ended: true,
      intent,
    };
  }
  return {
    say: "Yeah. I think that could be the answer. Thursday at 8. Book the seat.",
    next: encode("end"),
    ended: true,
    intent,
  };
}

export function nepqDrillOpening(pick: NepqDrillPick): string {
  return drillOpeningLine(pick);
}
