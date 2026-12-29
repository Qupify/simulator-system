import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { accessGranted } from "../shared/access.ts";
import { canAccessLiveArea, parseRole, roleLabel, type TraineeRole } from "../shared/roles.ts";
import { coursePieces } from "../shared/course/progress.ts";
import { findLesson, getModule, lessonCount, modules } from "../shared/modules/index.ts";
import { toPublicModule, toPublicScenario } from "../shared/public.ts";
import { advanceNepqDrill, isNepqDrillScenario, nepqDrillOpening, startNepqDrillNode } from "../shared/nepq-drill.ts";
import {
  drillObjectionFocus,
  parseDrillNode,
  resolveDrillPick,
  showsNepqScriptGuide,
} from "../shared/nepq-objections.ts";
import { scoreNepqObjections } from "../shared/nepq-scoring.ts";
import { firstName, getScenario, scenarios } from "../shared/scenarios/index.ts";
import { advanceScript } from "../shared/script.ts";
import { scoreTranscript } from "../shared/scoring.ts";
import type { PublicScenario, Scorecard } from "../shared/types.ts";
import {
  describeAiResult,
  extractAiText,
  prospectMessages,
  readChatDeltas,
  runModel,
  scorecardFromModel,
  scoringMessages,
  openProspectVoice,
  transcribeAudio,
  usableProspectLine,
} from "./ai.ts";
import { applyScoreCap } from "../shared/score-cap.ts";
import { takeSentences } from "../shared/voice.ts";
import { HttpError, cleanName, dbFailure, readObject } from "./http.ts";
import { liveMissionsForModule } from "../shared/live/missions.ts";
import { getMission } from "../shared/sandbox/missions.ts";
import { registerAcademy } from "./academy.ts";
import { registerCourse } from "./course.ts";
import { registerLive, liveMissionTitle } from "./live.ts";
import { registerProgress } from "./progress.ts";
import { lessonPractice, modulePractice, registerSandbox } from "./sandbox.ts";

const COOKIE = "lp7_session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

type Trainee = { id: string; name: string; sessionId: string; role: TraineeRole };
type AppEnv = { Bindings: Env; Variables: { trainee: Trainee } };

const app = new Hono<AppEnv>();

app.use("/api/*", async (c, next) => {
  await next();
  c.header("cache-control", "no-store");
});

app.use("/api/*", async (c, next) => {
  if (c.req.path === "/api/health" || c.req.path === "/api/auth/join") {
    await next();
    return;
  }
  try {
    const trainee = await loadSession(c.env.DB, getCookie(c, COOKIE));
    if (!trainee) return c.json({ error: "Sign in required." }, 401);
    c.set("trainee", trainee);
    await next();
  } catch (error) {
    dbFailure(error);
  }
});

app.onError((error, c) => {
  const status = error instanceof HttpError ? error.status : 500;
  if (status >= 500) {
    console.error(
      JSON.stringify({
        message: "request_failed",
        path: c.req.path,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
  const clientMessage = status >= 500 && !(error instanceof HttpError) ? "Something went wrong. Try again." : error.message;
  return c.json({ error: clientMessage }, status as 400);
});

app.notFound((c) => {
  if (c.req.path.startsWith("/api/")) return c.json({ error: "Not found." }, 404);
  return c.text("Not found", 404);
});

app.get("/api/health", (c) => {
  return c.json({ ok: true, accessCodeRequired: teamCode(c.env).length > 0 });
});

app.post("/api/auth/join", async (c) => {
  try {
    const body = await readObject(c.req.raw);
    const name = cleanName(body.name);
    if (!name) throw new HttpError(400, "Use your name, 2 to 40 letters.");
    const gate = await accessGranted(body.accessCode, teamCode(c.env));
    if (gate === "missing") throw new HttpError(401, "This team requires an access code.");
    if (gate === "invalid") throw new HttpError(401, "That access code is not valid.");

    const now = new Date().toISOString();
    const key = name.toLocaleLowerCase();
    const existing = await c.env.DB.prepare("SELECT id, name, role FROM trainees WHERE name_key = ?")
      .bind(key)
      .first<{ id: string; name: string; role: string }>();

    let traineeId = existing?.id;
    let display = existing?.name ?? name;
    let role = parseRole(existing?.role);
    if (!traineeId) {
      traineeId = crypto.randomUUID();
      try {
        await c.env.DB.prepare(
          "INSERT INTO trainees (id, name, name_key, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)",
        )
          .bind(traineeId, name, key, now, now)
          .run();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes("UNIQUE")) dbFailure(error);
        const again = await c.env.DB.prepare("SELECT id, name, role FROM trainees WHERE name_key = ?")
          .bind(key)
          .first<{ id: string; name: string; role: string }>();
        if (!again) dbFailure(error);
        traineeId = again.id;
        display = again.name;
        role = parseRole(again.role);
      }
    } else {
      await c.env.DB.prepare("UPDATE trainees SET last_seen_at = ? WHERE id = ?").bind(now, traineeId).run();
    }

    const sessionId = crypto.randomUUID();
    const expires = new Date(Date.now() + SESSION_MS).toISOString();
    await c.env.DB.prepare(
      "INSERT INTO sessions (id, trainee_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    )
      .bind(sessionId, traineeId, now, expires)
      .run();

    setCookie(c, COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "Lax",
      secure: new URL(c.req.url).protocol === "https:",
      path: "/",
      maxAge: SESSION_MS / 1000,
    });
    return c.json({ trainee: { id: traineeId, name: display, role, roleLabel: roleLabel(role) } });
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/auth/logout", async (c) => {
  const token = getCookie(c, COOKIE);
  if (token) {
    try {
      await c.env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    } catch (error) {
      dbFailure(error);
    }
  }
  deleteCookie(c, COOKIE, { path: "/" });
  return c.json({ ok: true });
});

app.get("/api/me", (c) => {
  const trainee = c.get("trainee");
  return c.json({ trainee: { id: trainee.id, name: trainee.name, role: trainee.role, roleLabel: roleLabel(trainee.role) } });
});

app.get("/api/dashboard", async (c) => {
  try {
    const trainee = c.get("trainee");
    await touch(c.env.DB, trainee.id);
    const [doneRows, quizRows, simRows] = await Promise.all([
      c.env.DB.prepare("SELECT lesson_id FROM lesson_progress WHERE trainee_id = ?")
        .bind(trainee.id)
        .all<{ lesson_id: string }>(),
      c.env.DB.prepare("SELECT module_id, score, total, created_at FROM quiz_attempts WHERE trainee_id = ?")
        .bind(trainee.id)
        .all<QuizRow>(),
      c.env.DB.prepare(
        "SELECT id, scenario_id, status, score_overall, score_source, started_at FROM simulations WHERE trainee_id = ? ORDER BY started_at DESC LIMIT 8",
      )
        .bind(trainee.id)
        .all<SimListRow>(),
    ]);
    const done = new Set(doneRows.results.map((row) => row.lesson_id));
    const bestQuiz = bestByModule(quizRows.results);
    const quizPercents = quizRows.results
      .filter((row) => row.total > 0)
      .map((row) => (100 * row.score) / row.total);
    const completedSims = simRows.results.filter((row) => row.status === "completed" && row.score_overall !== null);
    const next = nextStep(done, bestQuiz);
    return c.json({
      trainee: { id: trainee.id, name: trainee.name },
      lessonsCompleted: done.size,
      lessonsTotal: lessonCount(),
      quizzesTaken: quizRows.results.length,
      quizAverage: average(quizPercents),
      simulationsCompleted: completedSims.length,
      simulationAverage: average(completedSims.map((row) => row.score_overall ?? 0)),
      modules: modules.map((module) => ({
        id: module.id,
        title: module.title,
        level: module.level,
        summary: module.summary,
        lessonCount: module.lessons.length,
        lessonsDone: module.lessons.filter((lesson) => done.has(lesson.id)).length,
        minutes: module.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
        quizBest: bestQuiz.get(module.id)?.percent ?? null,
        quizTotal: module.quiz.length,
        practiceMissions: modulePractice(module.lessons.map((lesson) => lesson.id)),
      })),
      recentSimulations: simRows.results.map((row) => ({
        id: row.id,
        scenarioId: row.scenario_id,
        title: getScenario(row.scenario_id)?.title ?? "Practice call",
        status: row.status,
        overall: row.score_overall,
        source: row.score_source,
        startedAt: row.started_at,
      })),
      next,
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/modules", (c) => {
  return c.json({
    modules: modules.map((module) => ({
      id: module.id,
      title: module.title,
      level: module.level,
      summary: module.summary,
      lessonCount: module.lessons.length,
      minutes: module.lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    })),
  });
});

app.get("/api/modules/:id", async (c) => {
  const module = getModule(c.req.param("id"));
  if (!module) throw new HttpError(404, "That module is not on the floor.");
  try {
    const trainee = c.get("trainee");
    const [progress, quizzes] = await Promise.all([
      c.env.DB.prepare(
        "SELECT lesson_id FROM lesson_progress WHERE trainee_id = ? AND module_id = ?",
      )
        .bind(trainee.id, module.id)
        .all<{ lesson_id: string }>(),
      c.env.DB.prepare(
        "SELECT score, total FROM quiz_attempts WHERE trainee_id = ? AND module_id = ?",
      )
        .bind(trainee.id, module.id)
        .all<{ score: number; total: number }>(),
    ]);
    const done = new Set(progress.results.map((row) => row.lesson_id));
    const best = quizzes.results.reduce<{ score: number; total: number } | null>((current, row) => {
      if (!current) return row;
      return row.score / row.total > current.score / current.total ? row : current;
    }, null);
    const pub = toPublicModule(module);
    return c.json({
      module: {
        ...pub,
        lessons: pub.lessons.map((lesson) => ({ ...lesson, completed: done.has(lesson.id) })),
        quizBest: best ? { score: best.score, total: best.total } : null,
        quizAttempts: quizzes.results.length,
        practiceMissions: modulePractice(module.lessons.map((lesson) => lesson.id)),
        liveMissions: liveMissionsForModule(module.id)
          .filter((mission) => canAccessLiveArea(trainee.role, mission.area))
          .map((mission) => ({
            id: mission.id,
            title: mission.title,
            area: mission.area,
            mode: mission.mode,
            summary: mission.summary,
          })),
      },
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/lessons/:id", async (c) => {
  const found = findLesson(c.req.param("id"));
  if (!found) throw new HttpError(404, "That lesson is not on the floor.");
  try {
    const trainee = c.get("trainee");
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO lesson_visits (trainee_id, lesson_id, first_opened_at, last_opened_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (trainee_id, lesson_id) DO UPDATE SET last_opened_at = excluded.last_opened_at`,
    )
      .bind(trainee.id, found.lesson.id, now, now)
      .run();
    const row = await c.env.DB.prepare(
      "SELECT lesson_id FROM lesson_progress WHERE trainee_id = ? AND lesson_id = ?",
    )
      .bind(trainee.id, found.lesson.id)
      .first<{ lesson_id: string }>();
    const next = found.module.lessons[found.index + 1];
    return c.json({
      module: { id: found.module.id, title: found.module.title },
      lesson: {
        id: found.lesson.id,
        title: found.lesson.title,
        minutes: found.lesson.minutes,
        objective: found.lesson.objective,
        steps: found.lesson.steps,
        tips: found.lesson.tips,
        completed: Boolean(row),
      },
      next: next ? { id: next.id, title: next.title } : null,
      quizId: next ? null : found.module.id,
      missions: lessonPractice(found.lesson.id),
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/progress/lessons", async (c) => {
  try {
    const body = await readObject(c.req.raw);
    const lessonId = typeof body.lessonId === "string" ? body.lessonId : "";
    const found = findLesson(lessonId);
    if (!found) throw new HttpError(404, "That lesson is not on the floor.");
    const trainee = c.get("trainee");
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      "INSERT INTO lesson_progress (trainee_id, lesson_id, module_id, completed_at) VALUES (?, ?, ?, ?) ON CONFLICT (trainee_id, lesson_id) DO NOTHING",
    )
      .bind(trainee.id, found.lesson.id, found.module.id, now)
      .run();
    await touch(c.env.DB, trainee.id);
    return c.json({ completed: true, lessonId: found.lesson.id });
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/quizzes", async (c) => {
  try {
    const body = await readObject(c.req.raw);
    const moduleId = typeof body.moduleId === "string" ? body.moduleId : "";
    const module = getModule(moduleId);
    if (!module) throw new HttpError(404, "That module is not on the floor.");
    const rawAnswers = body.answers;
    if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
      throw new HttpError(400, "Send an answer for each question.");
    }
    const answers = rawAnswers as Record<string, unknown>;
    let score = 0;
    const results = module.quiz.map((question) => {
      const selected = answers[question.id];
      const chosen = typeof selected === "number" && Number.isInteger(selected) ? selected : -1;
      const correct = chosen === question.answer;
      if (correct) score += 1;
      return {
        id: question.id,
        prompt: question.prompt,
        correct,
        selected: chosen,
        correctIndex: question.answer,
        correctChoice: question.choices[question.answer] ?? "",
        explanation: question.explanation,
      };
    });
    const trainee = c.get("trainee");
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      "INSERT INTO quiz_attempts (id, trainee_id, module_id, score, total, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
      .bind(crypto.randomUUID(), trainee.id, module.id, score, module.quiz.length, now)
      .run();
    await touch(c.env.DB, trainee.id);
    const total = module.quiz.length;
    return c.json({
      score,
      total,
      percent: total ? Math.round((100 * score) / total) : 0,
      results,
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/scenarios", (c) => {
  return c.json({ scenarios: scenarios.map(toPublicScenario) });
});

app.get("/api/scenarios/:id", (c) => {
  const scenario = getScenario(c.req.param("id"));
  if (!scenario) throw new HttpError(404, "That scenario is not on the floor.");
  return c.json({ scenario: toPublicScenario(scenario) });
});

app.post("/api/simulations", async (c) => {
  try {
    const body = await readObject(c.req.raw);
    const scenarioId = typeof body.scenarioId === "string" ? body.scenarioId : "";
    const scenario = getScenario(scenarioId);
    if (!scenario) throw new HttpError(404, "That scenario is not on the floor.");
    const trainee = c.get("trainee");
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const drillPick = isNepqDrillScenario(scenario.id)
      ? resolveDrillPick({
          mode: body.drillMode,
          objection: body.objection,
        })
      : null;
    const startNode = drillPick ? startNepqDrillNode(drillPick) : scenario.startNode;
    const openingLine = drillPick ? nepqDrillOpening(drillPick) : scenario.openingLine;
    await c.env.DB.batch([
      c.env.DB.prepare(
        "INSERT INTO simulations (id, trainee_id, scenario_id, status, node_id, ai_replies, script_replies, started_at) VALUES (?, ?, ?, 'active', ?, 0, 0, ?)",
      ).bind(id, trainee.id, scenario.id, startNode, now),
      c.env.DB.prepare(
        "INSERT INTO simulation_messages (id, simulation_id, seq, role, content, source, created_at) VALUES (?, ?, 1, 'prospect', ?, 'opening', ?)",
      ).bind(crypto.randomUUID(), id, openingLine, now),
    ]);
    return c.json({ simulation: await presentSimulation(c.env.DB, id) });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/simulations/:id", async (c) => {
  try {
    const simulation = await ownedSimulation(c.env.DB, c.req.param("id"), c.get("trainee").id);
    return c.json({ simulation: await presentSimulation(c.env.DB, simulation.id) });
  } catch (error) {
    dbFailure(error);
  }
});

async function streamCallTurn(
  env: Env,
  simulation: SimRecord,
  scenario: NonNullable<ReturnType<typeof getScenario>>,
  history: MessageRow[],
  text: string,
  scripted: { say: string; next: string },
  aiAvailable: boolean,
): Promise<Response> {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      let reply = scripted.say;
      let source: "ai" | "script" = "script";
      let nextNode = scripted.next;
      let aiFallback: string | null = null;
      try {
        if (aiAvailable && env.AI) {
          const messages = prospectMessages(scenario, history.map(toTurn), text, simulation.node_id);
          messages.splice(1, 0, {
            role: "system",
            content: "Reply in one or two short spoken sentences. No lists and no stage directions.",
          });
          const raw = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages,
            max_tokens: 160,
            temperature: 0.7,
            stream: true,
          });
          let pending = "";
          const full = await readChatDeltas(raw, (delta) => {
            pending += delta;
            const split = takeSentences(pending);
            pending = split.rest;
            for (const sentence of split.ready) send({ type: "sentence", text: sentence });
          });
          if (pending.trim()) send({ type: "sentence", text: pending.trim() });
          const usable = usableProspectLine(full);
          if (!usable) throw new Error("empty_or_broken_prospect_line");
          reply = usable;
          source = "ai";
          nextNode = simulation.node_id;
        } else {
          send({ type: "sentence", text: reply });
        }
      } catch (error) {
        console.error(
          JSON.stringify({
            message: "workers_ai_unavailable",
            simulationId: simulation.id,
            error: error instanceof Error ? error.message : String(error),
          }),
        );
        reply = scripted.say;
        source = "script";
        nextNode = scripted.next;
        aiFallback = "The coaching model didn't answer, so this line is the practice script.";
        send({ type: "sentence", text: reply });
        send({ type: "notice", text: aiFallback });
      }
      try {
        const now = new Date().toISOString();
        const seq = (history.at(-1)?.seq ?? 0) + 1;
        await env.DB.batch([
          env.DB.prepare(
            "INSERT INTO simulation_messages (id, simulation_id, seq, role, content, source, created_at) VALUES (?, ?, ?, 'trainee', ?, 'trainee', ?)",
          ).bind(crypto.randomUUID(), simulation.id, seq, text, now),
          env.DB.prepare(
            "INSERT INTO simulation_messages (id, simulation_id, seq, role, content, source, created_at) VALUES (?, ?, ?, 'prospect', ?, ?, ?)",
          ).bind(crypto.randomUUID(), simulation.id, seq + 1, reply, source, now),
          env.DB.prepare(
            `UPDATE simulations
             SET node_id = ?,
                 ai_replies = ai_replies + ?,
                 script_replies = script_replies + ?
             WHERE id = ?`,
          ).bind(nextNode, source === "ai" ? 1 : 0, source === "script" ? 1 : 0, simulation.id),
        ]);
        send({ type: "done", aiFallback, simulation: await presentSimulation(env.DB, simulation.id) });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not save the turn.";
        send({ type: "error", error: message });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-store" },
  });
}

app.post("/api/simulations/:id/messages", async (c) => {
  try {
    const trainee = c.get("trainee");
    const simulation = await ownedSimulation(c.env.DB, c.req.param("id"), trainee.id);
    if (simulation.status !== "active") throw new HttpError(409, "This call is already scored.");
    const scenario = getScenario(simulation.scenario_id);
    if (!scenario) throw new HttpError(404, "That scenario is no longer available.");
    const body = await readObject(c.req.raw);
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) throw new HttpError(400, "Say something before you send.");
    if (text.length > 2000) throw new HttpError(400, "Keep a turn under 2000 characters.");

    const history = await messageRows(c.env.DB, simulation.id);
    const traineeTurns = history.filter((row) => row.role === "trainee").length + 1;
    const scripted = isNepqDrillScenario(scenario.id)
      ? advanceNepqDrill(simulation.node_id, text, traineeTurns)
      : advanceScript(scenario, simulation.node_id, text, traineeTurns);
    let reply = scripted.say;
    let source: "ai" | "script" = "script";
    let nextNode = scripted.next;
    const aiAvailable = Boolean(c.env.AI) && simulation.script_replies === 0;

    let aiFallback: string | null = null;
    if (body.stream === true) {
      return streamCallTurn(c.env, simulation, scenario, history, text, scripted, aiAvailable);
    }
    if (aiAvailable) {
      try {
        const generated = await runModel(
          c.env.AI,
          prospectMessages(scenario, history.map(toTurn), text, simulation.node_id),
          220,
        );
        const usable = usableProspectLine(generated);
        if (!usable) throw new Error("empty_or_broken_prospect_line");
        reply = usable;
        source = "ai";
        nextNode = simulation.node_id;
      } catch (error) {
        console.error(
          JSON.stringify({
            message: "workers_ai_unavailable",
            simulationId: simulation.id,
            error: error instanceof Error ? error.message : String(error),
          }),
        );
        reply = scripted.say;
        source = "script";
        nextNode = scripted.next;
        aiFallback = "The coaching model didn't answer, so this line is the practice script.";
      }
    }

    const now = new Date().toISOString();
    const seq = (history.at(-1)?.seq ?? 0) + 1;
    await c.env.DB.batch([
      c.env.DB.prepare(
        "INSERT INTO simulation_messages (id, simulation_id, seq, role, content, source, created_at) VALUES (?, ?, ?, 'trainee', ?, 'trainee', ?)",
      ).bind(crypto.randomUUID(), simulation.id, seq, text, now),
      c.env.DB.prepare(
        "INSERT INTO simulation_messages (id, simulation_id, seq, role, content, source, created_at) VALUES (?, ?, ?, 'prospect', ?, ?, ?)",
      ).bind(crypto.randomUUID(), simulation.id, seq + 1, reply, source, now),
      c.env.DB.prepare(
        `UPDATE simulations
         SET node_id = ?,
             ai_replies = ai_replies + ?,
             script_replies = script_replies + ?
         WHERE id = ?`,
      ).bind(nextNode, source === "ai" ? 1 : 0, source === "script" ? 1 : 0, simulation.id),
    ]);

    return c.json({
      reply: { content: reply, source },
      aiFallback,
      simulation: await presentSimulation(c.env.DB, simulation.id),
    });
  } catch (error) {
    dbFailure(error);
  }
});

async function spokenResponse(env: Env, text: string): Promise<Response> {
  if (!text) throw new HttpError(400, "Nothing to say.");
  if (text.length > 500) throw new HttpError(400, "That line is too long to speak.");
  if (!env.AI) throw new HttpError(503, "Prospect voice is off in this environment.");
  try {
    const audio = await openProspectVoice(env.AI, text);
    if (audio instanceof ReadableStream) {
      return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
    }
    return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && error.message === "prospect_voice_unavailable") {
      throw new HttpError(503, "Prospect voice is unavailable. The browser will speak this line.");
    }
    throw error;
  }
}

app.get("/api/voice/speak", async (c) => {
  try {
    return await spokenResponse(c.env, c.req.query("text")?.trim() ?? "");
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/voice/speak", async (c) => {
  try {
    const body = await readObject(c.req.raw);
    const text = typeof body.text === "string" ? body.text.trim() : "";
    return await spokenResponse(c.env, text);
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/simulations/:id/transcribe", async (c) => {
  try {
    const trainee = c.get("trainee");
    const simulation = await ownedSimulation(c.env.DB, c.req.param("id"), trainee.id);
    if (simulation.status !== "active") throw new HttpError(409, "This call is already scored.");
    if (!c.env.AI) throw new HttpError(503, "Voice transcription is off in this environment. Type your line.");
    const bytes = new Uint8Array(await c.req.arrayBuffer());
    if (bytes.byteLength < 400) throw new HttpError(400, "No speech was heard. Try again or type your line.");
    if (bytes.byteLength > 1_500_000) throw new HttpError(400, "That turn was too long. Say it in a shorter clip or type it.");
    const text = await transcribeAudio(c.env.AI, bytes);
    if (!text) throw new HttpError(422, "No speech was heard. Try again or type your line.");
    return c.json({ text });
  } catch (error) {
    dbFailure(error);
  }
});

app.post("/api/simulations/:id/complete", async (c) => {
  try {
    const trainee = c.get("trainee");
    const simulation = await ownedSimulation(c.env.DB, c.req.param("id"), trainee.id);
    if (simulation.status === "completed" && simulation.feedback_json) {
      return c.json({
        scorecard: parseScorecard(simulation.feedback_json),
        simulation: await presentSimulation(c.env.DB, simulation.id),
      });
    }
    const scenario = getScenario(simulation.scenario_id);
    if (!scenario) throw new HttpError(404, "That scenario is no longer available.");
    const history = await messageRows(c.env.DB, simulation.id);
    const traineeLines = history.filter((row) => row.role === "trainee").map((row) => row.content);
    if (traineeLines.length === 0) {
      throw new HttpError(400, "Say something on the call before you score it.");
    }
    const drill = parseDrillNode(simulation.node_id);
    const rules = drill
      ? scoreNepqObjections({
          traineeLines,
          suggestedLines: scenario.suggestedLines,
          pick: drill.pick,
        })
      : scoreTranscript({
          traineeLines,
          prospectFirstName: firstName(scenario.persona.name),
          business: scenario.persona.business,
          objectionFocus: scenario.objectionFocus,
          suggestedLines: scenario.suggestedLines,
        });
    let scorecard: Scorecard = rules;
    if (simulation.ai_replies > 0 && c.env.AI) {
      try {
        const prospectLines = history.filter((row) => row.role === "prospect").map((row) => row.content);
        const raw = await c.env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: scoringMessages(scenario, traineeLines, prospectLines, simulation.node_id),
          max_tokens: 700,
          temperature: 0.2,
        });
        const generated = extractAiText(raw);
        const parsed = scorecardFromModel(generated, scenario.suggestedLines);
        if (parsed) {
          const transcript = traineeLines.join("\n").toLowerCase();
          const evidence = (parsed.evidence ?? []).filter((quote) => transcript.includes(quote.trim().toLowerCase()));
          scorecard = { ...parsed, evidence };
        }
        else {
          console.error(
            JSON.stringify({
              message: "scorecard_parse_failed",
              simulationId: simulation.id,
              shape: describeAiResult(raw),
              preview: generated.slice(0, 400),
            }),
          );
        }
      } catch (error) {
        console.error(
          JSON.stringify({
            message: "workers_ai_score_unavailable",
            simulationId: simulation.id,
            error: error instanceof Error ? error.message : String(error),
          }),
        );
      }
    }
    scorecard = applyScoreCap(scorecard, traineeLines, drill?.pick ?? null);
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE simulations
       SET status = 'completed', ended_at = ?, score_rapport = ?, score_discovery = ?, score_objections = ?,
           score_value = ?, score_closing = ?, score_overall = ?, score_source = ?, feedback_json = ?
       WHERE id = ?`,
    )
      .bind(
        now,
        scorecard.rapport,
        scorecard.discovery,
        scorecard.objections,
        scorecard.value,
        scorecard.closing,
        scorecard.overall,
        scorecard.source,
        JSON.stringify(scorecard),
        simulation.id,
      )
      .run();
    await touch(c.env.DB, trainee.id);
    return c.json({
      scorecard,
      simulation: await presentSimulation(c.env.DB, simulation.id),
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/team", async (c) => {
  try {
    const rows = await c.env.DB.prepare(
      `SELECT t.id, t.name, t.created_at, t.last_seen_at,
        (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.trainee_id = t.id) AS lessons_done,
        (SELECT AVG(100.0 * q.score / q.total) FROM quiz_attempts q WHERE q.trainee_id = t.id AND q.total > 0) AS quiz_avg,
        (SELECT COUNT(*) FROM simulations s WHERE s.trainee_id = t.id AND s.status = 'completed') AS sims_done,
        (SELECT AVG(s.score_overall) FROM simulations s WHERE s.trainee_id = t.id AND s.status = 'completed') AS sim_avg,
        (SELECT COUNT(DISTINCT mission_id) FROM mission_attempts m WHERE m.trainee_id = t.id) AS missions_done,
        (SELECT AVG(m.score) FROM mission_attempts m WHERE m.trainee_id = t.id) AS mission_avg,
        (SELECT COUNT(DISTINCT mission_id) FROM live_mission_attempts l WHERE l.trainee_id = t.id AND l.status = 'passed') AS live_done,
        (SELECT AVG(l.score) FROM live_mission_attempts l WHERE l.trainee_id = t.id AND l.status = 'passed') AS live_avg
       FROM trainees t
       ORDER BY t.last_seen_at DESC`,
    ).all<TeamRow>();
    const [courseSlides, courseQuizzes] = await Promise.all([
      c.env.DB.prepare("SELECT trainee_id, slide_id FROM course_slide_views").all<{ trainee_id: string; slide_id: string }>(),
      c.env.DB.prepare("SELECT trainee_id, module_id, score, total, created_at FROM course_quiz_attempts").all<{
        trainee_id: string;
        module_id: string;
        score: number;
        total: number;
        created_at: string;
      }>(),
    ]);
    const courseTotal = coursePieces(new Set(), []).length;
    return c.json({
      lessonsTotal: lessonCount(),
      courseTotal,
      trainees: rows.results.map((row) => {
        const seen = new Set(courseSlides.results.filter((item) => item.trainee_id === row.id).map((item) => item.slide_id));
        const pieces = coursePieces(
          seen,
          courseQuizzes.results
            .filter((item) => item.trainee_id === row.id)
            .map((item) => ({ moduleId: item.module_id, score: item.score, total: item.total, at: item.created_at })),
        );
        return {
          id: row.id,
          name: row.name,
          createdAt: row.created_at,
          lastSeenAt: row.last_seen_at,
          lessonsDone: numberOrZero(row.lessons_done),
          quizAverage: numberOrNull(row.quiz_avg),
          simulationsCompleted: numberOrZero(row.sims_done),
          simulationAverage: numberOrNull(row.sim_avg),
          missionsCompleted: numberOrZero(row.missions_done),
          missionAverage: numberOrNull(row.mission_avg),
          livePassed: numberOrZero(row.live_done),
          liveAverage: numberOrNull(row.live_avg),
          courseDone: pieces.filter((piece) => piece.status === "completed").length,
          courseTotal,
        };
      }),
    });
  } catch (error) {
    dbFailure(error);
  }
});

app.get("/api/team/:id", async (c) => {
  try {
    const trainee = await c.env.DB.prepare(
      "SELECT id, name, created_at, last_seen_at FROM trainees WHERE id = ?",
    )
      .bind(c.req.param("id"))
      .first<{ id: string; name: string; created_at: string; last_seen_at: string }>();
    if (!trainee) throw new HttpError(404, "That trainee is not on the floor.");
    const [doneRows, quizRows, simRows, missionRows, liveRows, courseSlides, courseQuizzes] = await Promise.all([
      c.env.DB.prepare("SELECT lesson_id, module_id FROM lesson_progress WHERE trainee_id = ?")
        .bind(trainee.id)
        .all<{ lesson_id: string; module_id: string }>(),
      c.env.DB.prepare(
        "SELECT id, module_id, score, total, created_at FROM quiz_attempts WHERE trainee_id = ? ORDER BY created_at DESC",
      )
        .bind(trainee.id)
        .all<QuizRow & { id: string }>(),
      c.env.DB.prepare(
        `SELECT id, scenario_id, score_rapport, score_discovery, score_objections, score_value, score_closing,
                score_overall, score_source, started_at
         FROM simulations WHERE trainee_id = ? AND status = 'completed' ORDER BY started_at ASC`,
      )
        .bind(trainee.id)
        .all<CompletedSimRow>(),
      c.env.DB.prepare(
        "SELECT id, mission_id, score, seconds, hints, mistakes, completed_at FROM mission_attempts WHERE trainee_id = ? ORDER BY completed_at DESC",
      )
        .bind(trainee.id)
        .all<MissionRow>(),
      c.env.DB.prepare(
        "SELECT id, mission_id, marker, mode, status, score, detail, started_at, completed_at FROM live_mission_attempts WHERE trainee_id = ? ORDER BY started_at DESC",
      )
        .bind(trainee.id)
        .all<LiveRow>(),
      c.env.DB.prepare("SELECT slide_id FROM course_slide_views WHERE trainee_id = ?").bind(trainee.id).all<{ slide_id: string }>(),
      c.env.DB.prepare("SELECT module_id, score, total, created_at FROM course_quiz_attempts WHERE trainee_id = ? ORDER BY created_at DESC")
        .bind(trainee.id)
        .all<{ module_id: string; score: number; total: number; created_at: string }>(),
    ]);
    const done = new Set(doneRows.results.map((row) => row.lesson_id));
    const bestQuiz = bestByModule(quizRows.results);
    const academy = coursePieces(
      new Set(courseSlides.results.map((row) => row.slide_id)),
      courseQuizzes.results.map((row) => ({ moduleId: row.module_id, score: row.score, total: row.total, at: row.created_at })),
    );
    return c.json({
      trainee: {
        id: trainee.id,
        name: trainee.name,
        createdAt: trainee.created_at,
        lastSeenAt: trainee.last_seen_at,
      },
      lessonsDone: done.size,
      lessonsTotal: lessonCount(),
      modules: modules.map((module) => ({
        id: module.id,
        title: module.title,
        lessonsDone: module.lessons.filter((lesson) => done.has(lesson.id)).length,
        lessonCount: module.lessons.length,
        quizBest: bestQuiz.get(module.id)?.percent ?? null,
        quizTotal: module.quiz.length,
      })),
      quizzes: quizRows.results.map((row) => ({
        id: row.id,
        moduleId: row.module_id,
        moduleTitle: getModule(row.module_id)?.title ?? row.module_id,
        score: row.score,
        total: row.total,
        createdAt: row.created_at,
      })),
      simulations: simRows.results.map((row) => ({
        id: row.id,
        scenarioId: row.scenario_id,
        title: getScenario(row.scenario_id)?.title ?? "Practice call",
        rapport: row.score_rapport,
        discovery: row.score_discovery,
        objections: row.score_objections,
        value: row.score_value,
        closing: row.score_closing,
        overall: row.score_overall,
        source: row.score_source,
        startedAt: row.started_at,
      })),
      missions: missionRows.results.map((row) => ({
        id: row.id,
        missionId: row.mission_id,
        title: publicMissionTitle(row.mission_id),
        score: row.score,
        seconds: row.seconds,
        hints: row.hints,
        mistakes: row.mistakes,
        completedAt: row.completed_at,
      })),
      liveMissions: liveRows.results.map((row) => ({
        id: row.id,
        missionId: row.mission_id,
        title: liveMissionTitle(row.mission_id),
        marker: row.marker,
        mode: row.mode,
        status: row.status,
        score: row.score,
        detail: row.detail,
        startedAt: row.started_at,
        completedAt: row.completed_at,
      })),
      course: academy.map((piece) => ({
        id: piece.id,
        title: piece.title,
        kind: piece.kind,
        status: piece.status,
        bestScore: piece.bestScore,
        attempts: piece.attempts,
      })),
    });
  } catch (error) {
    dbFailure(error);
  }
});

registerSandbox(app);
registerLive(app);
registerCourse(app);
registerAcademy(app);
registerProgress(app);

function publicMissionTitle(id: string): string {
  return getMission(id)?.title ?? id;
}

function teamCode(env: Env): string {
  return typeof env.TEAM_ACCESS_CODE === "string" ? env.TEAM_ACCESS_CODE.trim() : "";
}

async function loadSession(db: D1Database, token: string | undefined): Promise<Trainee | null> {
  if (!token) return null;
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, t.id, t.name, t.role
       FROM sessions s JOIN trainees t ON t.id = s.trainee_id
       WHERE s.id = ?`,
    )
    .bind(token)
    .first<{ session_id: string; expires_at: string; id: string; name: string; role: string }>();
  if (!row) return null;
  if (row.expires_at < new Date().toISOString()) {
    await db.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    return null;
  }
  return { id: row.id, name: row.name, sessionId: row.session_id, role: parseRole(row.role) };
}

async function touch(db: D1Database, traineeId: string): Promise<void> {
  await db.prepare("UPDATE trainees SET last_seen_at = ? WHERE id = ?").bind(new Date().toISOString(), traineeId).run();
}

type SimRecord = {
  id: string;
  trainee_id: string;
  scenario_id: string;
  status: string;
  node_id: string;
  ai_replies: number;
  script_replies: number;
  feedback_json: string | null;
};

async function ownedSimulation(db: D1Database, id: string, traineeId: string): Promise<SimRecord> {
  const row = await db
    .prepare(
      "SELECT id, trainee_id, scenario_id, status, node_id, ai_replies, script_replies, feedback_json FROM simulations WHERE id = ?",
    )
    .bind(id)
    .first<SimRecord>();
  if (!row || row.trainee_id !== traineeId) throw new HttpError(404, "That call is not on your floor.");
  return row;
}

type MessageRow = {
  id: string;
  seq: number;
  role: string;
  content: string;
  source: string;
  created_at: string;
};

async function messageRows(db: D1Database, simulationId: string): Promise<MessageRow[]> {
  const rows = await db
    .prepare(
      "SELECT id, seq, role, content, source, created_at FROM simulation_messages WHERE simulation_id = ? ORDER BY seq ASC",
    )
    .bind(simulationId)
    .all<MessageRow>();
  return rows.results;
}

function toTurn(row: MessageRow): { role: "trainee" | "prospect"; content: string } {
  return { role: row.role === "trainee" ? "trainee" : "prospect", content: row.content };
}

async function presentSimulation(db: D1Database, id: string) {
  const row = await db
    .prepare(
      `SELECT id, scenario_id, status, node_id, ai_replies, script_replies, started_at, feedback_json
       FROM simulations WHERE id = ?`,
    )
    .bind(id)
    .first<{
      id: string;
      scenario_id: string;
      status: string;
      node_id: string;
      ai_replies: number;
      script_replies: number;
      started_at: string;
      feedback_json: string | null;
    }>();
  if (!row) throw new HttpError(404, "That call is not on your floor.");
  const scenario = getScenario(row.scenario_id);
  if (!scenario) throw new HttpError(404, "That scenario is no longer available.");
  const messages = await messageRows(db, id);
  const drill = parseDrillNode(row.node_id);
  const publicScenario: PublicScenario = toPublicScenario(scenario);
  if (drill) publicScenario.objectionFocus = drillObjectionFocus(drill.pick);
  return {
    id: row.id,
    status: row.status,
    startedAt: row.started_at,
    scenario: publicScenario,
    drill: drill
      ? {
          mode: drill.pick.mode,
          objections: drill.pick.ids,
        }
      : null,
    scriptGuide: showsNepqScriptGuide(scenario.id),
    aiReplies: row.ai_replies,
    scriptReplies: row.script_replies,
    messages: messages.map((message) => ({
      id: message.id,
      role: message.role === "trainee" ? "trainee" : "prospect",
      content: message.content,
      source: message.source,
      createdAt: message.created_at,
    })),
    scorecard: row.status === "completed" ? parseScorecard(row.feedback_json) : null,
  };
}

function parseScorecard(raw: string | null): Scorecard | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Scorecard;
    if (typeof value?.overall !== "number") return null;
    return value;
  } catch {
    return null;
  }
}

type QuizRow = { module_id: string; score: number; total: number; created_at: string };

function bestByModule(rows: { module_id: string; score: number; total: number }[]): Map<string, { percent: number }> {
  const best = new Map<string, { percent: number }>();
  for (const row of rows) {
    if (row.total <= 0) continue;
    const percent = Math.round((100 * row.score) / row.total);
    const current = best.get(row.module_id);
    if (!current || percent > current.percent) best.set(row.module_id, { percent });
  }
  return best;
}

function nextStep(
  done: Set<string>,
  bestQuiz: Map<string, { percent: number }>,
):
  | { kind: "lesson"; moduleId: string; moduleTitle: string; lessonId: string; lessonTitle: string }
  | { kind: "quiz"; moduleId: string; moduleTitle: string }
  | null {
  for (const module of modules) {
    const lesson = module.lessons.find((item) => !done.has(item.id));
    if (lesson) {
      return {
        kind: "lesson",
        moduleId: module.id,
        moduleTitle: module.title,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
      };
    }
  }
  for (const module of modules) {
    if (!bestQuiz.has(module.id)) {
      return { kind: "quiz", moduleId: module.id, moduleTitle: module.title };
    }
  }
  return null;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function numberOrZero(value: unknown): number {
  const n = numberOrNull(value);
  return n === null ? 0 : Math.round(n);
}

function numberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Math.round(Number(value));
  return null;
}

type SimListRow = {
  id: string;
  scenario_id: string;
  status: string;
  score_overall: number | null;
  score_source: string | null;
  started_at: string;
};

type TeamRow = {
  id: string;
  name: string;
  created_at: string;
  last_seen_at: string;
  lessons_done: number | null;
  quiz_avg: number | null;
  sims_done: number | null;
  sim_avg: number | null;
  missions_done: number | null;
  mission_avg: number | null;
  live_done: number | null;
  live_avg: number | null;
};

type LiveRow = {
  id: string;
  mission_id: string;
  marker: string;
  mode: string;
  status: string;
  score: number | null;
  detail: string | null;
  started_at: string;
  completed_at: string | null;
};

type MissionRow = {
  id: string;
  mission_id: string;
  score: number;
  seconds: number;
  hints: number;
  mistakes: number;
  completed_at: string;
};

type CompletedSimRow = {
  id: string;
  scenario_id: string;
  score_rapport: number | null;
  score_discovery: number | null;
  score_objections: number | null;
  score_value: number | null;
  score_closing: number | null;
  score_overall: number | null;
  score_source: string | null;
  started_at: string;
};

export default {
  fetch(request, env, ctx) {
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
