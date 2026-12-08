import assert from "node:assert/strict";
import { test } from "node:test";
import { accessGranted } from "../shared/access.ts";
import { lessonCount, modules } from "../shared/modules/index.ts";
import { toPublicModule, toPublicScenario } from "../shared/public.ts";
import { scenarios } from "../shared/scenarios/index.ts";
import { advanceScript, classifyIntent } from "../shared/script.ts";
import { scoreTranscript } from "../shared/scoring.ts";

test("tutorial library has real modules, lessons, and quizzes", () => {
  assert.ok(modules.length >= 6);
  assert.ok(lessonCount() >= 12);
  const lessonIds = new Set<string>();
  for (const module of modules) {
    assert.ok(module.lessons.length >= 2, module.id);
    assert.ok(module.quiz.length >= 4, module.id);
    assert.ok(module.practice.length > 40, module.id);
    for (const lesson of module.lessons) {
      assert.equal(lessonIds.has(lesson.id), false, lesson.id);
      lessonIds.add(lesson.id);
      assert.ok(lesson.steps.length >= 3, lesson.id);
      assert.ok(lesson.tips.length >= 1, lesson.id);
    }
    for (const question of module.quiz) {
      assert.ok(question.choices.length >= 3, question.id);
      assert.ok(question.answer >= 0 && question.answer < question.choices.length, question.id);
      assert.ok(question.explanation.length > 20, question.id);
    }
    const pub = toPublicModule(module);
    for (const question of pub.quiz) {
      assert.equal("answer" in question, false);
      assert.equal("explanation" in question, false);
    }
  }
});

test("call library has six-plus scenarios with intact scripts", () => {
  assert.ok(scenarios.length >= 6);
  const ids = new Set<string>();
  for (const scenario of scenarios) {
    assert.equal(ids.has(scenario.id), false, scenario.id);
    ids.add(scenario.id);
    assert.ok(scenario.goals.length >= 3, scenario.id);
    assert.ok(scenario.suggestedLines.length >= 3, scenario.id);
    assert.ok(scenario.nodes[scenario.startNode], scenario.id);
    for (const [nodeId, node] of Object.entries(scenario.nodes)) {
      const targets = [node.fallback.next, ...Object.values(node.on).map((reply) => reply?.next)];
      for (const target of targets) {
        assert.ok(target === "end" || scenario.nodes[target ?? ""], `${scenario.id} ${nodeId} -> ${target}`);
      }
    }
    const pub = toPublicScenario(scenario);
    assert.equal("nodes" in pub, false);
    assert.equal("aiPersona" in pub, false);
    assert.equal("suggestedLines" in pub, false);
  }
});

test("intent classification hears questions, closes, and pressure", () => {
  assert.equal(
    classifyIntent("When a new patient calls and the desk is busy, what happens?"),
    "discovery",
  );
  assert.equal(classifyIntent("Thursday at 7:30am. I'll send the calendar invite."), "close");
  assert.equal(classifyIntent("You're stupid if you don't buy today."), "pushy");
  assert.equal(classifyIntent("I hear you. I'm not here to replace your website guy."), "handle");
  assert.equal(classifyIntent(""), "unclear");
});

test("scripted prospect advances when the trainee asks a real question", () => {
  const scenario = scenarios.find((item) => item.id === "cold-dental");
  assert.ok(scenario);
  const first = advanceScript(scenario, scenario.startNode, "Maria, did I catch you between patients?", 1);
  assert.equal(first.intent, "rapport");
  assert.equal(first.next, "curious");
  const second = advanceScript(
    scenario,
    first.next,
    "When a new patient calls and the front desk is with someone, what happens?",
    2,
  );
  assert.equal(second.intent, "discovery");
  assert.match(second.say, /voicemail|new-patient/i);
  const forced = advanceScript(scenario, "pain", "still talking", 9);
  assert.equal(forced.next, "end");
});

test("rule scoring rewards a real call and starves an empty one", () => {
  const scenario = scenarios.find((item) => item.id === "cold-dental");
  assert.ok(scenario);
  const empty = scoreTranscript({
    traineeLines: [],
    prospectFirstName: "Maria",
    business: scenario.persona.business,
    objectionFocus: scenario.objectionFocus,
    suggestedLines: scenario.suggestedLines,
  });
  assert.equal(empty.overall, 0);
  assert.equal(empty.source, "rules");
  assert.equal(empty.betterLines.length, 3);

  const strong = scoreTranscript({
    traineeLines: [
      "Maria, this is Alex with LoyaltyPower7. I'll be brief. Is this a bad time?",
      "When a new patient calls and the front desk is busy, what happens to that call?",
      "I hear you. A missed call is the cost of an empty chair, not a new website.",
      "Let's book 15 minutes Thursday at 7:30am. I'll send the calendar invite.",
    ],
    prospectFirstName: "Maria",
    business: scenario.persona.business,
    objectionFocus: scenario.objectionFocus,
    suggestedLines: scenario.suggestedLines,
  });
  assert.ok(strong.discovery > empty.discovery);
  assert.ok(strong.closing >= 70);
  assert.ok(strong.overall > 60);
  assert.ok(strong.strengths.length >= 1);

  const discounted = scoreTranscript({
    traineeLines: ["I can do it for half off if you sign today."],
    prospectFirstName: "Denise",
    business: "Carter & Co. Bookkeeping",
    objectionFocus: "The monthly cost is too high.",
    suggestedLines: scenario.suggestedLines,
  });
  assert.match(discounted.improvements[0] ?? "", /price/i);
});

test("an empty team code leaves the floor open and a wrong code does not", async () => {
  assert.equal(await accessGranted(undefined, ""), "ok");
  assert.equal(await accessGranted(undefined, "   "), "ok");
  assert.equal(await accessGranted("", "floor-key"), "missing");
  assert.equal(await accessGranted("nope", "floor-key"), "invalid");
  assert.equal(await accessGranted(" floor-key ", "floor-key"), "ok");
});
