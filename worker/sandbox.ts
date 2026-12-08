import type { Hono } from "hono";
import { isSandboxState } from "../shared/sandbox/engine.ts";
import { getMission, missionComplete, missionsForLesson, missionsForModule, publicMissions } from "../shared/sandbox/missions.ts";
import { missionScore } from "../shared/sandbox/score.ts";
import { normalizeSandbox, seedState } from "../shared/sandbox/seed.ts";
import type { TraineeRole } from "../shared/roles.ts";
import { HttpError, dbFailure, readObject } from "./http.ts";

type AppEnv = {
  Bindings: Env;
  Variables: { trainee: { id: string; name: string; sessionId: string; role: TraineeRole } };
};

export function registerSandbox(app: Hono<AppEnv>) {
  app.get("/api/sandbox", async (c) => {
    try {
      const trainee = c.get("trainee");
      const row = await c.env.DB.prepare("SELECT state_json FROM sandbox_states WHERE trainee_id = ?")
        .bind(trainee.id)
        .first<{ state_json: string }>();
      let state = seedState();
      if (row) {
        try {
          const parsed: unknown = JSON.parse(row.state_json);
          if (isSandboxState(parsed)) state = normalizeSandbox(parsed);
        } catch {
          state = seedState();
        }
      }
      const attempts = await c.env.DB.prepare(
        "SELECT mission_id, MAX(score) AS best, COUNT(*) AS tries FROM mission_attempts WHERE trainee_id = ? GROUP BY mission_id",
      )
        .bind(trainee.id)
        .all<{ mission_id: string; best: number; tries: number }>();
      return c.json({
        state,
        missions: publicMissions(),
        attempts: attempts.results.map((item) => ({
          missionId: item.mission_id,
          best: item.best,
          tries: item.tries,
        })),
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.put("/api/sandbox", async (c) => {
    try {
      const body = await readObject(c.req.raw, 200_000);
      if (!isSandboxState(body.state)) throw new HttpError(400, "That workspace could not be saved.");
      const trainee = c.get("trainee");
      const now = new Date().toISOString();
      await c.env.DB.prepare(
        `INSERT INTO sandbox_states (trainee_id, state_json, updated_at) VALUES (?, ?, ?)
         ON CONFLICT (trainee_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
      )
        .bind(trainee.id, JSON.stringify(body.state), now)
        .run();
      return c.json({ ok: true });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/sandbox/reset", async (c) => {
    try {
      const trainee = c.get("trainee");
      const state = seedState();
      const now = new Date().toISOString();
      await c.env.DB.prepare(
        `INSERT INTO sandbox_states (trainee_id, state_json, updated_at) VALUES (?, ?, ?)
         ON CONFLICT (trainee_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
      )
        .bind(trainee.id, JSON.stringify(state), now)
        .run();
      return c.json({ state });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/sandbox/runs", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const missionId = typeof body.missionId === "string" ? body.missionId : "";
      if (!getMission(missionId)) throw new HttpError(404, "That mission is not on the floor.");
      const trainee = c.get("trainee");
      const now = new Date().toISOString();
      const hints = numberish(body.hints);
      const mistakes = numberish(body.mistakes);
      const existing = await c.env.DB.prepare(
        "SELECT id FROM sandbox_runs WHERE trainee_id = ? AND mission_id = ? AND status = 'started'",
      )
        .bind(trainee.id, missionId)
        .first<{ id: string }>();
      if (existing) {
        await c.env.DB.prepare("UPDATE sandbox_runs SET hints = ?, mistakes = ?, updated_at = ? WHERE id = ?")
          .bind(clamp(hints), clamp(mistakes), now, existing.id)
          .run();
        return c.json({ runId: existing.id });
      }
      const id = crypto.randomUUID();
      await c.env.DB.prepare(
        `INSERT INTO sandbox_runs (id, trainee_id, mission_id, status, hints, mistakes, started_at, updated_at)
         VALUES (?, ?, ?, 'started', ?, ?, ?, ?)`,
      )
        .bind(id, trainee.id, missionId, clamp(hints), clamp(mistakes), now, now)
        .run();
      return c.json({ runId: id });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/sandbox/missions", async (c) => {
    try {
      const body = await readObject(c.req.raw, 200_000);
      const missionId = typeof body.missionId === "string" ? body.missionId : "";
      const mission = getMission(missionId);
      if (!mission) throw new HttpError(404, "That mission is not on the floor.");
      if (!isSandboxState(body.state) || !missionComplete(mission, body.state)) {
        throw new HttpError(400, "The workspace does not satisfy this mission yet.");
      }
      const seconds = numberish(body.seconds);
      const hints = numberish(body.hints);
      const mistakes = numberish(body.mistakes);
      const score = missionScore({ hints, mistakes, seconds, targetSeconds: mission.targetSeconds });
      const trainee = c.get("trainee");
      const now = new Date().toISOString();
      await c.env.DB.prepare(
        "INSERT INTO mission_attempts (id, trainee_id, mission_id, score, seconds, hints, mistakes, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
        .bind(crypto.randomUUID(), trainee.id, mission.id, score, Math.max(0, Math.round(seconds)), clamp(hints), clamp(mistakes), now)
        .run();
      await c.env.DB.prepare(
        `UPDATE sandbox_runs SET status = 'completed', hints = ?, mistakes = ?, updated_at = ?, completed_at = ?
         WHERE trainee_id = ? AND mission_id = ? AND status = 'started'`,
      )
        .bind(clamp(hints), clamp(mistakes), now, now, trainee.id, mission.id)
        .run();
      await c.env.DB.prepare(
        `INSERT INTO sandbox_states (trainee_id, state_json, updated_at) VALUES (?, ?, ?)
         ON CONFLICT (trainee_id) DO UPDATE SET state_json = excluded.state_json, updated_at = excluded.updated_at`,
      )
        .bind(trainee.id, JSON.stringify(body.state), now)
        .run();
      return c.json({
        missionId: mission.id,
        score,
        seconds: Math.max(0, Math.round(seconds)),
        hints: clamp(hints),
        mistakes: clamp(mistakes),
      });
    } catch (error) {
      dbFailure(error);
    }
  });
}

export function lessonPractice(lessonId: string) {
  return missionsForLesson(lessonId).map((mission) => ({
    id: mission.id,
    title: mission.title,
    area: mission.area,
    areaLabel: mission.areaLabel,
  }));
}

export function modulePractice(lessonIds: string[]) {
  return missionsForModule(lessonIds).map((mission) => ({
    id: mission.id,
    title: mission.title,
    area: mission.area,
    areaLabel: mission.areaLabel,
    summary: mission.summary,
  }));
}

function numberish(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(20, Math.round(value)));
}
