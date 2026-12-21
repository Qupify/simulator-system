import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { courseAudioCacheKey, courseNarrationText } from "../shared/course/audio.ts";
import { courseModules, courseScreens, getCourseModule } from "../shared/course/modules.ts";
import { getScenario, scenarios } from "../shared/scenarios/index.ts";

test("modules 2 to 4 keep speaker-note narration and server-only answer keys", () => {
  const expected = [
    ["tfp-m2", 38, "BDCCABDACB"],
    ["coaches-m3", 35, "BDACDBCABC"],
    ["nepq-m4", 37, "BBCDACABDC"],
  ] as const;
  for (const [id, screens, key] of expected) {
    const courseModule = getCourseModule(id);
    assert.ok(courseModule, id);
    assert.equal(courseModule.audio, "tts");
    assert.equal(courseScreens(courseModule).length, screens);
    assert.equal(courseModule.quiz.map((question) => "ABCD"[question.answer]).join(""), key);
    assert.equal(courseModule.passCorrect, 8);
    for (const slide of courseScreens(courseModule)) {
      if (slide.id.endsWith("result")) assert.equal(slide.audio, false);
      else assert.ok(slide.transcript.length > 40, slide.id);
    }
  }
  const client = readFileSync("shared/course/academy-views.ts", "utf8") + readFileSync("src/course/AcademyDeck.tsx", "utf8");
  assert.equal(client.includes("BDCCABDACB"), false);
  assert.equal(client.includes("BDACDBCABC"), false);
  assert.equal(client.includes("BBCDACABDC"), false);
});

test("course TTS text is taken from the module notes and the cache key follows that text", async () => {
  const text = courseNarrationText("tfp-m2", "m2-title");
  assert.ok(text?.includes("Overview of The Funnel Pros"));
  assert.equal(courseNarrationText("nepq-m1", "title"), null);
  assert.equal(courseNarrationText("tfp-m2", "not-a-screen"), null);
  assert.equal(courseNarrationText("tfp-m2", "m2-result"), null);
  const page = "https://sales.example/api/course/modules/tfp-m2/audio?screen=m2-title";
  const voice = "@cf/deepgram/aura-2-en:asteria";
  const first = await courseAudioCacheKey(page, text ?? "", voice);
  const again = await courseAudioCacheKey(`${page}&v=9-ffffffffffff`, text ?? "", voice);
  assert.equal(first, again);
  assert.match(first, /[?&]v=1-[0-9a-f]{12}$/);
  assert.notEqual(first, await courseAudioCacheKey(page, `${text} extra`, voice));
  const route = readFileSync("worker/course.ts", "utf8");
  assert.equal(route.includes('app.post("/api/course/modules/:moduleId/audio"'), true);
  assert.equal(route.includes("courseNarrationText"), true);
  assert.equal(route.includes("body.text"), false);
  const gate = readFileSync("worker/index.ts", "utf8");
  assert.equal(gate.includes('return c.json({ error: "Sign in required." }, 401)'), true);
});

test("the two NEPQ closing scenarios use distinct prospects and Module 4 prices", () => {
  const low = getScenario("nepq-close-low-ticket");
  const high = getScenario("nepq-close-high-ticket");
  assert.ok(low && high);
  assert.equal(low.title, "Close a low-ticket challenge ticket (NEPQ)");
  assert.equal(high.title, "Close a high-ticket enrollment call (NEPQ)");
  assert.notEqual(low.persona.name, "Maria Alvarez");
  assert.notEqual(high.persona.name, "Maria Alvarez");
  assert.notEqual(low.persona.name, high.persona.name);
  assert.match(low.summary, /\$97/);
  assert.match(low.summary, /\$197/);
  assert.match(high.summary, /\$15,000/);
  assert.match(high.summary, /\$1,000/);
  assert.equal(scenarios.some((scenario) => scenario.id === "nepq-webinar-invite"), true);
  const deck = readFileSync("src/course/AcademyDeck.tsx", "utf8");
  assert.equal(deck.includes("Practice low-ticket close"), true);
  assert.equal(deck.includes("Practice high-ticket close"), true);
  assert.equal(courseModules[0]?.id, "nepq-m1");
});
