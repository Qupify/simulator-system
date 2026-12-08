import type { Context, Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { managerCodeMatches } from "../shared/access.ts";
import { liveMissions } from "../shared/live/missions.ts";
import { canAccessLiveArea, parseRole, roleLabel, type TraineeRole } from "../shared/roles.ts";
import { modules } from "../shared/modules/index.ts";
import {
  FINISHED_DEFINITION,
  itemStatus,
  moduleStatus,
  quizStatus,
  summarize,
  toCsv,
  type ItemStatus,
} from "../shared/progress/rules.ts";
import { missions as sandboxMissions } from "../shared/sandbox/missions.ts";
import { scenarios } from "../shared/scenarios/index.ts";
import { HttpError, dbFailure, readObject } from "./http.ts";

const COOKIE = "lp7_manager";
const SESSION_MS = 8 * 60 * 60 * 1000;

type AppEnv = {
  Bindings: Env;
  Variables: { trainee: { id: string; name: string; sessionId: string; role: TraineeRole } };
};

type History = { at: string; score: number | null; label: string };

type ReportItem = {
  area: "tutorials" | "calls" | "sandbox" | "live";
  id: string;
  title: string;
  kind: string;
  status: ItemStatus;
  bestScore: number | null;
  attempts: number;
  lastAt: string | null;
  history: History[];
};

type AreaSummary = { id: string; label: string; done: number; total: number; percent: number };

type Report = {
  trainee: { id: string; name: string; lastSeenAt: string; role: TraineeRole; roleLabel: string };
  definition: string;
  overall: ReturnType<typeof summarize>;
  areas: AreaSummary[];
  modules: {
    id: string;
    title: string;
    status: ItemStatus;
    lessonsDone: number;
    lessonCount: number;
    quizStatus: ItemStatus;
    quizBest: number | null;
  }[];
  items: ReportItem[];
};

function latest(values: string[]): string | null {
  if (values.length === 0) return null;
  return values.slice().sort().at(-1) ?? null;
}

function maxNumber(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.max(...values);
}

export async function buildReport(
  db: D1Database,
  trainee: { id: string; name: string; lastSeenAt: string; role: TraineeRole },
): Promise<Report> {
  const [lessons, visits, quizzes, sims, sandboxDone, sandboxRuns, liveRows] = await Promise.all([
    db.prepare("SELECT lesson_id, completed_at FROM lesson_progress WHERE trainee_id = ?").bind(trainee.id).all<{ lesson_id: string; completed_at: string }>(),
    db.prepare("SELECT lesson_id, first_opened_at, last_opened_at FROM lesson_visits WHERE trainee_id = ?").bind(trainee.id).all<{ lesson_id: string; first_opened_at: string; last_opened_at: string }>(),
    db.prepare("SELECT module_id, score, total, created_at FROM quiz_attempts WHERE trainee_id = ?").bind(trainee.id).all<{ module_id: string; score: number; total: number; created_at: string }>(),
    db.prepare("SELECT id, scenario_id, status, score_overall, started_at, ended_at FROM simulations WHERE trainee_id = ?").bind(trainee.id).all<{ id: string; scenario_id: string; status: string; score_overall: number | null; started_at: string; ended_at: string | null }>(),
    db.prepare("SELECT mission_id, score, seconds, hints, mistakes, completed_at FROM mission_attempts WHERE trainee_id = ?").bind(trainee.id).all<{ mission_id: string; score: number; seconds: number; hints: number; mistakes: number; completed_at: string }>(),
    db.prepare("SELECT mission_id, status, started_at, updated_at, completed_at FROM sandbox_runs WHERE trainee_id = ?").bind(trainee.id).all<{ mission_id: string; status: string; started_at: string; updated_at: string; completed_at: string | null }>(),
    db.prepare("SELECT mission_id, mode, status, score, detail, marker, started_at, completed_at FROM live_mission_attempts WHERE trainee_id = ?").bind(trainee.id).all<{ mission_id: string; mode: string; status: string; score: number | null; detail: string | null; marker: string; started_at: string; completed_at: string | null }>(),
  ]);

  const doneLessons = new Map(lessons.results.map((row) => [row.lesson_id, row.completed_at]));
  const opened = new Map(visits.results.map((row) => [row.lesson_id, row.last_opened_at]));
  const items: ReportItem[] = [];

  const moduleRows = modules.map((module) => {
    const lessonStatuses = module.lessons.map((lesson) => {
      const completedAt = doneLessons.get(lesson.id) ?? null;
      const openedAt = opened.get(lesson.id) ?? null;
      const status = itemStatus(Boolean(completedAt), Boolean(openedAt));
      items.push({
        area: "tutorials",
        id: lesson.id,
        title: lesson.title,
        kind: "Lesson",
        status,
        bestScore: null,
        attempts: completedAt ? 1 : 0,
        lastAt: completedAt ?? openedAt,
        history: completedAt ? [{ at: completedAt, score: null, label: "Lesson completed" }] : [],
      });
      return status;
    });
    const attempts = quizzes.results.filter((row) => row.module_id === module.id && row.total > 0);
    const percents = attempts.map((row) => Math.round((100 * row.score) / row.total));
    const best = maxNumber(percents);
    const quiz = quizStatus(best);
    items.push({
      area: "tutorials",
      id: `${module.id}-quiz`,
      title: `${module.title} quiz`,
      kind: "Quiz",
      status: quiz,
      bestScore: best,
      attempts: attempts.length,
      lastAt: latest(attempts.map((row) => row.created_at)),
      history: attempts.map((row) => ({
        at: row.created_at,
        score: Math.round((100 * row.score) / row.total),
        label: `${row.score}/${row.total}`,
      })),
    });
    return {
      id: module.id,
      title: module.title,
      status: moduleStatus(lessonStatuses, quiz),
      lessonsDone: lessonStatuses.filter((status) => status === "completed").length,
      lessonCount: module.lessons.length,
      quizStatus: quiz,
      quizBest: best,
    };
  });

  for (const scenario of scenarios) {
    const rows = sims.results.filter((row) => row.scenario_id === scenario.id);
    const finished = rows.filter((row) => row.status === "completed");
    items.push({
      area: "calls",
      id: scenario.id,
      title: scenario.title,
      kind: "Call",
      status: itemStatus(finished.length > 0, rows.some((row) => row.status === "active")),
      bestScore: maxNumber(finished.flatMap((row) => (row.score_overall === null ? [] : [row.score_overall]))),
      attempts: rows.length,
      lastAt: latest(rows.map((row) => row.ended_at ?? row.started_at)),
      history: rows.map((row) => ({
        at: row.ended_at ?? row.started_at,
        score: row.score_overall,
        label: row.status === "completed" ? "Scored call" : "In progress",
      })),
    });
  }

  for (const mission of sandboxMissions) {
    const done = sandboxDone.results.filter((row) => row.mission_id === mission.id);
    const runs = sandboxRuns.results.filter((row) => row.mission_id === mission.id);
    items.push({
      area: "sandbox",
      id: mission.id,
      title: mission.title,
      kind: "Harbor Studio",
      status: itemStatus(done.length > 0, runs.some((row) => row.status === "started")),
      bestScore: maxNumber(done.map((row) => row.score)),
      attempts: done.length + runs.filter((row) => row.status === "started").length,
      lastAt: latest([...done.map((row) => row.completed_at), ...runs.map((row) => row.updated_at)]),
      history: done.map((row) => ({
        at: row.completed_at,
        score: row.score,
        label: `${row.hints} hints, ${row.mistakes} early checks, ${row.seconds}s`,
      })),
    });
  }

  for (const mission of liveMissions.filter((item) => canAccessLiveArea(trainee.role, item.area))) {
    const rows = liveRows.results.filter((row) => row.mission_id === mission.id);
    const passed = rows.filter((row) => row.status === "passed");
    items.push({
      area: "live",
      id: mission.id,
      title: mission.title,
      kind: mission.mode === "self" ? "Live GHL self-check" : "Live GHL",
      status: itemStatus(passed.length > 0, rows.length > 0),
      bestScore: maxNumber(passed.flatMap((row) => (row.score === null ? [] : [row.score]))),
      attempts: rows.length,
      lastAt: latest(rows.map((row) => row.completed_at ?? row.started_at)),
      history: rows.map((row) => ({
        at: row.completed_at ?? row.started_at,
        score: row.score,
        label: `${row.mode === "self" ? "Self-check" : "API check"} · ${row.status} · ${row.marker}`,
      })),
    });
  }

  const areaMeta = [
    { id: "tutorials", label: "Tutorials" },
    { id: "calls", label: "Call simulator" },
    { id: "sandbox", label: "Harbor Studio" },
    { id: "live", label: "Live GHL" },
  ] as const;
  const areas: AreaSummary[] = areaMeta.map((area) => {
    const summary = summarize(items.filter((item) => item.area === area.id).map((item) => item.status));
    return { id: area.id, label: area.label, done: summary.done, total: summary.total, percent: summary.percent };
  });

  return {
    trainee: { ...trainee, roleLabel: roleLabel(trainee.role) },
    definition: FINISHED_DEFINITION,
    overall: summarize(items.map((item) => item.status)),
    areas,
    modules: moduleRows,
    items,
  };
}

function csvFor(reports: Report[]): string {
  return toCsv([
    ["Name", "Role", "Last active", "Badge", "Overall percent", "Lessons and quizzes done", "Lessons and quizzes total", "Calls done", "Calls total", "Harbor Studio done", "Harbor Studio total", "Live GHL done", "Live GHL total"],
    ...reports.map((report) => {
      const area = (id: string) => report.areas.find((item) => item.id === id);
      return [
        report.trainee.name,
        report.trainee.roleLabel,
        report.trainee.lastSeenAt,
        report.overall.badge,
        report.overall.percent,
        area("tutorials")?.done ?? 0,
        area("tutorials")?.total ?? 0,
        area("calls")?.done ?? 0,
        area("calls")?.total ?? 0,
        area("sandbox")?.done ?? 0,
        area("sandbox")?.total ?? 0,
        area("live")?.done ?? 0,
        area("live")?.total ?? 0,
      ];
    }),
  ]);
}

async function requireManager(c: Context<AppEnv>): Promise<Response | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return c.json({ error: "Manager sign-in required." }, 403);
  const row = await c.env.DB.prepare("SELECT expires_at FROM manager_sessions WHERE id = ?")
    .bind(token)
    .first<{ expires_at: string }>();
  if (!row || row.expires_at < new Date().toISOString()) return c.json({ error: "Manager sign-in required." }, 403);
  return null;
}

export function registerProgress(app: Hono<AppEnv>) {
  app.get("/api/progress", async (c) => {
    try {
      const trainee = c.get("trainee");
      const row = await c.env.DB.prepare("SELECT last_seen_at, role FROM trainees WHERE id = ?")
        .bind(trainee.id)
        .first<{ last_seen_at: string; role: string }>();
      return c.json(
        await buildReport(c.env.DB, {
          id: trainee.id,
          name: trainee.name,
          lastSeenAt: row?.last_seen_at ?? "",
          role: parseRole(row?.role),
        }),
      );
    } catch (error) {
      dbFailure(error);
    }
  });

  app.get("/api/manager/status", (c) => {
    return c.json({ configured: Boolean(c.env.MANAGER_CODE?.trim()) });
  });

  app.post("/api/manager/unlock", async (c) => {
    try {
      const expected = c.env.MANAGER_CODE;
      if (!expected?.trim()) {
        throw new HttpError(503, "The manager view is locked until MANAGER_CODE is set on the Worker.");
      }
      const body = await readObject(c.req.raw);
      const ok = await managerCodeMatches(body.code, expected);
      if (!ok) throw new HttpError(403, "That manager code is not valid.");
      const id = crypto.randomUUID();
      const now = new Date();
      const expires = new Date(now.getTime() + SESSION_MS).toISOString();
      await c.env.DB.prepare("INSERT INTO manager_sessions (id, created_at, expires_at) VALUES (?, ?, ?)")
        .bind(id, now.toISOString(), expires)
        .run();
      setCookie(c, COOKIE, id, {
        httpOnly: true,
        sameSite: "Lax",
        secure: new URL(c.req.url).protocol === "https:",
        path: "/",
        maxAge: SESSION_MS / 1000,
      });
      return c.json({ ok: true });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/manager/lock", async (c) => {
    const token = getCookie(c, COOKIE);
    if (token) {
      try {
        await c.env.DB.prepare("DELETE FROM manager_sessions WHERE id = ?").bind(token).run();
      } catch (error) {
        dbFailure(error);
      }
    }
    deleteCookie(c, COOKIE, { path: "/" });
    return c.json({ ok: true });
  });

  app.get("/api/manager/overview", async (c) => {
    const denied = await requireManager(c);
    if (denied) return denied;
    try {
      const trainees = await c.env.DB.prepare("SELECT id, name, last_seen_at, role FROM trainees ORDER BY last_seen_at DESC").all<{
        id: string;
        name: string;
        last_seen_at: string;
        role: string;
      }>();
      const reports = await Promise.all(
        trainees.results.map((trainee) =>
          buildReport(c.env.DB, { id: trainee.id, name: trainee.name, lastSeenAt: trainee.last_seen_at, role: parseRole(trainee.role) }),
        ),
      );
      return c.json({
        definition: FINISHED_DEFINITION,
        trainees: reports.map((report) => ({
          id: report.trainee.id,
          name: report.trainee.name,
          role: report.trainee.role,
          roleLabel: report.trainee.roleLabel,
          lastSeenAt: report.trainee.lastSeenAt,
          overall: report.overall,
          areas: report.areas,
        })),
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.get("/api/manager/export.csv", async (c) => {
    const denied = await requireManager(c);
    if (denied) return denied;
    try {
      const trainees = await c.env.DB.prepare("SELECT id, name, last_seen_at, role FROM trainees ORDER BY name").all<{
        id: string;
        name: string;
        last_seen_at: string;
        role: string;
      }>();
      const reports = await Promise.all(
        trainees.results.map((trainee) =>
          buildReport(c.env.DB, { id: trainee.id, name: trainee.name, lastSeenAt: trainee.last_seen_at, role: parseRole(trainee.role) }),
        ),
      );
      return new Response(csvFor(reports), {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": "attachment; filename=\"trainee-progress.csv\"",
          "cache-control": "no-store",
        },
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.get("/api/manager/trainees/:id", async (c) => {
    const denied = await requireManager(c);
    if (denied) return denied;
    try {
      const trainee = await c.env.DB.prepare("SELECT id, name, last_seen_at, role FROM trainees WHERE id = ?")
        .bind(c.req.param("id"))
        .first<{ id: string; name: string; last_seen_at: string; role: string }>();
      if (!trainee) throw new HttpError(404, "That trainee is not on the floor.");
      const report = await buildReport(c.env.DB, {
        id: trainee.id,
        name: trainee.name,
        lastSeenAt: trainee.last_seen_at,
        role: parseRole(trainee.role),
      });
      const [messages, live] = await Promise.all([
        c.env.DB.prepare(
          `SELECT s.id AS simulation_id, s.scenario_id, s.status, s.score_overall, s.started_at, m.role, m.content, m.created_at
           FROM simulations s
           LEFT JOIN simulation_messages m ON m.simulation_id = s.id
           WHERE s.trainee_id = ?
           ORDER BY s.started_at, m.seq`,
        )
          .bind(trainee.id)
          .all<{
            simulation_id: string;
            scenario_id: string;
            status: string;
            score_overall: number | null;
            started_at: string;
            role: string | null;
            content: string | null;
            created_at: string | null;
          }>(),
        c.env.DB.prepare(
          "SELECT id, mission_id, marker, mode, status, score, detail, checks_json, started_at, completed_at FROM live_mission_attempts WHERE trainee_id = ? ORDER BY started_at DESC",
        )
          .bind(trainee.id)
          .all<{
            id: string;
            mission_id: string;
            marker: string;
            mode: string;
            status: string;
            score: number | null;
            detail: string | null;
            checks_json: string | null;
            started_at: string;
            completed_at: string | null;
          }>(),
      ]);
      const calls = new Map<string, { id: string; title: string; status: string; score: number | null; startedAt: string; transcript: { role: string; content: string; at: string }[] }>();
      for (const row of messages.results) {
        const call = calls.get(row.simulation_id) ?? {
          id: row.simulation_id,
          title: scenarios.find((scenario) => scenario.id === row.scenario_id)?.title ?? row.scenario_id,
          status: row.status,
          score: row.score_overall,
          startedAt: row.started_at,
          transcript: [],
        };
        if (row.content && row.role && row.created_at) {
          call.transcript.push({ role: row.role, content: row.content, at: row.created_at });
        }
        calls.set(row.simulation_id, call);
      }
      return c.json({
        ...report,
        calls: [...calls.values()],
        liveChecks: live.results.map((row) => ({
          id: row.id,
          title: liveMissions.find((mission) => mission.id === row.mission_id)?.title ?? row.mission_id,
          marker: row.marker,
          mode: row.mode,
          status: row.status,
          score: row.score,
          detail: row.detail,
          checks: parseChecks(row.checks_json),
          startedAt: row.started_at,
          completedAt: row.completed_at,
        })),
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/manager/trainees/:id/role", async (c) => {
    const denied = await requireManager(c);
    if (denied) return denied;
    try {
      const body = await readObject(c.req.raw);
      const role = body.role === "admin" || body.role === "sales_agent" ? body.role : "";
      if (!role) throw new HttpError(400, "Choose Sales Agent or Admin.");
      const existing = await c.env.DB.prepare("SELECT id FROM trainees WHERE id = ?").bind(c.req.param("id")).first<{ id: string }>();
      if (!existing) throw new HttpError(404, "That trainee is not on the floor.");
      await c.env.DB.prepare("UPDATE trainees SET role = ? WHERE id = ?").bind(role, existing.id).run();
      return c.json({ role, roleLabel: roleLabel(role) });
    } catch (error) {
      dbFailure(error);
    }
  });
}

function parseChecks(raw: string | null): { id: string; label: string; pass: boolean; detail: string }[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as { id?: unknown; label?: unknown; pass?: unknown; detail?: unknown };
      if (typeof row.label !== "string") return [];
      return [{ id: typeof row.id === "string" ? row.id : row.label, label: row.label, pass: row.pass === true, detail: typeof row.detail === "string" ? row.detail : "" }];
    });
  } catch {
    return [];
  }
}
