import type { Hono } from "hono";
import { decodeAudio } from "../shared/audio.ts";
import { courseAudioCacheKey } from "../shared/course/audio.ts";
import {
  ACADEMY_F4_SCORECARD_MODULE_ID,
  ACADEMY_L1_SCORECARD_MODULE_ID,
  ACADEMY_RESUME_STATE_ID,
  ACADEMY_SCORECARD_MODULE_ID,
  ACADEMY_TRACK_STATE_ID,
  academyCallSlideId,
  academyCourseExamModuleId,
  academyExamModuleId,
  academyL1Mocks,
  academyNarrationText,
  academyQuizModuleId,
  academySlideId,
  checkAcademyQuestion,
  checkPracticeTurn,
  courseExamQuestions,
  examQuestionsForTrack,
  getAcademyCourse,
  getAcademyLesson,
  getAcademyPracticeCall,
  gradeAcademyQuiz,
  l1MockItemCount,
  parseAcademyTrack,
  presentAcademy,
  presentAcademyLesson,
  presentPracticeCall,
  scorecardBand,
  type AcademyQuizAttempt,
  type AcademyStoredScorecard,
} from "../shared/course/rep-academy.ts";
import type { TraineeRole } from "../shared/roles.ts";
import { openProspectVoice } from "./ai.ts";
import { HttpError, dbFailure, readObject } from "./http.ts";

type AppEnv = {
  Bindings: Env;
  Variables: { trainee: { id: string; name: string; sessionId: string; role: TraineeRole } };
};

const VOICE = "@cf/deepgram/aura-2-en:asteria";

function parseIndexList(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.flatMap((item) => (typeof item === "number" && Number.isInteger(item) ? [item] : []));
  } catch {
    return [];
  }
}

function heardFromAnswers(answers: number[], size: number): boolean[] {
  return Array.from({ length: size }, (_, index) => answers[index] === 1);
}

async function rememberState(db: D1Database, traineeId: string, moduleId: string, value: string, now: string) {
  await db
    .prepare(
      `INSERT INTO course_module_state (trainee_id, module_id, last_slide_id, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (trainee_id, module_id) DO UPDATE SET last_slide_id = excluded.last_slide_id, updated_at = excluded.updated_at`,
    )
    .bind(traineeId, moduleId, value, now)
    .run();
}

function latestAttempt(attempts: AcademyQuizAttempt[], moduleId: string): AcademyQuizAttempt | undefined {
  return attempts
    .filter((row) => row.moduleId === moduleId)
    .slice()
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1);
}

function readScorecard(row: AcademyQuizAttempt | undefined): AcademyStoredScorecard | null {
  if (!row) return null;
  const scores = row.answers ?? [];
  return {
    scores: scores.slice(0, 8),
    total: row.score,
    passed: row.passed,
    integrityFail: scores[8] === 1,
    mode: scores[9] === 1 ? "trainer" : "self",
    at: row.at,
  };
}

async function loadAcademyState(db: D1Database, traineeId: string) {
  const [slides, quizzes, state] = await Promise.all([
    db.prepare("SELECT slide_id FROM course_slide_views WHERE trainee_id = ? AND slide_id LIKE 'ra:%'").bind(traineeId).all<{ slide_id: string }>(),
    db
      .prepare(
        "SELECT module_id, score, total, passed, answers_json, created_at FROM course_quiz_attempts WHERE trainee_id = ? AND (module_id LIKE 'ra-%' OR module_id LIKE 'ra:%')",
      )
      .bind(traineeId)
      .all<{
        module_id: string;
        score: number;
        total: number;
        passed: number;
        answers_json: string | null;
        created_at: string;
      }>(),
    db
      .prepare("SELECT module_id, last_slide_id FROM course_module_state WHERE trainee_id = ? AND module_id LIKE 'ra-%'")
      .bind(traineeId)
      .all<{ module_id: string; last_slide_id: string }>(),
  ]);
  const attempts: AcademyQuizAttempt[] = quizzes.results.map((row) => ({
    moduleId: row.module_id,
    score: row.score,
    total: row.total,
    passed: row.passed === 1,
    at: row.created_at,
    answers: parseIndexList(row.answers_json),
  }));
  const trackRow = state.results.find((row) => row.module_id === ACADEMY_TRACK_STATE_ID);
  const resumeRow = state.results.find((row) => row.module_id === ACADEMY_RESUME_STATE_ID);
  const mockSize = l1MockItemCount();
  const l1Row = latestAttempt(attempts, ACADEMY_L1_SCORECARD_MODULE_ID);
  return {
    seen: new Set(slides.results.map((row) => row.slide_id)),
    quizzes: attempts,
    track: parseAcademyTrack(trackRow?.last_slide_id),
    lastLessonId: resumeRow?.last_slide_id ?? null,
    scorecard: readScorecard(latestAttempt(attempts, ACADEMY_SCORECARD_MODULE_ID)),
    f4Scorecard: readScorecard(latestAttempt(attempts, ACADEMY_F4_SCORECARD_MODULE_ID)),
    l1Mock: l1Row
      ? {
          heard: heardFromAnswers(l1Row.answers ?? [], mockSize),
          total: l1Row.score,
          passed: l1Row.passed,
          integrityFail: (l1Row.answers ?? [])[mockSize] === 1,
          at: l1Row.at,
        }
      : null,
  };
}

async function storeAttempt(
  db: D1Database,
  traineeId: string,
  moduleId: string,
  grade: { score: number; total: number; passed: boolean; wrong: number[] },
  answers: number[],
  now: string,
) {
  await db
    .prepare(
      "INSERT INTO course_quiz_attempts (id, trainee_id, module_id, score, total, passed, created_at, answers_json, wrong_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(crypto.randomUUID(), traineeId, moduleId, grade.score, grade.total, grade.passed ? 1 : 0, now, JSON.stringify(answers), JSON.stringify(grade.wrong))
    .run();
}

async function markSeen(db: D1Database, traineeId: string, slideId: string, moduleId: string, lessonId: string, now: string) {
  await db
    .prepare(
      `INSERT INTO course_slide_views (trainee_id, slide_id, module_id, lesson_id, seen_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (trainee_id, slide_id) DO UPDATE SET seen_at = excluded.seen_at`,
    )
    .bind(traineeId, slideId, moduleId, lessonId, now)
    .run();
}

async function speak(env: Env, requestUrl: string, waitUntil: (promise: Promise<unknown>) => void, spoken: string) {
  if (!env.AI) throw new HttpError(503, "Voice instructions are off in this environment.");
  const cacheKey = new Request(await courseAudioCacheKey(requestUrl, spoken, VOICE), { method: "GET" });
  const cache = caches.default;
  const hit = await cache.match(cacheKey).catch(() => undefined);
  if (hit) return hit;
  let audio: ReadableStream<Uint8Array> | Uint8Array;
  try {
    audio = await openProspectVoice(env.AI, spoken, 900);
  } catch (error) {
    if (error instanceof Error && error.message === "prospect_voice_unavailable") {
      throw new HttpError(503, "Voice instructions are unavailable. The browser will read this step.");
    }
    throw error;
  }
  const bytes = audio instanceof ReadableStream ? await decodeAudio(audio) : audio;
  if (!bytes || bytes.byteLength < 32) throw new HttpError(503, "Voice instructions are unavailable. The browser will read this step.");
  const response = new Response(bytes, {
    headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=604800" },
  });
  waitUntil(cache.put(cacheKey, response.clone()).catch(() => undefined));
  return response;
}

function courseComplete(state: Awaited<ReturnType<typeof loadAcademyState>>, courseId: string): boolean {
  const course = getAcademyCourse(courseId);
  if (!course) return false;
  return course.lessons.every((lesson) => {
    const seen = state.seen.has(academySlideId(lesson.id));
    const passed = state.quizzes.some((row) => row.moduleId === academyQuizModuleId(lesson.id) && row.passed);
    return seen && passed;
  });
}

export function registerAcademy(app: Hono<AppEnv>) {
  app.get("/api/academy", async (c) => {
    try {
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      return c.json(presentAcademy(state));
    } catch (error) {
      dbFailure(error);
    }
  });

  app.get("/api/academy/lessons/:id", async (c) => {
    try {
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      const payload = presentAcademyLesson(c.req.param("id"), state);
      if (!payload) throw new HttpError(404, "That lesson is not in the Rep Academy.");
      return c.json(payload);
    } catch (error) {
      dbFailure(error);
    }
  });

  app.get("/api/academy/calls/:id", async (c) => {
    try {
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      const payload = presentPracticeCall(c.req.param("id"), state);
      if (!payload) throw new HttpError(404, "That practice call is not in F4.");
      return c.json(payload);
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/track", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const track = parseAcademyTrack(body.track);
      const now = new Date().toISOString();
      await rememberState(c.env.DB, c.get("trainee").id, ACADEMY_TRACK_STATE_ID, track, now);
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      return c.json(presentAcademy({ ...state, track }));
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/lessons/:id/seen", async (c) => {
    try {
      const lesson = getAcademyLesson(c.req.param("id"));
      if (!lesson) throw new HttpError(404, "That lesson is not in the Rep Academy.");
      const now = new Date().toISOString();
      await markSeen(c.env.DB, c.get("trainee").id, academySlideId(lesson.id), `ra:${lesson.courseId}`, lesson.id, now);
      await rememberState(c.env.DB, c.get("trainee").id, ACADEMY_RESUME_STATE_ID, lesson.id, now);
      return c.json({ ok: true, lessonId: lesson.id });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/lessons/:id/check", async (c) => {
    try {
      const lesson = getAcademyLesson(c.req.param("id"));
      if (!lesson) throw new HttpError(404, "That lesson is not in the Rep Academy.");
      const body = await readObject(c.req.raw);
      const index = typeof body.index === "number" && Number.isInteger(body.index) ? body.index : -1;
      const question = lesson.quiz[index];
      if (!question) throw new HttpError(400, "That question is not in this lesson.");
      return c.json(checkAcademyQuestion(question, body.choice));
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/lessons/:id/quiz", async (c) => {
    try {
      const lesson = getAcademyLesson(c.req.param("id"));
      if (!lesson) throw new HttpError(404, "That lesson is not in the Rep Academy.");
      const body = await readObject(c.req.raw);
      const answers = Array.isArray(body.answers) ? body.answers : [];
      const grade = gradeAcademyQuiz(lesson.quiz, answers);
      const stored = answers.map((value) => (typeof value === "number" && Number.isInteger(value) ? value : -1));
      await storeAttempt(c.env.DB, c.get("trainee").id, academyQuizModuleId(lesson.id), grade, stored, new Date().toISOString());
      return c.json(grade);
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/calls/:id/say", async (c) => {
    try {
      const call = getAcademyPracticeCall(c.req.param("id"));
      if (!call) throw new HttpError(404, "That practice call is not in F4.");
      const body = await readObject(c.req.raw);
      const turn = typeof body.turn === "number" && Number.isInteger(body.turn) ? body.turn : -1;
      const checked = checkPracticeTurn(call.id, turn, body.choice);
      if (!checked) throw new HttpError(400, "That turn is not in this practice call.");
      if (checked.correct && checked.last) {
        const now = new Date().toISOString();
        await markSeen(c.env.DB, c.get("trainee").id, academyCallSlideId(call.id), "ra:F4", call.id, now);
      }
      return c.json(checked);
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/exam", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      const track = parseAcademyTrack(body.track ?? state.track);
      const questions = examQuestionsForTrack(track);
      const answers = Array.isArray(body.answers) ? body.answers : [];
      const grade = gradeAcademyQuiz(questions, answers);
      const stored = answers.map((value) => (typeof value === "number" && Number.isInteger(value) ? value : -1));
      await storeAttempt(c.env.DB, c.get("trainee").id, academyExamModuleId(track), grade, stored, new Date().toISOString());
      return c.json({ ...grade, track });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/courses/:courseId/exam", async (c) => {
    try {
      const courseId = c.req.param("courseId");
      const questions = courseExamQuestions(courseId);
      if (questions.length === 0) throw new HttpError(404, "That course does not have its own exam.");
      const state = await loadAcademyState(c.env.DB, c.get("trainee").id);
      if (!courseComplete(state, courseId)) throw new HttpError(403, "Finish every lesson quiz in this course to unlock the exam.");
      const body = await readObject(c.req.raw);
      const answers = Array.isArray(body.answers) ? body.answers : [];
      const grade = gradeAcademyQuiz(questions, answers);
      const stored = answers.map((value) => (typeof value === "number" && Number.isInteger(value) ? value : -1));
      await storeAttempt(c.env.DB, c.get("trainee").id, academyCourseExamModuleId(courseId), grade, stored, new Date().toISOString());
      return c.json({ ...grade, courseId });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/scorecard", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const scores = Array.isArray(body.scores)
        ? body.scores.map((value) => (typeof value === "number" && Number.isInteger(value) ? value : 0))
        : [];
      if (scores.length !== 8 || scores.some((value) => value < 1 || value > 3)) {
        throw new HttpError(400, "Score all eight criteria from 1 to 3.");
      }
      const integrityFail = body.integrityFail === true;
      const mode = body.mode === "trainer" ? "trainer" : "self";
      const total = scores.reduce((sum, value) => sum + value, 0);
      const band = scorecardBand(total, integrityFail);
      const passed = band === "pass";
      const stored = [...scores, integrityFail ? 1 : 0, mode === "trainer" ? 1 : 0];
      const courseId = body.courseId === "F4" ? "F4" : null;
      await storeAttempt(
        c.env.DB,
        c.get("trainee").id,
        courseId ? ACADEMY_F4_SCORECARD_MODULE_ID : ACADEMY_SCORECARD_MODULE_ID,
        { score: total, total: 24, passed, wrong: [] },
        stored,
        new Date().toISOString(),
      );
      return c.json({ total, max: 24, passed, band, integrityFail, mode, courseId });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/courses/L1/scorecard", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const size = l1MockItemCount();
      const heard = Array.isArray(body.heard) ? body.heard.map((value) => value === true) : [];
      if (heard.length !== size) throw new HttpError(400, "Tick every mock-call item you heard, or leave it open.");
      const integrityFail = body.integrityFail === true;
      const total = heard.filter(Boolean).length;
      const passed = !integrityFail && total === size;
      const stored = [...heard.map((value) => (value ? 1 : 0)), integrityFail ? 1 : 0];
      await storeAttempt(
        c.env.DB,
        c.get("trainee").id,
        ACADEMY_L1_SCORECARD_MODULE_ID,
        { score: total, total: size, passed, wrong: [] },
        stored,
        new Date().toISOString(),
      );
      return c.json({
        total,
        max: size,
        passed,
        integrityFail,
        calls: academyL1Mocks.calls.map((call, callIndex) => {
          const offset = academyL1Mocks.calls.slice(0, callIndex).reduce((sum, item) => sum + item.items.length, 0);
          return { id: call.id, heard: call.items.filter((_, itemIndex) => heard[offset + itemIndex]).length, total: call.items.length };
        }),
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/academy/audio", async (c) => {
    try {
      const lessonId = c.req.query("lesson") ?? "";
      const chunk = Number(c.req.query("chunk") ?? "0");
      const spoken = academyNarrationText(lessonId, Number.isInteger(chunk) ? chunk : 0);
      if (!spoken) throw new HttpError(404, "That narration is not in the Rep Academy.");
      return await speak(c.env, c.req.url, (promise) => c.executionCtx.waitUntil(promise), spoken);
    } catch (error) {
      dbFailure(error);
    }
  });
}
