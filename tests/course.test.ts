import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  AGENDA_COPY,
  COMPARE_COPY,
  COURSE_SCREEN_IDS,
  FLOW7_COPY,
  OBJECTIVE_COPY,
  PRACTICE_COPY,
  QC1_COPY,
  REFLECT1_COPY,
  REFLECT2_COPY,
  TONALITY_COPY,
  WHY_CALL_COPY,
} from "../shared/course/copy.ts";
import { courseLessonCount, courseModules, courseScreenCount, courseScreens, findCourseNarration, findCourseSlide } from "../shared/course/modules.ts";
import { coursePieces, gradeCourseQuiz, lessonSeenStatus, presentCourse } from "../shared/course/progress.ts";
import { getScenario } from "../shared/scenarios/index.ts";

const courseModule = courseModules[0];

test("the sales academy module has every lesson, 36 screens, and assessment question", () => {
  assert.ok(courseModule);
  assert.equal(courseModules.length, 5);
  assert.equal(courseModules[1]?.id, "tfp-m2");
  assert.equal(courseModules[2]?.id, "coaches-m3");
  assert.equal(courseModules[3]?.id, "nepq-m4");
  assert.equal(courseModules[4]?.id, "hris-m5");
  assert.equal(courseModule.id, "nepq-m1");
  assert.equal(courseModule.lessons.length, 8);
  assert.equal(courseModule.lessons.length, 8);
  assert.equal(courseLessonCount(), 40);
  assert.equal(courseScreenCount(), 36);
  assert.equal(courseModule.quiz.length, 10);
  assert.equal(courseModule.passCorrect, 8);
  assert.equal(courseModule.quizNarration.length, 6);
  const screens = courseScreens(courseModule);
  assert.deepEqual(
    screens.map((screen) => screen.id),
    [...COURSE_SCREEN_IDS],
  );
  assert.equal(screens.at(-1)?.id, "takeaways");
  assert.equal(screens.findIndex((screen) => screen.id === "result") < screens.findIndex((screen) => screen.id === "takeaways"), true);
  const slideIds = new Set<string>();
  for (const lesson of courseModule.lessons) {
    assert.ok(lesson.slides.length > 0, lesson.id);
    for (const slide of lesson.slides) {
      assert.equal(slideIds.has(slide.id), false, slide.id);
      slideIds.add(slide.id);
      if (slide.id !== "result") assert.ok(slide.transcript.length > 40, slide.id);
      if (slide.audio) assert.equal(existsSync(`public/course/audio/${slide.id}.mp3`), true, slide.id);
    }
  }
  assert.equal(slideIds.size, 36);
  assert.equal(findCourseSlide("sample-call")?.slide.transcript.includes("sample call"), true);
  assert.equal(findCourseSlide("result")?.slide.audio, false);
  assert.equal(findCourseNarration("quiz1")?.transcript.includes("Question 1"), true);
  assert.equal(findCourseNarration("assess-intro")?.transcript.includes("final assessment"), true);
  for (const clip of courseModule.quizNarration) {
    if (clip.audio) assert.equal(existsSync(`public/course/audio/${clip.id}.mp3`), true, clip.id);
  }
  assert.equal(existsSync("public/course/img/logo.png"), true);
  assert.equal(existsSync("public/course/img/ic2_1.png"), true);
  assert.equal(existsSync("public/course/img/ic15_1.png"), true);
  assert.equal(existsSync("public/course/img/ic21_1.png"), true);
  assert.equal(existsSync("public/course/img/ic28_1.png"), true);
  const practice = courseModule.lessons.find((lesson) => lesson.id === "practice");
  assert.equal(practice?.scenarioId, "nepq-webinar-invite");
  assert.equal(getScenario("nepq-webinar-invite")?.title.includes("webinar"), true);
});

test("course copy matches the Netlify module word for word", () => {
  assert.equal(OBJECTIVE_COPY.heading, "Learning objectives — learners will be able to:");
  assert.equal(OBJECTIVE_COPY.items[2]?.body.includes("playful…"), true);
  assert.equal(WHY_CALL_COPY.registered, "Registered");
  assert.equal(WHY_CALL_COPY.showing, "Showing up");
  assert.equal(WHY_CALL_COPY.goalsHeading, "The 3 goals of every invite call");
  assert.equal(TONALITY_COPY.tones[1]?.body, "Gently asking them to clarify.");
  assert.equal(TONALITY_COPY.tones[2]?.body, "Showing you care about the impact.");
  assert.equal(TONALITY_COPY.tones[3]?.body, "Calmly testing how serious they are.");
  assert.equal(TONALITY_COPY.tones[4]?.body, "Lightening the mood, lowering guard.");
  assert.equal(TONALITY_COPY.hint, "Select each tone to see an example line.");
  assert.equal(REFLECT1_COPY.heading, "Pause and reflect");
  assert.equal(REFLECT1_COPY.intro.includes("Write your answers in your notes."), true);
  assert.equal(REFLECT2_COPY.intro, "Think of the objection you hear most from registrants. Use what you learned to plan a question-based response.");
  assert.equal(COMPARE_COPY.reveal, "Tap to reveal the NEPQ approach");
  assert.equal(FLOW7_COPY.items[0]?.text, "Calendar invite sent and accepted on the call");
  assert.equal(FLOW7_COPY.items[1]?.text, "Reminder channel confirmed (SMS, email, WhatsApp)");
  assert.equal(PRACTICE_COPY.steps[1]?.body, "A teammate plays the registrant, about 5 min each");
  assert.equal(PRACTICE_COPY.steps[2]?.body, "Use the checklist on the right");
  assert.equal(PRACTICE_COPY.scenarioId, "nepq-webinar-invite");
  assert.equal(AGENDA_COPY.tip, "Tip: select a part to jump to it, or use Next to go in order.");
  assert.equal(QC1_COPY.items.length, 4);
  const source = readFileSync("src/pages/CoursePage.tsx", "utf8");
  assert.equal(source.includes("Practice this call"), true);
  assert.equal(source.includes("nepq-webinar-invite") || source.includes("PRACTICE_COPY.scenarioId"), true);
  assert.equal(source.includes("question.answer"), false);
  assert.equal(source.includes("choices[question.answer]"), false);
});

test("the assessment is graded on the server and hidden from the course payload", () => {
  assert.ok(courseModule);
  const correct = courseModule.quiz.map((question) => question.answer);
  const perfect = gradeCourseQuiz(courseModule, correct);
  assert.equal(perfect.score, 10);
  assert.equal(perfect.passed, true);
  assert.deepEqual(perfect.wrong, []);

  const seven = correct.map((answer, index) => (index < 3 ? (answer + 1) % 4 : answer));
  const almost = gradeCourseQuiz(courseModule, seven);
  assert.equal(almost.score, 7);
  assert.equal(almost.passed, false);
  assert.deepEqual(almost.wrong, [0, 1, 2]);

  const eight = correct.map((answer, index) => (index < 2 ? (answer + 1) % 4 : answer));
  assert.equal(gradeCourseQuiz(courseModule, eight).passed, true);

  const junk = gradeCourseQuiz(courseModule, ["A", null]);
  assert.equal(junk.score, 0);
  assert.equal(junk.passed, false);

  const presented = presentCourse(new Set(), []);
  const quiz = presented.modules[0]?.quiz.questions ?? [];
  assert.equal(quiz.length, 10);
  assert.equal("answer" in (quiz[0] ?? {}), false);
  assert.equal(presented.modules[0]?.quiz.passed, false);
  assert.equal(presented.modules[0]?.screens.length, 36);
  assert.equal(presented.modules.length, 5);
  assert.equal(JSON.stringify(presented).includes('"answer"'), false);
  for (const academy of courseModules.slice(1)) {
    const key = academy.quiz.map((question) => "ABCD"[question.answer]).join("");
    const expected = academy.id === "tfp-m2" ? "BDCCABDACB" : academy.id === "coaches-m3" ? "BDACDBCABC" : academy.id === "nepq-m4" ? "BBCDACABDC" : "BACDBACBDA";
    assert.equal(key, expected);
    assert.equal(gradeCourseQuiz(academy, academy.quiz.map((question) => question.answer)).passed, true);
    const shown = presented.modules.find((item) => item.id === academy.id);
    assert.equal(shown?.screens.at(-1)?.id.endsWith("takeaways"), true);
    assert.equal(shown?.screens.some((screen) => screen.id.endsWith("result")), true);
    assert.equal(shown?.quiz.questions.every((question) => !("answer" in question)), true);
    assert.match(shown?.screens.find((screen) => screen.audio)?.audio ?? "", /^\/api\/course\/modules\//);
  }
  assert.equal(presented.modules[0]?.screens.find((screen) => screen.id === "title")?.audio, "/course/audio/title.mp3");
});

test("course progress counts a finished lesson and a passed assessment", () => {
  assert.ok(courseModule);
  const intro = courseModule.lessons[0];
  assert.ok(intro);
  assert.equal(lessonSeenStatus(intro.slides.map((slide) => slide.id), new Set()), "not_started");
  assert.equal(lessonSeenStatus(intro.slides.map((slide) => slide.id), new Set([intro.slides[0]?.id ?? ""])), "in_progress");
  const seen = new Set(courseModule.lessons.flatMap((lesson) => lesson.slides.map((slide) => slide.id)));
  const open = coursePieces(seen, []);
  assert.equal(open.filter((piece) => piece.moduleId === courseModule.id && piece.kind === "Lesson" && piece.status === "completed").length, courseModule.lessons.length);
  assert.equal(open.find((piece) => piece.kind === "Quiz")?.status, "not_started");
  const passed = coursePieces(seen, [{ moduleId: courseModule.id, score: 8, total: 10, at: "2026-12-15T00:00:00.000Z" }]);
  assert.equal(passed.find((piece) => piece.kind === "Quiz")?.status, "completed");
  const failed = coursePieces(new Set(), [{ moduleId: courseModule.id, score: 7, total: 10, at: "2026-12-15T00:00:00.000Z" }]);
  assert.equal(failed.find((piece) => piece.kind === "Quiz")?.status, "in_progress");
  assert.equal(failed.find((piece) => piece.kind === "Quiz")?.bestScore, 7);
  const resumed = presentCourse(new Set(["objective"]), [], "why-call");
  assert.equal(resumed.modules[0]?.lastSlideId, "why-call");
  assert.equal(resumed.modules[0]?.screens.find((screen) => screen.id === "objective")?.seen, true);
});

test("assessment gating requires 8 of 10 before takeaways unlock", () => {
  assert.ok(courseModule);
  const source = readFileSync("src/pages/CoursePage.tsx", "utf8");
  assert.equal(source.includes("Pass the assessment (8/10) to continue") || source.includes("RESULT_COPY.gate"), true);
  assert.equal(source.includes("disabled={last || gated}"), true);
  const seven = gradeCourseQuiz(
    courseModule,
    courseModule.quiz.map((question, index) => (index < 3 ? (question.answer + 1) % 4 : question.answer)),
  );
  assert.equal(seven.passed, false);
  const eight = gradeCourseQuiz(
    courseModule,
    courseModule.quiz.map((question, index) => (index < 2 ? (question.answer + 1) % 4 : question.answer)),
  );
  assert.equal(eight.passed, true);
});
