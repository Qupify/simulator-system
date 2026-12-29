import { NEPQ_DRILL_SCENARIO_ID, NEPQ_OBJECTIONS, nepqDrillPersona, resolveDrillPick } from "../nepq-objections.ts";
import { replies } from "../script.ts";
import type { Scenario } from "../types.ts";

const defaultPick = resolveDrillPick({ mode: "single", objection: "01" }, () => 0);

export const nepqObjectionDrill: Scenario = {
  id: NEPQ_DRILL_SCENARIO_ID,
  title: "NEPQ Objection Handling",
  difficulty: "Core",
  minutes: 10,
  summary:
    "Practice Nec's six-step NEPQ pattern on the nine live objections. Pick one objection, draw a random one, or run a three-objection drill. Agree first, stay curious, and book a seat or an exact time.",
  setting: "You are on a live invite or ticket call with a webinar registrant. They will raise one of the nine F4 objections.",
  persona: {
    name: "Jordan Hale",
    role: "Coach",
    business: "Hale Coaching",
    temperament: "Polite, guarded, and honest once you ask a real question.",
    context:
      "Jordan registered for Coach Sam's Scale Your Coaching training and is stuck at about five clients. They will raise a real objection instead of arguing about features.",
  },
  goals: [
    "Agree first, then find the real concern behind the objection.",
    "Clarify, go back to engagement, and use a let's suppose question.",
    "Book a seat or an exact calendar time. Never drop the price, offer a free seat, or say I'll just call you.",
  ],
  objectionFocus: NEPQ_OBJECTIONS.map((item) => item.prospectLine).join(" · "),
  openingLine: "Hey. I’ll just watch the replay.",
  startNode: "start",
  wrapUp: "I need to go. If we're doing this, put a real time on the calendar.",
  closedLine: "Okay. Thursday at 8. I'll take the seat.",
  aiPersona: nepqDrillPersona(defaultPick),
  suggestedLines: [
    {
      moment: "Agree first",
      line: "Yeah, for sure, that's not a problem. Just curious... what were you hoping to get out of the session?",
    },
    {
      moment: "Clarify",
      line: "What do you mean by that?",
    },
    {
      moment: "Engagement",
      line: "How long has that been going on? Has that had an impact on you? In what way?",
    },
    {
      moment: "Let's suppose",
      line: "Let's suppose you're on live and Sam answers that for you directly... do you feel like that could be the answer for you?",
    },
    {
      moment: "Commit",
      line: "Do you feel like this could be the answer for you? Thursday at 8, I'll put the seat on the calendar now.",
    },
  ],
  nodes: {
    start: replies({
      handle: ["Honestly? I hoped it would help me get past five clients.", "open"],
      discovery: ["I've been stuck at about five clients for almost a year.", "open"],
      rapport: ["Hey. I'll just watch the replay.", "start"],
      pitch: ["If this is a pitch, I'll just watch the replay.", "start"],
      close: ["Slow down. You haven't asked what I actually need.", "start"],
      info: ["A replay link is how I forget this.", "start"],
      pushy: ["Don't argue with me.", "start"],
      fallback: ["I'll just watch the replay.", "start"],
    }),
    open: replies({
      discovery: ["Almost a year. If nothing changes I'll probably be back in a job.", "ready"],
      handle: ["Yeah. That's the real reason I signed up.", "ready"],
      close: ["Thursday at 8 could work if you put it on the calendar now.", "done"],
      rapport: ["Thanks for asking instead of pushing.", "open"],
      pitch: ["Now it sounds like a sales call.", "start"],
      info: ["Don't just send a link.", "start"],
      pushy: ["Ease up.", "start"],
      fallback: ["Ask me how long this has been going on.", "open"],
    }),
    ready: replies({
      close: ["Yeah. I think that could be the answer. Thursday at 8. Book the seat.", "done"],
      discovery: ["Live would let me ask Sam about the five-client stall.", "ready"],
      handle: ["If we lock a time now, I won't talk myself out of it.", "ready"],
      rapport: ["Good. Say the next step.", "ready"],
      pitch: ["Don't add a checkout speech.", "start"],
      info: ["A link later is how this dies.", "ready"],
      pushy: ["I already said I'm open. Don't pile on.", "ready"],
      fallback: ["Book a seat or a real time.", "ready"],
    }),
    done: replies({
      close: ["Booked. I'll be there.", "done"],
      discovery: ["The reason is the five-client stall.", "done"],
      rapport: ["Thanks. That didn't feel like a pitch.", "done"],
      handle: ["We're good.", "done"],
      pitch: ["Don't add more now.", "done"],
      info: ["I already took the seat.", "done"],
      pushy: ["We're done.", "done"],
      fallback: ["See you Thursday.", "done"],
    }),
  },
};
