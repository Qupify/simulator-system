/** Nec's NEPQ objection-handling script. Keep every spoken line verbatim. */

export const NEPQ_DRILL_SCENARIO_ID = "nepq-objection-drill";

export const NEPQ_OBJECTION_IDS = ["01", "02", "03", "04", "05", "06", "07", "08", "09"] as const;
export type NepqObjectionId = (typeof NEPQ_OBJECTION_IDS)[number];

export type NepqDrillMode = "single" | "random" | "multi";

export type NepqPatternStep = {
  n: number;
  name: string;
  tone: string;
  say: string;
  note?: string;
};

export type NepqWordTrack = {
  label: string;
  say: string;
};

export type NepqObjection = {
  id: NepqObjectionId;
  title: string;
  prospectLine: string;
  tracks: NepqWordTrack[];
  rule?: string;
};

export type NepqDrillPick = {
  mode: NepqDrillMode;
  ids: NepqObjectionId[];
};

export const NEPQ_SIX_STEP_PATTERN: NepqPatternStep[] = [
  {
    n: 1,
    name: "Agree first",
    tone: "soft, easy",
    say: "“That’s not a problem.” / “Yeah, I can do that for sure...”",
  },
  {
    n: 2,
    name: "Find the real concern",
    tone: "curious",
    say: "“Just so I send you the right thing... what exactly are you looking for?”",
  },
  {
    n: 3,
    name: "Clarify",
    tone: "confused",
    say: "“What do you mean by that?” / “I’m not sure I quite understand?”",
  },
  {
    n: 4,
    name: "Back to engagement",
    tone: "concerned",
    say: "“How long has that been going on?” ... “Has that had an impact on you? In what way?”",
  },
  {
    n: 5,
    name: "Let’s suppose",
    tone: "curious, then pause",
    say: "“Let’s suppose you’re on live and [coach] helps you fix [problem]... what do you see happening next?”",
  },
  {
    n: 6,
    name: "Commit to a next step",
    tone: "concerned, then silence",
    say: "“Do you feel like this could be the... answer for you?”",
    note: "Book a seat or a set time, never just “I’ll call you.”",
  },
];

export const NEPQ_OBJECTIONS: NepqObjection[] = [
  {
    id: "01",
    title: "I’ll just watch the replay.",
    prospectLine: "I’ll just watch the replay.",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“Yeah, for sure, that’s not a problem. Just curious... what were you hoping to get out of the session?”",
      },
      {
        label: "Back to engagement",
        say: "“How long has that been going on?” ... “If you could fix that, what would that do for you... personally?”",
      },
      {
        label: "Let’s suppose, then commit",
        say: "“Let’s suppose you’re on live and [coach] answers that for you directly... do you feel like that could be the... answer for you?”",
      },
    ],
  },
  {
    id: "02",
    title: "I’m busy. Can you call me back?",
    prospectLine: "I’m busy. Can you call me back?",
    tracks: [
      {
        label: "Agree, then commit to a time",
        say: "“That’s not a problem. If you have your calendar handy, let’s book a specific time now... so you don’t have to chase me down, and vice versa. Would that work for you?”",
      },
      {
        label: "If they miss the booked time",
        say: "If they miss the booked time, wait two minutes, then call: “Hey [name], it’s just [you] getting back to you.”",
      },
    ],
  },
  {
    id: "03",
    title: "I don’t have the money for it.",
    prospectLine: "I don’t have the money for it.",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“I can appreciate that. Tell me, if you did have the money, is this something that would work for you?”",
      },
      {
        label: "When they say “Yeah, probably.”",
        say: "(“Yeah, probably.”) “How do you think you could resolve that... so you can [what they said they want]?”",
      },
    ],
    rule: "Never drop the price or offer a free seat to save the call.",
  },
  {
    id: "04",
    title: "I need to think about it.",
    prospectLine: "I need to think about it.",
    tracks: [
      {
        label: "Agree, then book the time",
        say: "“That’s no problem at all. When do you think you’ll have thought it over?” Then book that exact time.",
      },
      {
        label: "Before you go",
        say: "“Before I go... what were you wanting to go over in your mind?” Their answer is the real objection, so run the pattern on it.",
      },
    ],
  },
  {
    id: "05",
    title: "I need to talk to my spouse first.",
    prospectLine: "I need to talk to my spouse first.",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“That makes sense. Just so I understand... what do you think they’ll want to know?”",
      },
      {
        label: "Let’s suppose",
        say: "“Let’s suppose they’re on board with it... what do you see happening next?”",
      },
      {
        label: "Commit",
        say: "“Do you feel like it’d help if they joined the session with you?”",
      },
    ],
  },
  {
    id: "06",
    title: "Just send me the link / the info.",
    prospectLine: "Just send me the link / the info.",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“Yeah, I can do that for sure. Just so I send the right thing... what exactly are you looking for?” Then start situation questions.",
      },
      {
        label: "Let’s suppose",
        say: "“Let’s suppose you go through it and it’s what you’re looking for... what would you want the next step to be?”",
      },
    ],
  },
  {
    id: "07",
    title: "Webinars never helped me.",
    prospectLine: "Webinars never helped me.",
    tracks: [
      {
        label: "Find the real concern, then clarify",
        say: "“What happened with the last one?” ... “What do you mean by that?”",
      },
      {
        label: "Back to engagement",
        say: "“So I’m curious... what would need to be different this time?” ... “Why is that important to you now, though?”",
      },
    ],
  },
  {
    id: "08",
    title: "Is this legit? Any testimonials?",
    prospectLine: "Is this legit? Any testimonials?",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“Yeah, I can send those for sure. Just so I send the right ones... what specifically would you like to see?”",
      },
      {
        label: "Let’s suppose",
        say: "“Let’s pretend for a moment they show [coach] solving the same problem you have... where do you feel we should go from there?”",
      },
    ],
    rule: "Approved proof only.",
  },
  {
    id: "09",
    title: "I’m not interested.",
    prospectLine: "I’m not interested.",
    tracks: [
      {
        label: "Agree, then find the real concern",
        say: "“That’s not a problem... the session might not even be for you. Just curious, what made you register in the first place?”",
      },
    ],
    rule: "If they don’t re-engage, thank them and let them go.",
  },
];

export const NEPQ_INTEGRITY_RULES = [
  "Never drop the price or offer a free seat to save the call.",
  "Approved proof only.",
  "Book a seat or a set time, never just “I’ll call you.”",
  "If 09 doesn’t re-engage, thank them and let them go.",
] as const;

const OBJECTION_BY_ID = new Map(NEPQ_OBJECTIONS.map((item) => [item.id, item]));

export function isNepqObjectionId(value: string): value is NepqObjectionId {
  return (NEPQ_OBJECTION_IDS as readonly string[]).includes(value);
}

export function getNepqObjection(id: string): NepqObjection | undefined {
  return isNepqObjectionId(id) ? OBJECTION_BY_ID.get(id) : undefined;
}

export function showsNepqScriptGuide(scenarioId: string): boolean {
  return scenarioId === NEPQ_DRILL_SCENARIO_ID || scenarioId.startsWith("nepq-") || scenarioId.startsWith("objection-");
}

export function objectionCopyText(objection: NepqObjection): string {
  return [
    `${objection.id} · “${objection.title}”`,
    ...objection.tracks.map((track) => track.say),
    objection.rule ?? "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function patternCopyText(): string {
  return [
    "The six-step pattern (use on every objection)",
    ...NEPQ_SIX_STEP_PATTERN.map((step) => {
      const note = step.note ? ` ${step.note}` : "";
      return `${step.n}. ${step.name} (${step.tone}): ${step.say}${note}`;
    }),
  ].join("\n");
}

function shuffleIds(ids: NepqObjectionId[], random: () => number): NepqObjectionId[] {
  const next = ids.slice();
  for (let index = next.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    const current = next[index]!;
    next[index] = next[swap]!;
    next[swap] = current;
  }
  return next;
}

export function resolveDrillPick(
  request: { mode?: unknown; objection?: unknown } | undefined,
  random: () => number = Math.random,
): NepqDrillPick {
  const mode = request?.mode === "random" || request?.mode === "multi" ? request.mode : "single";
  if (mode === "random") {
    const id = NEPQ_OBJECTION_IDS[Math.floor(random() * NEPQ_OBJECTION_IDS.length)] ?? "01";
    return { mode, ids: [id] };
  }
  if (mode === "multi") {
    return { mode, ids: shuffleIds([...NEPQ_OBJECTION_IDS], random).slice(0, 3) };
  }
  const objection = typeof request?.objection === "string" ? request.objection : "01";
  const id = isNepqObjectionId(objection) ? objection : "01";
  return { mode: "single", ids: [id] };
}

export function encodeDrillNode(pick: NepqDrillPick, node: string): string {
  return `nepq:${pick.mode}:${pick.ids.join(",")}:${node}`;
}

export function parseDrillNode(nodeId: string): { pick: NepqDrillPick; node: string } | null {
  const match = /^nepq:(single|random|multi):((?:0[1-9])(?:,0[1-9]){0,8}):([a-z0-9-]+)$/.exec(nodeId);
  if (!match) return null;
  const ids = match[2]!.split(",").filter(isNepqObjectionId);
  if (ids.length === 0) return null;
  return {
    pick: { mode: match[1] as NepqDrillMode, ids },
    node: match[3]!,
  };
}

export function drillOpeningLine(pick: NepqDrillPick): string {
  const first = getNepqObjection(pick.ids[0] ?? "01");
  return `Hey. ${first?.prospectLine ?? "I’ll just watch the replay."}`;
}

export function drillObjectionFocus(pick: NepqDrillPick): string {
  return pick.ids
    .map((id) => getNepqObjection(id)?.prospectLine)
    .filter(Boolean)
    .join(" / ");
}

export function nepqDrillPersona(pick: NepqDrillPick): string {
  const lines = pick.ids.map((id) => {
    const objection = getNepqObjection(id);
    return `${id} “${objection?.prospectLine ?? ""}”`;
  });
  const sequence =
    pick.ids.length > 1
      ? `Raise these objections in this order, one at a time: ${lines.join("; ")}. After they handle one with questions, raise the next.`
      : `Your objection on this call is ${lines[0]}. Deliver it in your first reply if you have not said it yet.`;
  return [
    "You are Jordan Hale, a webinar registrant for Coach Sam's Scale Your Coaching training. You signed up because you have been stuck at about five clients. You are polite, a little guarded, and honest once someone asks a real question.",
    sequence,
    "If the salesperson agrees first, stays curious, asks what you mean, explores how long the problem has lasted or how it affects you, uses a let's suppose question, and asks for a seat or an exact calendar time, open up and answer. Share that the five-client stall has lasted almost a year and you do not want to go back to a job.",
    "If they argue, rebut, lecture, drop the price, offer a free seat, invent proof, or say they will just call you later, stay closed and repeat the concern.",
    "If this is objection 09 and they ask what made you register, you may share the five-client stall. If they thank you and let you go after you stay uninterested, end politely.",
    "Stay in character. One to three spoken sentences. No markdown, no coaching.",
  ].join(" ");
}

export function nepqScoringInstructions(pick: NepqDrillPick | null): string {
  const objections = (pick?.ids ?? [...NEPQ_OBJECTION_IDS])
    .map((id) => {
      const objection = getNepqObjection(id);
      return `${id} “${objection?.title ?? ""}”`;
    })
    .join("; ");
  return [
    "You are a NEPQ objection-handling coach for LoyaltyPower7. Score only the trainee. Return one JSON object and no markdown.",
    "Score against the six-step pattern used on every objection: 1 agree first, 2 find the real concern, 3 clarify with what do you mean, 4 back to engagement and impact, 5 let's suppose, 6 commit to a seat or an exact calendar time.",
    `Objections in this session: ${objections}.`,
    "Integrity rules: never drop the price or offer a free seat; approved proof only; book a seat or exact calendar time, never a vague I'll call you; if objection 09 does not re-engage, thank them and let them go.",
    "If the trainee drops the price, offers a free seat, argues, or ends with I'll call you, keep objections and closing at or below 40.",
    "Rubric: 0-40 missed the pattern or broke an integrity rule. 41-60 unfinished: no agree-first, no real-concern question, or no next step. 61-75 used some steps but skipped clarify, engagement, or let's suppose. 76-90 ran the pattern and booked a seat or exact time. 91-100 is rare and only for a complete pattern with a clean next step.",
    "Keys: rapport, discovery, objections, value, closing (integers 0-100), summary (string), strengths (string[]), improvements (string[]), betterLines ({moment, line}[]), evidence (string[]).",
    "evidence must be 1 to 3 short quotes copied from the trainee lines, not paraphrased.",
    "betterLines should offer a spoken line from the NEPQ word tracks.",
  ].join("\n");
}
