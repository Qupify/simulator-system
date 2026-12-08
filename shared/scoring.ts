import type { BetterLine, Scorecard } from "./types.ts";

export type ScoreContext = {
  traineeLines: string[];
  prospectFirstName: string;
  business: string;
  objectionFocus: string;
  suggestedLines: BetterLine[];
};

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function uniqueHits(text: string, phrases: string[]): number {
  const seen = new Set<string>();
  for (const phrase of phrases) {
    if (text.includes(phrase)) seen.add(phrase);
  }
  return seen.size;
}

function buildSummary(overall: number, improvements: string[]): string {
  if (overall >= 85) {
    return "This was a call you could take to a real prospect. Keep the shape: a short opener, two sharp questions, and one time you propose yourself.";
  }
  if (overall >= 70) {
    return "The bones of the call are there. Lift the weakest category and this becomes a meeting you would actually book.";
  }
  if (overall >= 50) {
    return "You stayed in the conversation. Next time, fewer features, more questions, and a specific time on the calendar.";
  }
  const first = improvements[0];
  return first
    ? `This call needs another pass. Start here: ${first}`
    : "This call needs another pass. Open shorter, ask what happens today, and leave with a time.";
}

export function scoreTranscript(ctx: ScoreContext): Scorecard {
  const lines = ctx.traineeLines.map((line) => line.trim()).filter(Boolean);
  const blob = lines.join("\n");
  const lower = blob.toLowerCase();
  const first = (lines[0] ?? "").toLowerCase();
  const questions = (blob.match(/\?/g) ?? []).length;
  const firstName = ctx.prospectFirstName.toLowerCase();

  let rapport = 28;
  if (/\b(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(lower)) rapport += 14;
  if (firstName && lower.includes(firstName)) rapport += 16;
  if (/\b(bad time|appreciate|thank you|thanks|i'll be brief|how are you)\b/.test(lower)) {
    rapport += 14;
  }
  if (
    /\b(sounds like|i hear|that makes sense|i understand|i get that|fair enough|that's fair)\b/.test(
      lower,
    )
  ) {
    rapport += 18;
  }
  if (first.length > 420 && !first.includes("?")) rapport -= 12;
  if (/\b(idiot|stupid|shut up)\b/.test(lower)) rapport -= 30;
  rapport = clamp(lines.length === 0 ? 0 : rapport);

  const discoveryTerms = uniqueHits(lower, [
    "currently",
    "right now",
    "how many",
    "who handles",
    "what happens",
    "walk me through",
    "biggest",
    "challenge",
    "goal",
    "after hours",
    "missed",
    "follow up",
    "follow-up",
    "decision",
    "partner",
    "budget",
    "timeline",
    "voicemail",
    "front desk",
  ]);
  let discovery = 15 + Math.min(questions, 5) * 12 + Math.min(discoveryTerms, 5) * 7;
  if (questions === 0) discovery = Math.min(discovery, 30);
  discovery = clamp(lines.length === 0 ? 0 : discovery);

  const acknowledged =
    /\b(i (hear|understand|get) (you|that)|fair enough|that's fair|makes sense|totally fair|other (owners|folks|shops))\b/.test(
      lower,
    );
  const reframed =
    /\b(missed call|cost of|booked|alongside|not replacing|not here to replace|both of you|short recap|one page|in the time)\b/.test(
      lower,
    );
  const argued = /\b(you're wrong|but actually|no, you need|you have to)\b/.test(lower);
  const discounted = /\b(half off|cut the price|knock off|i can do it for)\b/.test(lower);
  let objections = 32;
  if (acknowledged) objections += 28;
  if (reframed) objections += 24;
  if (acknowledged && questions > 0) objections += 10;
  if (argued) objections -= 20;
  if (discounted) objections -= 12;
  if (!acknowledged && !reframed && lines.length > 0) objections = Math.min(objections, 48);
  objections = clamp(lines.length === 0 ? 0 : objections);

  const valueTerms = uniqueHits(lower, [
    "missed call",
    "booked",
    "appointment",
    "follow-up",
    "follow up",
    "no-show",
    "review",
    "one place",
    "speed",
    "text back",
    "text them",
    "pipeline",
    "show up",
    "reminder",
    "after hours",
  ]);
  let value = 18 + Math.min(valueTerms, 5) * 14;
  const businessWord = ctx.business.toLowerCase().split(/\s+/)[0] ?? "";
  if (businessWord.length > 3 && lower.includes(businessWord)) value += 8;
  if (discounted) value -= 12;
  value = clamp(lines.length === 0 ? 0 : value);

  const booked =
    /\b(book|schedule|calendar|invite|next step|15 minutes|fifteen minutes|pencil)\b/.test(lower);
  const when =
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|tomorrow|morning|afternoon|\d{1,2}(:\d{2})?\s?(am|pm))\b/.test(
      lower,
    );
  const logistics = /\b(zoom|phone|text you|email you|invite|i'll send)\b/.test(lower);
  const vague = /\b(let me know|whenever you|no rush|circle back sometime)\b/.test(lower);
  let closing = 12;
  if (booked) closing += 38;
  if (when) closing += 28;
  if (logistics) closing += 12;
  if (vague && !when) closing = Math.min(closing, 40);
  closing = clamp(lines.length === 0 ? 0 : closing);

  const overall = clamp((rapport + discovery + objections + value + closing) / 5);
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (rapport >= 70) strengths.push("You sounded like a person, not a script being read.");
  else {
    improvements.push(
      "Use their name, ask if it is a bad time, and reflect one thing they said before you explain the offer.",
    );
  }
  if (discovery >= 70) strengths.push("You asked questions that showed how the business actually runs.");
  else {
    improvements.push(
      "Ask at least two specific questions about what happens today when a lead comes in and nobody gets back to them.",
    );
  }
  if (objections >= 70) strengths.push("You acknowledged the concern before you answered it.");
  else {
    improvements.push(
      `When they say “${ctx.objectionFocus},” agree in one sentence, then tie your answer to a result they already care about.`,
    );
  }
  if (value >= 70) strengths.push("You talked about booked work and follow-up, not a pile of features.");
  else {
    improvements.push(
      "Translate the tool into their week: missed calls returned, appointments on a calendar, one list of who to call.",
    );
  }
  if (closing >= 70) strengths.push("You offered a concrete next step instead of leaving it open.");
  else {
    improvements.push("Name a day and a time, say how long it is, and confirm where the invite goes.");
  }
  if (discounted) {
    improvements.unshift(
      "Don't drop the price the moment they flinch. Narrow the scope, or compare it with the leads that go cold.",
    );
  }

  return {
    rapport,
    discovery,
    objections,
    value,
    closing,
    overall,
    summary: lines.length
      ? buildSummary(overall, improvements)
      : "The call ended before you said anything. Open with their name and one question.",
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    betterLines: ctx.suggestedLines.slice(0, 3),
    source: "rules",
  };
}
