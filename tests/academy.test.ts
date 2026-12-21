import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { courseAudioCacheKey, courseNarrationText } from "../shared/course/audio.ts";
import { courseModules, courseScreens, getCourseModule } from "../shared/course/modules.ts";
import { getScenario, scenarios } from "../shared/scenarios/index.ts";

test("modules 2 to 5 keep speaker-note narration and server-only answer keys", () => {
  const expected = [
    ["tfp-m2", 38, "BDCCABDACB"],
    ["coaches-m3", 35, "BDACDBCABC"],
    ["nepq-m4", 37, "BBCDACABDC"],
    ["hris-m5", 53, "BACDBACBDA"],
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
  const client = readFileSync("shared/course/academy-views.ts", "utf8") + readFileSync("shared/course/hris-views.ts", "utf8") + readFileSync("src/course/AcademyDeck.tsx", "utf8");
  assert.equal(client.includes("BDCCABDACB"), false);
  assert.equal(client.includes("BDACDBCABC"), false);
  assert.equal(client.includes("BBCDACABDC"), false);
  assert.equal(client.includes("BACDBACBDA"), false);
});

test("course TTS text is taken from the module notes and the cache key follows that text", async () => {
  const text = courseNarrationText("tfp-m2", "m2-title");
  assert.ok(text?.includes("Overview of The Funnel Pros"));
  assert.equal(courseNarrationText("nepq-m1", "title"), null);
  assert.equal(courseNarrationText("tfp-m2", "not-a-screen"), null);
  assert.equal(courseNarrationText("tfp-m2", "m2-result"), null);
  const hris = courseNarrationText("hris-m5", "m5-title");
  assert.ok(hris?.includes("Enterprise HRIS Onboarding"));
  assert.equal(courseNarrationText("hris-m5", "m5-result"), null);
  assert.match(readFileSync("src/pages/CoursePage.tsx", "utf8"), /Five modules/);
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

test("module 5 covers the HRIS screens, redacted assets, and server-graded assessment", async () => {
  const { existsSync } = await import("node:fs");
  const { ACADEMY_VIEWS } = await import("../shared/course/academy-views.ts");
  const { gradeCourseQuiz, presentCourse } = await import("../shared/course/progress.ts");
  const courseModule = getCourseModule("hris-m5");
  assert.ok(courseModule);
  assert.equal(courseModule.passCorrect, 8);
  assert.equal(courseModule.quiz.length, 10);
  const screens = courseScreens(courseModule);
  assert.equal(screens.length, 53);
  assert.equal(screens.at(-1)?.id, "m5-takeaways");
  const shots = [
    "01-dashboard.png",
    "02-profile-201.png",
    "02b-profile-employment.png",
    "02c-profile-govids-bank.png",
    "02d-profile-201-vault.png",
    "03-leave.png",
    "03b-leave-form-modal.png",
    "04-payslips.png",
    "05-commissions.png",
    "06-reimbursements.png",
    "06b-reimbursement-modal.png",
    "07-contractor-billing.png",
    "07b-invoice-modal.png",
    "08-attendance-dtr.png",
    "08b-dtr-dispute-modal.png",
    "08c-schedule-change-modal.png",
    "08d-dtr-punch-modal.png",
    "09-loans.png",
    "09b-loan-modal.png",
    "10-memos.png",
    "11-handbook.png",
    "12-onboarding.png",
    "12b-exit-clearance.png",
  ];
  for (const file of shots) assert.equal(existsSync(`public/course/hris/${file}`), true, file);
  for (const slide of screens) {
    assert.ok(ACADEMY_VIEWS[slide.id], slide.id);
    if (slide.id !== "m5-result") {
      assert.ok(slide.transcript.length > 40, slide.id);
      assert.ok(slide.transcript.length <= 900, slide.id);
    }
  }
  assert.equal(ACADEMY_VIEWS["m5-pipeline"]?.kind, "pipeline");
  assert.equal(ACADEMY_VIEWS["m5-checklist"]?.kind, "checklist");
  assert.equal(ACADEMY_VIEWS["m5-quickref"]?.kind, "table");
  assert.equal(["m5-qc-dtr", "m5-qc-claims", "m5-qc-billing", "m5-qc-onboard"].every((id) => ACADEMY_VIEWS[id]?.kind === "qc"), true);
  const presented = presentCourse(new Set(), []);
  const shown = presented.modules.find((item) => item.id === "hris-m5");
  assert.equal(shown?.quiz.questions.every((question) => !("answer" in question)), true);
  assert.match(shown?.screens.find((screen) => screen.id === "m5-title")?.audio ?? "", /^\/api\/course\/modules\/hris-m5\/audio\?screen=m5-title$/);
  const perfect = gradeCourseQuiz(courseModule, courseModule.quiz.map((question) => question.answer));
  assert.equal(perfect.passed, true);
  const seven = gradeCourseQuiz(
    courseModule,
    courseModule.quiz.map((question, index) => (index < 3 ? (question.answer + 1) % 4 : question.answer)),
  );
  assert.equal(seven.score, 7);
  assert.equal(seven.passed, false);
  const copy = JSON.stringify(ACADEMY_VIEWS) + readFileSync("shared/course/hris-module.ts", "utf8");
  assert.equal(/default password|starter password is|password123/i.test(copy), false);
});
