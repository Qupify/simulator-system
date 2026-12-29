import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { courseModules } from "../shared/course/modules.ts";
import {
  ACADEMY_COURSE_EXAM_SIZE,
  ACADEMY_EXAM_SIZE,
  academyCallSlideId,
  academyCourseExamModuleId,
  academyCourses,
  academyExamModuleId,
  academyF4Scorecard,
  academyL1Mocks,
  academyLessonCount,
  academyLessonsForTrack,
  academyNarrationChunks,
  academyNarrationText,
  academyPassCount,
  academyPassed,
  academyPracticeCalls,
  academyQuizModuleId,
  academySlideId,
  checkPracticeTurn,
  courseExamQuestions,
  examQuestionsForTrack,
  getAcademyCourse,
  getAcademyLesson,
  gradeAcademyQuiz,
  l1MockItemCount,
  presentAcademy,
  presentAcademyLesson,
  presentPracticeCall,
  scorecardBand,
  type AcademyQuizAttempt,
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
  assert.equal(academyLessonCount(), 30);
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
    "f4d",
    "f4e",
    "f4f",
    "l1a",
    "l1b",
    "l1c",
    "l1d",
    "l1e",
    "l1f",
    "l1g",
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

test("F4 ships the six deep-dive lessons, nine practice calls, 20-question exam, and scorecard", () => {
  const course = getAcademyCourse("F4");
  assert.ok(course);
  assert.deepEqual(
    course.lessons.map((lesson) => lesson.title),
    [
      "The Six-Step Pattern",
      "Playbook I: Objections 1 to 5",
      "Playbook II: Objections 6 to 9",
      "Prevent the Objection",
      "Ten Ways to Lose the Ticket",
      "Certification Role-Play + Pocket Card",
    ],
  );
  assert.deepEqual(
    course.lessons.map((lesson) => lesson.day),
    [3, 3, 4, 4, 5, 5],
  );
  assert.equal(course.lessons.reduce((sum, lesson) => sum + lesson.quiz.length, 0), 30);
  assert.equal(getAcademyLesson("f4b")?.blocks.some((block) => block.type === "obj"), true);
  assert.equal(getAcademyLesson("f4c")?.blocks.some((block) => block.type === "gap"), true);
  assert.match(
    getAcademyLesson("f4c")?.blocks.find((block) => block.type === "gap")?.type === "gap"
      ? getAcademyLesson("f4c")!.blocks.find((block) => block.type === "gap")!.text
      : "",
    /Faye or April needs to approve the wording first/,
  );
  assert.equal(getAcademyLesson("f4f")?.blocks.some((block) => block.type === "table" && block.headers[0] === "They say"), true);
  assert.equal(academyPracticeCalls.length, 9);
  assert.deepEqual(
    academyPracticeCalls.map((call) => call.objection),
    [
      "I'll just watch the replay.",
      "I'm busy. Can you call me back?",
      "I don't have the money for it.",
      "I need to think about it.",
      "I need to talk to my spouse first.",
      "Just send me the link.",
      "Webinars never helped me.",
      "Is this legit? Any testimonials?",
      "I'm not interested.",
    ],
  );
  for (const call of academyPracticeCalls) {
    assert.ok(call.turns.length >= 2, call.id);
    for (const turn of call.turns) {
      assert.equal(turn.options.length, 3, call.id);
      assert.ok(turn.answer >= 0 && turn.answer < 3, call.id);
      assert.ok(turn.reply.length > 4, call.id);
    }
  }
  const presented = presentPracticeCall("f4-call-1", emptyState);
  assert.ok(presented);
  assert.equal(JSON.stringify(presented).includes('"answer"'), false);
  const miss = checkPracticeTurn("f4-call-1", 0, 0);
  assert.equal(miss?.correct, false);
  const hit = checkPracticeTurn("f4-call-1", 0, academyPracticeCalls[0]!.turns[0]!.answer);
  assert.equal(hit?.correct, true);
  assert.ok(hit?.reply);
  const exam = courseExamQuestions("F4");
  assert.equal(exam.length, ACADEMY_COURSE_EXAM_SIZE);
  assert.equal(new Set(exam.map((question) => question.id)).size, 20);
  assert.equal(exam.every((question) => question.courseId === "F4"), true);
  const perfect = gradeAcademyQuiz(
    exam,
    exam.map((question) => question.a),
  );
  assert.equal(perfect.passed, true);
  const fifteen = exam.map((question, index) => (index < 5 ? (question.a + 1) % 4 : question.a));
  assert.equal(gradeAcademyQuiz(exam, fifteen).passed, false);
  const sixteen = exam.map((question, index) => (index < 4 ? (question.a + 1) % 4 : question.a));
  assert.equal(gradeAcademyQuiz(exam, sixteen).passed, true);
  assert.equal(academyF4Scorecard.items.length, 8);
  assert.match(academyF4Scorecard.automatic_fail, /invented deadline, seat limit or result claim/);
  const home = presentAcademy(emptyState);
  const f4 = home.courses.find((item) => item.id === "F4");
  assert.equal(f4?.exam?.size, 20);
  assert.equal(f4?.exam?.unlocked, false);
  assert.equal(f4?.practice?.total, 9);
  assert.equal(f4?.scorecard && "items" in f4.scorecard ? f4.scorecard.items.length : 0, 8);
  assert.equal(JSON.stringify(f4?.exam?.questions).includes("explanation"), false);
});

test("L1 ships the seven deep-dive lessons, 28 check questions, 20-question exam, and mock scorecard", () => {
  const course = getAcademyCourse("L1");
  assert.ok(course);
  assert.deepEqual(
    course.lessons.map((lesson) => lesson.title),
    [
      "The Registrant Journey",
      "Welcome Call I: Connect and Find the Gap",
      "Welcome Call II: The Six Show-Up Locks",
      "The Reminder Call and Day-Of Texts",
      "The Ticket Call",
      "No-Shows, Follow-Ups and After the Sale",
      "Webinar Night and Your Numbers",
    ],
  );
  assert.deepEqual(
    course.lessons.map((lesson) => lesson.mins),
    [15, 20, 20, 15, 25, 15, 10],
  );
  assert.equal(course.lessons.reduce((sum, lesson) => sum + lesson.quiz.length, 0), 28);
  assert.equal(course.lessons.reduce((sum, lesson) => sum + lesson.blocks.filter((block) => block.type === "drill").length, 0), 4);
  assert.equal(getAcademyLesson("l1b")?.blocks.some((block) => block.type === "script"), true);
  assert.equal(getAcademyLesson("l1e")?.blocks.some((block) => block.type === "dodont"), true);
  assert.equal(getAcademyLesson("l1a")?.blocks.some((block) => block.type === "gap"), true);
  assert.equal(getAcademyLesson("l1e")?.blocks.some((block) => block.type === "gap"), true);
  assert.equal(getAcademyLesson("l1g")?.blocks.some((block) => block.type === "gap"), true);
  const exam = courseExamQuestions("L1");
  assert.equal(exam.length, ACADEMY_COURSE_EXAM_SIZE);
  assert.equal(exam.every((question) => question.courseId === "L1"), true);
  assert.equal(
    gradeAcademyQuiz(
      exam,
      exam.map((question) => question.a),
    ).passed,
    true,
  );
  assert.equal(academyL1Mocks.calls.length, 3);
  assert.deepEqual(
    academyL1Mocks.calls.map((call) => call.title),
    ["Welcome call", "Reminder call", "Ticket call"],
  );
  assert.equal(l1MockItemCount(), 20);
  assert.match(academyL1Mocks.gap, /Issue 03 sets no pass mark/);
  const home = presentAcademy({ ...emptyState, track: "lp7" });
  const l1 = home.courses.find((item) => item.id === "L1");
  assert.equal(l1?.exam?.size, 20);
  assert.equal(l1?.exam?.unlocked, false);
  assert.equal(l1?.scorecard && "calls" in l1.scorecard ? l1.scorecard.calls.length : 0, 3);
});

test("tracks hide the other floor's courses and keep shared lessons", () => {
  assert.equal(academyLessonsForTrack("lp7").some((lesson) => lesson.id === "l1a"), true);
  assert.equal(academyLessonsForTrack("lp7").some((lesson) => lesson.id === "t1a"), false);
  assert.equal(academyLessonsForTrack("tfp").some((lesson) => lesson.id === "t3a"), true);
  assert.equal(academyLessonsForTrack("tfp").some((lesson) => lesson.id === "l1d"), false);
  assert.equal(academyLessonsForTrack("both").length, 30);
  assert.equal(academyLessonsForTrack("lp7").some((lesson) => lesson.id === "l1g"), true);
  assert.equal(academyLessonsForTrack("tfp").some((lesson) => lesson.id === "f4f"), true);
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
  assert.ok(presented.lesson.audioChunks.length >= 1);
  assert.match(presented.lesson.audioChunks[0] ?? "", /^\/api\/academy\/audio\?lesson=f4a/);
  const l1Presented = presentAcademyLesson("l1a", emptyState);
  assert.ok(l1Presented);
  assert.ok(l1Presented.lesson.audioChunks.length >= 1);
  assert.match(academyNarrationText("l1g", 0) ?? "", /Webinar Night/);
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

function quizAttempt(
  moduleId: string,
  score: number,
  total: number,
  passed: boolean,
  at: string,
): AcademyQuizAttempt {
  return { moduleId, score, total, passed, at };
}

test("a failed lesson quiz retry that later passes counts as passed with the passing score", () => {
  const lesson = getAcademyLesson("f4a");
  assert.ok(lesson);
  const total = lesson.quiz.length;
  const failScore = academyPassCount(total) - 1;
  const passScore = academyPassCount(total);
  assert.equal(academyPassed(failScore, total), false);
  assert.equal(academyPassed(passScore, total), true);

  const state = {
    ...emptyState,
    seen: new Set([academySlideId(lesson.id)]),
    quizzes: [
      quizAttempt(academyQuizModuleId(lesson.id), failScore, total, false, "2026-12-01T00:00:00.000Z"),
      quizAttempt(academyQuizModuleId(lesson.id), passScore, total, true, "2026-12-02T00:00:00.000Z"),
    ],
  };

  const homeLesson = presentAcademy(state)
    .courses.flatMap((course) => course.lessons)
    .find((item) => item.id === lesson.id);
  assert.ok(homeLesson);
  assert.equal(homeLesson.quiz.passed, true);
  assert.equal(homeLesson.quiz.best, passScore);
  assert.equal(homeLesson.quiz.attempts, 2);

  const lessonView = presentAcademyLesson(lesson.id, state);
  assert.ok(lessonView);
  assert.equal(lessonView.quiz.passed, true);
  assert.equal(lessonView.quiz.best, passScore);
});

test("a later lower quiz retry does not undo a previous pass or replace the best score", () => {
  const lesson = getAcademyLesson("f4a");
  assert.ok(lesson);
  const total = lesson.quiz.length;
  const passScore = total;
  const failScore = academyPassCount(total) - 1;
  const state = {
    ...emptyState,
    seen: new Set([academySlideId(lesson.id)]),
    quizzes: [
      quizAttempt(academyQuizModuleId(lesson.id), passScore, total, true, "2026-12-01T00:00:00.000Z"),
      quizAttempt(academyQuizModuleId(lesson.id), failScore, total, false, "2026-12-02T00:00:00.000Z"),
    ],
  };
  const homeLesson = presentAcademy(state)
    .courses.flatMap((course) => course.lessons)
    .find((item) => item.id === lesson.id);
  assert.ok(homeLesson);
  assert.equal(homeLesson.quiz.passed, true);
  assert.equal(homeLesson.quiz.best, passScore);
});

test("passing every track lesson, including via retries, unlocks the Final Exam", () => {
  const track = "tfp" as const;
  const lessons = academyLessonsForTrack(track);
  assert.ok(lessons.length > 0);
  const quizzes = lessons.flatMap((lesson) => {
    const total = lesson.quiz.length;
    const passScore = academyPassCount(total);
    return [
      quizAttempt(academyQuizModuleId(lesson.id), Math.max(0, passScore - 1), total, false, "2026-12-01T00:00:00.000Z"),
      quizAttempt(academyQuizModuleId(lesson.id), passScore, total, true, "2026-12-02T00:00:00.000Z"),
    ];
  });
  const home = presentAcademy({
    ...emptyState,
    track,
    seen: new Set(lessons.map((lesson) => academySlideId(lesson.id))),
    quizzes,
  });
  assert.equal(home.progress.lessonsDone, lessons.length);
  assert.equal(home.progress.lessonsTotal, lessons.length);
  assert.equal(home.exam.unlocked, true);
  assert.equal(home.nextLesson, null);
  assert.equal(home.courses.find((course) => course.id === "F4")?.exam?.unlocked, true);
});

test("retrying a failed F4 or L1 quiz keeps the highest score and unlocks the course exam", () => {
  for (const courseId of ["F4", "L1"] as const) {
    const course = getAcademyCourse(courseId);
    assert.ok(course);
    const quizzes = course.lessons.flatMap((lesson) => {
      const total = lesson.quiz.length;
      const passScore = academyPassCount(total);
      return [
        quizAttempt(academyQuizModuleId(lesson.id), Math.max(0, passScore - 1), total, false, "2026-12-01T00:00:00.000Z"),
        quizAttempt(academyQuizModuleId(lesson.id), total, total, true, "2026-12-02T00:00:00.000Z"),
        quizAttempt(academyQuizModuleId(lesson.id), Math.max(0, passScore - 1), total, false, "2026-12-03T00:00:00.000Z"),
      ];
    });
    const home = presentAcademy({
      ...emptyState,
      track: courseId === "L1" ? "lp7" : "both",
      seen: new Set(course.lessons.map((lesson) => academySlideId(lesson.id))),
      quizzes,
    });
    const shown = home.courses.find((item) => item.id === courseId);
    assert.ok(shown);
    assert.equal(shown.done, course.lessons.length);
    assert.equal(shown.exam?.unlocked, true);
    for (const lesson of shown.lessons) {
      assert.equal(lesson.quiz.passed, true, lesson.id);
      assert.equal(lesson.quiz.best, lesson.quiz.total, lesson.id);
      assert.equal(lesson.quiz.attempts, 3, lesson.id);
    }
    const examFail = academyPassCount(ACADEMY_COURSE_EXAM_SIZE) - 1;
    const examPass = academyPassCount(ACADEMY_COURSE_EXAM_SIZE);
    const afterExamRetry = presentAcademy({
      ...emptyState,
      track: courseId === "L1" ? "lp7" : "both",
      seen: new Set(course.lessons.map((lesson) => academySlideId(lesson.id))),
      quizzes: [
        ...quizzes,
        quizAttempt(academyCourseExamModuleId(courseId), examFail, ACADEMY_COURSE_EXAM_SIZE, false, "2026-12-04T00:00:00.000Z"),
        quizAttempt(academyCourseExamModuleId(courseId), examPass, ACADEMY_COURSE_EXAM_SIZE, true, "2026-12-05T00:00:00.000Z"),
        quizAttempt(academyCourseExamModuleId(courseId), examFail, ACADEMY_COURSE_EXAM_SIZE, false, "2026-12-06T00:00:00.000Z"),
      ],
    });
    const exam = afterExamRetry.courses.find((item) => item.id === courseId)?.exam;
    assert.equal(exam?.best, examPass);
    assert.equal(exam?.passed, true);
    assert.equal(exam?.attempts, 3);
  }
});

test("completed F4 practice calls stay marked done", () => {
  const home = presentAcademy({
    ...emptyState,
    seen: new Set(academyPracticeCalls.map((call) => academyCallSlideId(call.id))),
  });
  const practice = home.courses.find((course) => course.id === "F4")?.practice;
  assert.equal(practice?.done, 9);
  assert.equal(practice?.calls.every((call) => call.done), true);
});

test("a failed Final Exam retry that later passes keeps the passing best score", () => {
  const track = "both" as const;
  const failScore = academyPassCount(ACADEMY_EXAM_SIZE) - 1;
  const passScore = academyPassCount(ACADEMY_EXAM_SIZE);
  const home = presentAcademy({
    ...emptyState,
    track,
    quizzes: [
      quizAttempt(academyExamModuleId(track), failScore, ACADEMY_EXAM_SIZE, false, "2026-12-01T00:00:00.000Z"),
      quizAttempt(academyExamModuleId(track), passScore, ACADEMY_EXAM_SIZE, true, "2026-12-02T00:00:00.000Z"),
    ],
  });
  assert.equal(home.exam.best, passScore);
  assert.equal(home.exam.passed, true);
  assert.equal(home.exam.attempts, 2);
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
  assert.equal(worker.includes('app.post("/api/academy/courses/:courseId/exam"'), true);
  assert.equal(worker.includes('app.post("/api/academy/calls/:id/say"'), true);
  const pages = readFileSync("src/pages/RepAcademyPages.tsx", "utf8");
  assert.equal(pages.includes("Retry quiz"), true);
  assert.equal(pages.includes("academy-practice-list"), true);
  assert.equal(pages.includes("academy-l1-scorecard"), true);
  assert.equal(pages.includes("academy-f4-scorecard"), true);
  assert.match(app, /course\/academy\/:courseId\/exam/);
  assert.match(app, /course\/academy\/:courseId\/practice/);
});
