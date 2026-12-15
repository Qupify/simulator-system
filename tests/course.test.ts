import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { courseLessonCount, courseModules, findCourseNarration, findCourseSlide } from "../shared/course/modules.ts";
import { coursePieces, gradeCourseQuiz, lessonSeenStatus, presentCourse } from "../shared/course/progress.ts";
import { getScenario } from "../shared/scenarios/index.ts";

const module = courseModules[0];

test("the sales academy module has every lesson, slide, and assessment question", () => {
  assert.ok(module);
  assert.equal(courseModules.length, 1);
  assert.equal(module.id, "nepq-m1");
  assert.equal(module.lessons.length, 7);
  assert.equal(courseLessonCount(), 7);
  assert.equal(module.quiz.length, 10);
  assert.equal(module.passCorrect, 8);
  assert.equal(module.quizNarration.length, 6);
  const slideIds = new Set<string>();
  let slides = 0;
  for (const lesson of module.lessons) {
    assert.ok(lesson.slides.length > 0, lesson.id);
    for (const slide of lesson.slides) {
      slides += 1;
      assert.equal(slideIds.has(slide.id), false, slide.id);
      slideIds.add(slide.id);
      assert.ok(slide.transcript.length > 40, slide.id);
      assert.ok(slide.blocks.length > 0, slide.id);
      if (slide.audio) assert.equal(existsSync(`public/course/audio/${slide.id}.mp3`), true, slide.id);
      for (const block of slide.blocks) {
        if (block.kind === "cards") {
          for (const card of block.items) {
            if (card.image) assert.equal(existsSync(`public${card.image}`), true, card.image);
          }
        }
      }
    }
  }
  assert.equal(slides, 29);
  assert.equal(findCourseSlide("sample-call")?.slide.transcript.includes("sample call"), true);
  assert.equal(findCourseNarration("quiz1")?.transcript.includes("Question 1"), true);
  for (const clip of module.quizNarration) {
    if (clip.audio) assert.equal(existsSync(`public/course/audio/${clip.id}.mp3`), true, clip.id);
  }
  assert.equal(existsSync("public/course/img/logo.png"), true);
  const practice = module.lessons.find((lesson) => lesson.id === "practice");
  assert.equal(practice?.scenarioId, "nepq-webinar-invite");
  assert.equal(getScenario("nepq-webinar-invite")?.title.includes("webinar"), true);
});

test("the assessment is graded on the server and hidden from the course payload", () => {
  assert.ok(module);
  const correct = module.quiz.map((question) => question.answer);
  const perfect = gradeCourseQuiz(module, correct);
  assert.equal(perfect.score, 10);
  assert.equal(perfect.passed, true);
  assert.deepEqual(perfect.wrong, []);

  const seven = correct.map((answer, index) => (index < 3 ? (answer + 1) % 4 : answer));
  const almost = gradeCourseQuiz(module, seven);
  assert.equal(almost.score, 7);
  assert.equal(almost.passed, false);
  assert.deepEqual(almost.wrong, [0, 1, 2]);

  const eight = correct.map((answer, index) => (index < 2 ? (answer + 1) % 4 : answer));
  assert.equal(gradeCourseQuiz(module, eight).passed, true);

  const junk = gradeCourseQuiz(module, ["A", null]);
  assert.equal(junk.score, 0);
  assert.equal(junk.passed, false);

  const presented = presentCourse(new Set(), []);
  const quiz = presented.modules[0]?.quiz.questions ?? [];
  assert.equal(quiz.length, 10);
  assert.equal("answer" in (quiz[0] ?? {}), false);
  assert.equal(presented.modules[0]?.quiz.passed, false);
});

test("course progress counts a finished lesson and a passed assessment", () => {
  assert.ok(module);
  const intro = module.lessons[0];
  assert.ok(intro);
  assert.equal(lessonSeenStatus(intro.slides.map((slide) => slide.id), new Set()), "not_started");
  assert.equal(lessonSeenStatus(intro.slides.map((slide) => slide.id), new Set([intro.slides[0]?.id ?? ""])), "in_progress");
  const seen = new Set(module.lessons.flatMap((lesson) => lesson.slides.map((slide) => slide.id)));
  const open = coursePieces(seen, []);
  assert.equal(open.filter((piece) => piece.kind === "Lesson" && piece.status === "completed").length, module.lessons.length);
  assert.equal(open.find((piece) => piece.kind === "Quiz")?.status, "not_started");
  const passed = coursePieces(seen, [{ moduleId: module.id, score: 8, total: 10, at: "2026-12-15T00:00:00.000Z" }]);
  assert.equal(passed.find((piece) => piece.kind === "Quiz")?.status, "completed");
  const failed = coursePieces(new Set(), [{ moduleId: module.id, score: 7, total: 10, at: "2026-12-15T00:00:00.000Z" }]);
  assert.equal(failed.find((piece) => piece.kind === "Quiz")?.status, "in_progress");
  assert.equal(failed.find((piece) => piece.kind === "Quiz")?.bestScore, 7);
});
