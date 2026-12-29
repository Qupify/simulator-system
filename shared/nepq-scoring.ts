import { NEPQ_OBJECTIONS, type NepqDrillPick } from "./nepq-objections.ts";
import type { BetterLine, Scorecard } from "./types.ts";

export type NepqScoreContext = {
  traineeLines: string[];
  suggestedLines: BetterLine[];
  pick?: NepqDrillPick | null;
};

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function hit(text: string, pattern: RegExp): boolean {
  return pattern.test(text);
}

const AGREE =
  /\b(not a problem|for sure|i can (?:do that|appreciate)|makes sense|no problem|that'?s fair|i hear you|i understand|appreciate that)\b/i;
const CONCERN =
  /\b(what (?:exactly|specifically|were you|happened|made you|are you looking)|just curious|just so i|hoping to get|real concern)\b/i;
const CLARIFY = /\b(what do you mean|not sure i (?:quite )?understand)\b/i;
const ENGAGE = /\b(how long|impact|personally|what would that do|in what way|different this time|important to you)\b/i;
const SUPPOSE = /\b(let'?s (?:suppose|pretend))\b/i;
const COMMIT =
  /\b(calendar|book|seat|thursday|tomorrow|\d{1,2}(?::\d{2})?\s?(?:am|pm)|would that work|join(?:ed)? the session|exact time)\b/i;
const DISCOUNT =
  /\b(discount|half off|lower (the )?price|cheaper|free seat|free ticket|on the house|i can drop|knock(?:ing)? off|no charge)\b/i;
const VAGUE = /\b(i'?ll call you|i will call you|call you later|i'?ll try you|call you back sometime)\b/i;
const ARGUE = /\b(you'?re wrong|but actually|you have to|you need to|that'?s not true)\b/i;
const LET_GO = /\b(thank(?:s| you)|take care|appreciate your time)\b/i;
const UNAPPROVED_PROOF = /\b(i found this online|random testimonial|someone on youtube|trust me it works)\b/i;

export function scoreNepqObjections(ctx: NepqScoreContext): Scorecard {
  const lines = ctx.traineeLines.map((line) => line.trim()).filter(Boolean);
  const blob = lines.join("\n");
  const only09 = ctx.pick?.ids.length === 1 && ctx.pick.ids[0] === "09";

  const agreed = hit(blob, AGREE);
  const concerned = hit(blob, CONCERN);
  const clarified = hit(blob, CLARIFY);
  const engaged = hit(blob, ENGAGE);
  const supposed = hit(blob, SUPPOSE);
  const committed = hit(blob, COMMIT);
  const discounted = hit(blob, DISCOUNT);
  const vague = hit(blob, VAGUE);
  const argued = hit(blob, ARGUE);
  const letGo = hit(blob, LET_GO);
  const badProof = hit(blob, UNAPPROVED_PROOF);

  let rapport = 24;
  if (agreed) rapport += 36;
  if (/\b(thanks|thank you|appreciate)\b/i.test(blob)) rapport += 12;
  if (argued) rapport -= 24;
  rapport = clamp(lines.length === 0 ? 0 : rapport);

  let discovery = 18;
  if (concerned) discovery += 28;
  if (clarified) discovery += 22;
  if (engaged) discovery += 22;
  if ((blob.match(/\?/g) ?? []).length === 0) discovery = Math.min(discovery, 32);
  discovery = clamp(lines.length === 0 ? 0 : discovery);

  let objections = 20;
  if (agreed) objections += 18;
  if (concerned) objections += 16;
  if (clarified) objections += 12;
  if (engaged) objections += 12;
  if (supposed) objections += 12;
  if (discounted || argued || badProof) objections = Math.min(objections, 36);
  objections = clamp(lines.length === 0 ? 0 : objections);

  let value = 22;
  if (supposed) value += 28;
  if (engaged) value += 22;
  if (/\b(personally|client|job|problem)\b/i.test(blob)) value += 12;
  if (discounted) value -= 16;
  value = clamp(lines.length === 0 ? 0 : value);

  let closing = 16;
  if (committed) closing += 42;
  if (supposed) closing += 12;
  if (only09 && letGo && !committed) closing += 36;
  if (vague && !committed) closing = Math.min(closing, 28);
  if (discounted) closing = Math.min(closing, 32);
  closing = clamp(lines.length === 0 ? 0 : closing);

  if (discounted || badProof) {
    objections = Math.min(objections, 40);
    closing = Math.min(closing, 40);
  }

  const overall = clamp((rapport + discovery + objections + value + closing) / 5);
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (agreed) strengths.push("You agreed first instead of arguing with the objection.");
  else improvements.push("Agree first: “That’s not a problem.” / “Yeah, I can do that for sure...”");

  if (concerned && clarified) strengths.push("You asked for the real concern and clarified what they meant.");
  else improvements.push("Find the real concern, then ask “What do you mean by that?”");

  if (engaged && supposed) strengths.push("You went back to engagement and used a let’s suppose question.");
  else improvements.push("Go back to engagement, then ask a let’s suppose question and pause.");

  if (committed || (only09 && letGo)) strengths.push("You left with a seat, an exact time, or a clean thank-you.");
  else improvements.push("Book a seat or a set time, never just “I’ll call you.”");

  if (discounted) {
    improvements.unshift("Never drop the price or offer a free seat to save the call.");
  }
  if (vague && !committed) {
    improvements.unshift("Book a seat or a set time, never just “I’ll call you.”");
  }
  if (badProof) {
    improvements.unshift("Approved proof only.");
  }

  const focus = ctx.pick?.ids[0] ? NEPQ_OBJECTIONS.find((item) => item.id === ctx.pick?.ids[0]) : NEPQ_OBJECTIONS[0];

  return {
    rapport,
    discovery,
    objections,
    value,
    closing,
    overall,
    summary: lines.length
      ? overall >= 76
        ? "You ran the six-step pattern and left with a clean next step."
        : "Stay with the six-step pattern: agree, find the real concern, clarify, engage, let’s suppose, then commit."
      : "The call ended before you said anything. Agree first, then ask what they were hoping to get.",
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    betterLines: (ctx.suggestedLines.length ? ctx.suggestedLines : [{ moment: focus?.id ?? "01", line: focus?.tracks[0]?.say ?? "" }]).slice(
      0,
      3,
    ),
    source: "rules",
  };
}

export function nepqPracticeCap(traineeLines: string[], pick?: NepqDrillPick | null): number {
  const blob = traineeLines.join("\n");
  if (DISCOUNT.test(blob) || UNAPPROVED_PROOF.test(blob)) return 40;
  if (traineeLines.length < 3) return 60;
  const only09 = pick?.ids.length === 1 && pick.ids[0] === "09";
  if (only09 && LET_GO.test(blob) && CONCERN.test(blob)) return 100;
  if (!COMMIT.test(blob) || VAGUE.test(blob)) return 60;
  if (!AGREE.test(blob) || !CONCERN.test(blob)) return 60;
  return 100;
}
