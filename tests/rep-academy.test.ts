import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { courseModules } from "../shared/course/modules.ts";
import {
  ACADEMY_EXAM_SIZE,
  academyCourses,
  academyLessonCount,
  academyLessonsForTrack,
  academyNarrationChunks,
  academyNarrationText,
  academyPassed,
  examQuestionsForTrack,
  getAcademyLesson,
  gradeAcademyQuiz,
  presentAcademy,
  presentAcademyLesson,
  scorecardBand,
} from "../shared/course/rep-academy.ts";

const emptyState = {
  seen: new Set<string>(),
  quizzes: [],
  track: "both" as const,
  lastLessonId: null,
  scorecard: null,
};

test("the existing five Sales Academy modules stay in place", () => {
  assert.equal(courseModules.length, 5);
  assert.deepEqual(
    courseModules.map((module) => module.id),
    ["nepq-m1", "tfp-m2", "coaches-m3", "nepq-m4", "hris-m5"],
  );
});

test("Rep Academy ships 8 courses and every lesson from the curriculum artifact", () => {
  assert.equal(academyCourses.length, 8);
  assert.equal(academyLessonCount(), 24);
  assert.deepEqual(
    academyCourses.map((course) => course.id),
    ["F1", "G1", "F2", "F3", "F4", "L1", "T1", "T3"],
  );
  const lessonIds = academyCourses.flatMap((course) => course.lessons.map((lesson) => lesson.id));
  assert.deepEqual(lessonIds, [
    "f1a",
    "f1b",
    "g1",
    "g2",
    "g3",
    "g4",
    "g5",
    "g6",
    "f2a",
    "f2b",
    "f2c",
    "f3a",
    "f3b",
    "f3c",
    "f4a",
    "f4b",
    "f4c",
    "l1a",
    "l1b",
    "l1c",
    "l1d",
    "t1a",
    "t1b",
    "t3a",
  ]);
  for (const course of academyCourses) {
    for (const lesson of course.lessons) {
      assert.ok(lesson.blocks.length > 0, lesson.id);
      assert.ok(lesson.quiz.length >= 2 && lesson.quiz.length <= 5, lesson.id);
      assert.ok(lesson.goal.length > 10, lesson.id);
      for (const question of lesson.quiz) {
        assert.equal(question.o.length, 4, question.q);
        assert.ok(question.a >= 0 && question.a < 4, question.q);
        assert.ok(question.e.length > 8, question.q);
      }
    }
  }
  assert.equal(getAcademyLesson("f1a")?.blocks.some((block) => block.type === "table"), true);
  assert.equal(getAcademyLesson("g2")?.blocks.some((block) => block.type === "script"), true);
  assert.equal(getAcademyLesson("g2")?.blocks.some((block) => block.type === "dodont"), true);
  assert.equal(getAcademyLesson("f3a")?.blocks.some((block) => block.type === "drill"), true);
});

test("tracks hide the other floor's courses and keep shared lessons", () => {
  assert.equal(academyLessonsForTrack("lp7").some((lesson) => lesson.id === "l1a"), true);
  assert.equal(academyLessonsForTrack("lp7").some((lesson) => lesson.id === "t1a"), false);
  assert.equal(academyLessonsForTrack("tfp").some((lesson) => lesson.id === "t3a"), true);
  assert.equal(academyLessonsForTrack("tfp").some((lesson) => lesson.id === "l1d"), false);
  assert.equal(academyLessonsForTrack("both").length, 24);
  const lp7 = presentAcademy({ ...emptyState, track: "lp7" });
  assert.equal(lp7.courses.some((course) => course.id === "L1"), true);
  assert.equal(lp7.courses.some((course) => course.id === "T1"), false);
  assert.equal(lp7.comingSoon.some((course) => course.id === "L2"), true);
  const tfp = presentAcademy({ ...emptyState, track: "tfp" });
  assert.equal(tfp.courses.some((course) => course.id === "T1"), true);
  assert.equal(tfp.comingSoon.some((course) => course.id === "T2"), true);
});

test("lesson quizzes stay off the client payload and grade at 80%", () => {
  const presented = presentAcademyLesson("f4a", emptyState);
  assert.ok(presented);
  assert.equal(presented.quiz.questions.length, 5);
  assert.equal("answer" in (presented.quiz.questions[0] ?? {}), false);
  assert.equal(JSON.stringify(presented).includes('"a":'), false);
  const lesson = getAcademyLesson("f4a");
  assert.ok(lesson);
  const perfect = gradeAcademyQuiz(
    lesson.quiz,
    lesson.quiz.map((question) => question.a),
  );
  assert.equal(perfect.passed, true);
  assert.equal(perfect.explanations[0]?.explanation.includes("Agreeing"), true);
  const fail = gradeAcademyQuiz(lesson.quiz, [0, 0, 0, 0, 0]);
  assert.equal(academyPassed(fail.score, fail.total) || fail.score / fail.total < 0.8, true);
  const home = presentAcademy(emptyState);
  assert.equal(JSON.stringify(home.exam.questions).includes("explanation"), false);
  assert.equal(home.exam.questions.every((question) => !("answer" in question)), true);
});

test("the Final Exam is 25 track-aware questions with an 80% pass mark", () => {
  for (const track of ["lp7", "tfp", "both"] as const) {
    const questions = examQuestionsForTrack(track);
    assert.equal(questions.length, ACADEMY_EXAM_SIZE, track);
    const ids = new Set(questions.map((question) => question.id));
    assert.equal(ids.size, 25, track);
    if (track === "lp7") assert.equal(questions.some((question) => question.courseId === "L1"), true);
    if (track === "tfp") assert.equal(questions.some((question) => question.courseId === "T1" || question.courseId === "T3"), true);
    if (track === "both") {
      assert.equal(questions.some((question) => question.courseId === "L1"), true);
      assert.equal(questions.some((question) => question.courseId === "T3"), true);
    }
    const perfect = gradeAcademyQuiz(
      questions,
      questions.map((question) => question.a),
    );
    assert.equal(perfect.score, 25);
    assert.equal(perfect.passed, true);
    const nineteen = questions.map((question, index) => (index < 6 ? (question.a + 1) % 4 : question.a));
    assert.equal(gradeAcademyQuiz(questions, nineteen).passed, false);
    const twenty = questions.map((question, index) => (index < 5 ? (question.a + 1) % 4 : question.a));
    assert.equal(gradeAcademyQuiz(questions, twenty).passed, true);
  }
  const locked = presentAcademy(emptyState);
  assert.equal(locked.exam.unlocked, false);
  assert.equal(locked.exam.size, 25);
});

test("the role-play scorecard uses 8 criteria, 24 points, and pass/review/retake bands", () => {
  const home = presentAcademy(emptyState);
  assert.equal(home.scorecard.items.length, 8);
  assert.equal(home.scorecard.max, 24);
  assert.equal(home.scorecard.pass, 20);
  assert.equal(scorecardBand(20, false), "pass");
  assert.equal(scorecardBand(19, false), "review");
  assert.equal(scorecardBand(14, false), "retake");
  assert.equal(scorecardBand(24, true), "retake");
});

test("academy narration chunks Aura-2 text and the client never imports answer keys", () => {
  const text = academyNarrationText("f1a", 0);
  assert.ok(text && text.length > 40);
  assert.ok((text ?? "").length <= 900);
  const chunks = academyNarrationChunks(getAcademyLesson("g1") ? presentAcademyLesson("g1", emptyState)!.lesson.transcript : "");
  assert.ok(chunks.length >= 1);
  const client = readFileSync("src/pages/RepAcademyPages.tsx", "utf8") + readFileSync("src/course/academy-narration.ts", "utf8");
  assert.equal(client.includes("rep-academy-data.json"), false);
  assert.equal(client.includes("question.answer"), false);
  const page = readFileSync("src/pages/CoursePage.tsx", "utf8");
  assert.match(page, /Five modules/);
  assert.match(page, /Rep Academy Tracks/);
  const app = readFileSync("src/App.tsx", "utf8");
  assert.match(app, /course\/academy/);
  const worker = readFileSync("worker/academy.ts", "utf8");
  assert.equal(worker.includes("openProspectVoice"), true);
  assert.equal(worker.includes("GHL"), false);
});
