import type { Hono } from "hono";
import { decodeAudio } from "../shared/audio.ts";
import { findCourseNarration, findCourseSlide, getCourseModule } from "../shared/course/modules.ts";
import { courseAudioCacheKey, courseNarrationText } from "../shared/course/audio.ts";
import { gradeCourseQuiz, presentCourse, type CourseQuizAttempt } from "../shared/course/progress.ts";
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

async function loadCourseState(db: D1Database, traineeId: string) {
  const [slides, quizzes, state] = await Promise.all([
    db.prepare("SELECT slide_id, seen_at FROM course_slide_views WHERE trainee_id = ?").bind(traineeId).all<{ slide_id: string; seen_at: string }>(),
    db
      .prepare("SELECT module_id, score, total, passed, answers_json, wrong_json, created_at FROM course_quiz_attempts WHERE trainee_id = ?")
      .bind(traineeId)
      .all<{
        module_id: string;
        score: number;
        total: number;
        passed: number;
        answers_json: string | null;
        wrong_json: string | null;
        created_at: string;
      }>(),
    db.prepare("SELECT module_id, last_slide_id FROM course_module_state WHERE trainee_id = ?")
      .bind(traineeId)
      .all<{ module_id: string; last_slide_id: string }>(),
  ]);
  const attempts: CourseQuizAttempt[] = quizzes.results.map((row) => ({
    moduleId: row.module_id,
    score: row.score,
    total: row.total,
    at: row.created_at,
    passed: row.passed === 1,
    answers: parseIndexList(row.answers_json),
    wrong: parseIndexList(row.wrong_json),
  }));
  const lastByModule: Record<string, string> = {};
  for (const row of state.results) lastByModule[row.module_id] = row.last_slide_id;
  return {
    seen: new Set(slides.results.map((row) => row.slide_id)),
    quizzes: attempts,
    lastByModule,
  };
}

async function rememberSlide(db: D1Database, traineeId: string, moduleId: string, slideId: string, now: string) {
  await db
    .prepare(
      `INSERT INTO course_module_state (trainee_id, module_id, last_slide_id, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (trainee_id, module_id) DO UPDATE SET last_slide_id = excluded.last_slide_id, updated_at = excluded.updated_at`,
    )
    .bind(traineeId, moduleId, slideId, now)
    .run();
}

export function registerCourse(app: Hono<AppEnv>) {
  app.get("/api/course", async (c) => {
    try {
      const state = await loadCourseState(c.env.DB, c.get("trainee").id);
      return c.json(presentCourse(state.seen, state.quizzes, state.lastByModule));
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/course/slides/:id/seen", async (c) => {
    try {
      const found = findCourseSlide(c.req.param("id"));
      if (!found) throw new HttpError(404, "That slide is not in the course.");
      const now = new Date().toISOString();
      await c.env.DB.prepare(
        `INSERT INTO course_slide_views (trainee_id, slide_id, module_id, lesson_id, seen_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (trainee_id, slide_id) DO UPDATE SET seen_at = excluded.seen_at`,
      )
        .bind(c.get("trainee").id, found.slide.id, found.module.id, found.lesson.id, now)
        .run();
      await rememberSlide(c.env.DB, c.get("trainee").id, found.module.id, found.slide.id, now);
      return c.json({ ok: true, slideId: found.slide.id });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/course/modules/:id/quiz", async (c) => {
    try {
      const module = getCourseModule(c.req.param("id"));
      if (!module) throw new HttpError(404, "That course module is not on the floor.");
      const body = await readObject(c.req.raw);
      const answers = Array.isArray(body.answers) ? body.answers : [];
      const grade = gradeCourseQuiz(module, answers);
      const now = new Date().toISOString();
      const storedAnswers = answers.map((value) => (typeof value === "number" && Number.isInteger(value) ? value : -1));
      await c.env.DB.prepare(
        "INSERT INTO course_quiz_attempts (id, trainee_id, module_id, score, total, passed, created_at, answers_json, wrong_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
        .bind(
          crypto.randomUUID(),
          c.get("trainee").id,
          module.id,
          grade.score,
          grade.total,
          grade.passed ? 1 : 0,
          now,
          JSON.stringify(storedAnswers),
          JSON.stringify(grade.wrong),
        )
        .run();
      return c.json({ score: grade.score, total: grade.total, passed: grade.passed, wrong: grade.wrong });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/course/audio", async (c) => {
    try {
      const found = findCourseNarration(c.req.query("clip") ?? "");
      if (!found || !found.transcript.trim()) throw new HttpError(404, "That narration is not in the course.");
      if (!c.env.AI) throw new HttpError(503, "Voice instructions are off in this environment.");
      const spoken = found.transcript.trim().slice(0, 900);
      const cacheKey = new Request(await courseAudioCacheKey(c.req.url, spoken, VOICE), { method: "GET" });
      const cache = caches.default;
      const hit = await cache.match(cacheKey).catch(() => undefined);
      if (hit) return hit;
      let audio: ReadableStream<Uint8Array> | Uint8Array;
      try {
        audio = await openProspectVoice(c.env.AI, spoken, 900);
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
      c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()).catch(() => undefined));
      return response;
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/course/modules/:moduleId/audio", async (c) => {
    try {
      const spoken = courseNarrationText(c.req.param("moduleId"), c.req.query("screen") ?? "");
      if (!spoken) throw new HttpError(404, "That narration is not in the course.");
      if (!c.env.AI) throw new HttpError(503, "Voice instructions are off in this environment.");
      const cacheKey = new Request(await courseAudioCacheKey(c.req.url, spoken, VOICE), { method: "GET" });
      const cache = caches.default;
      const hit = await cache.match(cacheKey).catch(() => undefined);
      if (hit) return hit;
      let audio: ReadableStream<Uint8Array> | Uint8Array;
      try {
        audio = await openProspectVoice(c.env.AI, spoken, 900);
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
      c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()).catch(() => undefined));
      return response;
    } catch (error) {
      dbFailure(error);
    }
  });
}
