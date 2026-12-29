import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getAcademyLesson } from "../shared/course/rep-academy.ts";
import { advanceNepqDrill, startNepqDrillNode } from "../shared/nepq-drill.ts";
import {
  NEPQ_DRILL_SCENARIO_ID,
  NEPQ_OBJECTIONS,
  NEPQ_SIX_STEP_PATTERN,
  encodeDrillNode,
  objectionCopyText,
  parseDrillNode,
  patternCopyText,
  resolveDrillPick,
  showsNepqScriptGuide,
} from "../shared/nepq-objections.ts";
import { scoreNepqObjections } from "../shared/nepq-scoring.ts";
import { applyScoreCap } from "../shared/score-cap.ts";
import { scenarios } from "../shared/scenarios/index.ts";

const VERBATIM_PATTERN = [
  "“That’s not a problem.” / “Yeah, I can do that for sure...”",
  "“Just so I send you the right thing... what exactly are you looking for?”",
  "“What do you mean by that?” / “I’m not sure I quite understand?”",
  "“How long has that been going on?” ... “Has that had an impact on you? In what way?”",
  "“Let’s suppose you’re on live and [coach] helps you fix [problem]... what do you see happening next?”",
  "“Do you feel like this could be the... answer for you?”",
];

const VERBATIM_TRACKS = [
  "“Yeah, for sure, that’s not a problem. Just curious... what were you hoping to get out of the session?”",
  "“How long has that been going on?” ... “If you could fix that, what would that do for you... personally?”",
  "“Let’s suppose you’re on live and [coach] answers that for you directly... do you feel like that could be the... answer for you?”",
  "“That’s not a problem. If you have your calendar handy, let’s book a specific time now... so you don’t have to chase me down, and vice versa. Would that work for you?”",
  "If they miss the booked time, wait two minutes, then call: “Hey [name], it’s just [you] getting back to you.”",
  "“I can appreciate that. Tell me, if you did have the money, is this something that would work for you?”",
  "(“Yeah, probably.”) “How do you think you could resolve that... so you can [what they said they want]?”",
  "Never drop the price or offer a free seat to save the call.",
  "“That’s no problem at all. When do you think you’ll have thought it over?” Then book that exact time.",
  "“Before I go... what were you wanting to go over in your mind?” Their answer is the real objection, so run the pattern on it.",
  "“That makes sense. Just so I understand... what do you think they’ll want to know?”",
  "“Let’s suppose they’re on board with it... what do you see happening next?”",
  "“Do you feel like it’d help if they joined the session with you?”",
  "“Yeah, I can do that for sure. Just so I send the right thing... what exactly are you looking for?” Then start situation questions.",
  "“Let’s suppose you go through it and it’s what you’re looking for... what would you want the next step to be?”",
  "“What happened with the last one?” ... “What do you mean by that?”",
  "“So I’m curious... what would need to be different this time?” ... “Why is that important to you now, though?”",
  "“Yeah, I can send those for sure. Just so I send the right ones... what specifically would you like to see?”",
  "“Let’s pretend for a moment they show [coach] solving the same problem you have... where do you feel we should go from there?”",
  "Approved proof only.",
  "“That’s not a problem... the session might not even be for you. Just curious, what made you register in the first place?”",
  "If they don’t re-engage, thank them and let them go.",
];

test("NEPQ script data keeps Nec's six-step pattern and all nine word tracks verbatim", () => {
  assert.deepEqual(
    NEPQ_SIX_STEP_PATTERN.map((step) => step.say),
    VERBATIM_PATTERN,
  );
  assert.equal(NEPQ_SIX_STEP_PATTERN[5]?.note, "Book a seat or a set time, never just “I’ll call you.”");
  assert.equal(NEPQ_OBJECTIONS.length, 9);
  const blob = NEPQ_OBJECTIONS.map((objection) => objectionCopyText(objection)).join("\n");
  for (const line of VERBATIM_TRACKS) {
    assert.equal(blob.includes(line), true, line);
  }
  assert.match(patternCopyText(), /The six-step pattern/);
});

test("the original 12 role-play scenarios stay, and the NEPQ drill is added", () => {
  const ids = scenarios.map((scenario) => scenario.id);
  for (const id of [
    "cold-dental",
    "inbound-hvac",
    "discovery-tutoring",
    "demo-detail",
    "objection-price",
    "objection-info",
    "objection-webguy",
    "objection-partner",
    "close-fitness",
    "nepq-webinar-invite",
    "nepq-close-low-ticket",
    "nepq-close-high-ticket",
  ]) {
    assert.equal(ids.includes(id), true, id);
  }
  assert.equal(ids.includes(NEPQ_DRILL_SCENARIO_ID), true);
  assert.equal(scenarios.length, 13);
});

test("drill selection can lock one objection, draw at random, or run a multi-objection set", () => {
  assert.deepEqual(resolveDrillPick({ mode: "single", objection: "07" }), { mode: "single", ids: ["07"] });
  assert.deepEqual(resolveDrillPick({ mode: "random" }, () => 0), { mode: "random", ids: ["01"] });
  const multi = resolveDrillPick({ mode: "multi" }, () => 0);
  assert.equal(multi.mode, "multi");
  assert.equal(multi.ids.length, 3);
  assert.equal(new Set(multi.ids).size, 3);
  const encoded = startNepqDrillNode({ mode: "single", ids: ["03"] });
  assert.deepEqual(parseDrillNode(encoded), { pick: { mode: "single", ids: ["03"] }, node: "o03-start" });
  assert.equal(parseDrillNode(encodeDrillNode({ mode: "multi", ids: ["01", "04", "09"] }, "o04-open"))?.pick.ids.join(","), "01,04,09");
});

test("the scripted NEPQ prospect opens up after agree-first questions and pushes back on a discount", () => {
  const start = startNepqDrillNode({ mode: "single", ids: ["01"] });
  const opened = advanceNepqDrill(start, "Yeah, for sure, that's not a problem. What were you hoping to get out of the session?", 1);
  assert.match(opened.say, /five clients/i);
  const pushed = advanceNepqDrill(start, "I can drop the price and give you a free seat.", 1);
  assert.match(pushed.say, /free seat|price/i);
  const vague = advanceNepqDrill(start, "No worries, I'll call you later.", 1);
  assert.match(vague.say, /real time|calendar/i);
});

test("NEPQ grading rewards the six-step pattern and caps integrity breaks", () => {
  const strong = scoreNepqObjections({
    traineeLines: [
      "Yeah, for sure, that's not a problem. Just curious... what were you hoping to get out of the session?",
      "What do you mean by that?",
      "How long has that been going on? Has that had an impact on you?",
      "Let's suppose you're on live and Sam answers that for you directly... do you feel like that could be the answer for you?",
      "Thursday at 8. I'll book the seat on the calendar now.",
    ],
    suggestedLines: [],
    pick: { mode: "single", ids: ["01"] },
  });
  assert.ok(strong.objections >= 70);
  assert.ok(strong.closing >= 70);
  assert.equal(strong.source, "rules");

  const broken = scoreNepqObjections({
    traineeLines: ["I can drop the price and give you a free seat. I'll call you later."],
    suggestedLines: [],
    pick: { mode: "single", ids: ["03"] },
  });
  assert.ok(broken.objections <= 40);
  assert.match(broken.improvements.join(" "), /price|free seat|I'll call you/i);

  const capped = applyScoreCap(strong, ["I can drop the price."], { mode: "single", ids: ["03"] });
  assert.equal(capped.overall, 40);
});

test("the script guide helpers cover NEPQ and objection scenarios", () => {
  assert.equal(showsNepqScriptGuide(NEPQ_DRILL_SCENARIO_ID), true);
  assert.equal(showsNepqScriptGuide("nepq-webinar-invite"), true);
  assert.equal(showsNepqScriptGuide("objection-price"), true);
  assert.equal(showsNepqScriptGuide("cold-dental"), false);
  const ui = readFileSync("src/NepqScriptGuide.tsx", "utf8") + readFileSync("src/pages/CallPage.tsx", "utf8");
  assert.equal(ui.includes("nepq-script-guide"), true);
  assert.equal(ui.includes("Copy word track"), true);
});

test("F4 pocket card stays synced with the verbatim script and links to Role-Play", () => {
  const lesson = getAcademyLesson("f4f");
  assert.ok(lesson);
  const text = JSON.stringify(lesson.blocks);
  for (const line of VERBATIM_PATTERN) {
    assert.equal(text.includes(line), true, line);
  }
  for (const line of VERBATIM_TRACKS) {
    assert.equal(text.includes(line), true, line);
  }
  const pages = readFileSync("src/pages/RepAcademyPages.tsx", "utf8");
  assert.equal(pages.includes("Practice in Role-Play"), true);
  assert.equal(pages.includes("/practice/nepq-objection-drill"), true);
  const practice = readFileSync("src/pages/PracticePages.tsx", "utf8");
  assert.equal(practice.includes("nepq-drill-card"), true);
  assert.equal(practice.includes("start-chat"), true);
  assert.equal(practice.includes("start-call"), true);
});
