import type { Hono } from "hono";
import { decodeAudio } from "../shared/audio.ts";
import { courseAudioCacheKey } from "../shared/course/audio.ts";
import {
  ACADEMY_RESUME_STATE_ID,
  ACADEMY_SCORECARD_MODULE_ID,
  ACADEMY_TRACK_STATE_ID,
  academyExamModuleId,
  academyNarrationText,
  academyQuizModuleId,
  academySlideId,
  checkAcademyQuestion,
  examQuestionsForTrack,
  getAcademyLesson,
  gradeAcademyQuiz,
  parseAcademyTrack,
  presentAcademy,
  presentAcademyLesson,
  scorecardBand,
  type AcademyQuizAttempt,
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
  const scorecardRow = attempts
    .filter((row) => row.moduleId === ACADEMY_SCORECARD_MODULE_ID)
    .slice()
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1);
  let scorecard: {
    scores: number[];
    total: number;
    passed: boolean;
    integrityFail: boolean;
    mode: string;
    at: string;
  } | null = null;
  if (scorecardRow) {
    const scores = scorecardRow.answers ?? [];
    const integrityFail = scores[8] === 1;
    const mode = scores[9] === 1 ? "trainer" : "self";
    scorecard = {
      scores: scores.slice(0, 8),
      total: scorecardRow.score,
      passed: scorecardRow.passed,
      integrityFail,
      mode,
      at: scorecardRow.at,
    };
  }
  return {
    seen: new Set(slides.results.map((row) => row.slide_id)),
    quizzes: attempts,
    track: parseAcademyTrack(trackRow?.last_slide_id),
    lastLessonId: resumeRow?.last_slide_id ?? null,
    scorecard,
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
      await c.env.DB.prepare(
        `INSERT INTO course_slide_views (trainee_id, slide_id, module_id, lesson_id, seen_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (trainee_id, slide_id) DO UPDATE SET seen_at = excluded.seen_at`,
      )
        .bind(c.get("trainee").id, academySlideId(lesson.id), `ra:${lesson.courseId}`, lesson.id, now)
        .run();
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
      await storeAttempt(
        c.env.DB,
        c.get("trainee").id,
        ACADEMY_SCORECARD_MODULE_ID,
        { score: total, total: 24, passed, wrong: [] },
        stored,
        new Date().toISOString(),
      );
      return c.json({ total, max: 24, passed, band, integrityFail, mode });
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
