import type { Hono } from "hono";
import { isMarker, makeMarker } from "../shared/live/marker.ts";
import { guideImages } from "../shared/live/guideImages.ts";
import { getLiveMission, liveMissions } from "../shared/live/missions.ts";
import type { LiveMission } from "../shared/live/types.ts";
import { allPassed, liveScore, verifyLiveMission } from "../shared/live/verify.ts";
import { decodeAudio } from "../shared/audio.ts";
import { decideMissionAudio, missionAudioCacheKey } from "../shared/live/speech.ts";
import { canAccessLiveArea, roleLabel, type TraineeRole } from "../shared/roles.ts";
import { openProspectVoice, PROSPECT_VOICE_MODEL, PROSPECT_VOICE_SPEAKER } from "./ai.ts";
import { HttpError, dbFailure, readObject } from "./http.ts";
import { GhlError, liveConfigured, loadPracticeWorld, locationId, type GhlConfig } from "./ghl.ts";

function ghlConfig(env: Env): GhlConfig {
  return { token: env.GHL_PIT, locationId: env.GHL_LOCATION_ID };
}

type AppEnv = {
  Bindings: Env;
  Variables: { trainee: { id: string; name: string; sessionId: string; role: TraineeRole } };
};

function assertLiveAccess(role: TraineeRole, mission: LiveMission): void {
  if (!canAccessLiveArea(role, mission.area)) throw new HttpError(403, "Admin only.");
}

function publicMission(mission: (typeof liveMissions)[number], location: string) {
  const base = location ? `https://app.gohighlevel.com/v2/location/${location}/${mission.ghlPath}` : "https://app.gohighlevel.com";
  return {
    id: mission.id,
    area: mission.area,
    title: mission.title,
    summary: mission.summary,
    mode: mission.mode,
    steps: mission.steps,
    warning: mission.warning,
    checklist: mission.checklist,
    images: guideImages[mission.id] ?? [],
    url: base,
  };
}

export function registerLive(app: Hono<AppEnv>) {
  app.get("/api/live/status", (c) => {
    const location = locationId(ghlConfig(c.env));
    return c.json({
      enabled: liveConfigured(ghlConfig(c.env)),
      locationId: location || null,
      accountName: "LP7 Demo",
    });
  });

  app.get("/api/live/missions", (c) => {
    const location = locationId(ghlConfig(c.env));
    const role = c.get("trainee").role;
    return c.json({
      enabled: liveConfigured(ghlConfig(c.env)),
      role,
      roleLabel: roleLabel(role),
      missions: liveMissions
        .filter((mission) => canAccessLiveArea(role, mission.area))
        .map((mission) => publicMission(mission, location)),
    });
  });

  app.post("/api/live/missions/:id/audio", async (c) => {
    try {
      const decision = decideMissionAudio(c.get("trainee").role, c.req.param("id"), c.req.query("step") ?? "0");
      if (decision.status !== 200) throw new HttpError(decision.status, decision.error);
      if (!c.env.AI) throw new HttpError(503, "Voice instructions are off in this environment.");
      const spoken = decision.text.trim().slice(0, 900);
      const cacheUrl = await missionAudioCacheKey(c.req.url, spoken, `${PROSPECT_VOICE_MODEL}:${PROSPECT_VOICE_SPEAKER}`);
      const cacheKey = new Request(cacheUrl, { method: "GET" });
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

  app.get("/api/live/missions/:id", (c) => {
    const mission = getLiveMission(c.req.param("id"));
    if (!mission) throw new HttpError(404, "That live mission is not on the floor.");
    assertLiveAccess(c.get("trainee").role, mission);
    return c.json({
      enabled: liveConfigured(ghlConfig(c.env)),
      mission: publicMission(mission, locationId(ghlConfig(c.env))),
    });
  });

  app.post("/api/live/attempts", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const mission = getLiveMission(typeof body.missionId === "string" ? body.missionId : "");
      if (!mission) throw new HttpError(404, "That live mission is not on the floor.");
      const trainee = c.get("trainee");
      assertLiveAccess(trainee.role, mission);
      const marker = makeMarker(trainee.id);
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      await c.env.DB.prepare(
        `INSERT INTO live_mission_attempts (id, trainee_id, mission_id, marker, mode, status, score, detail, started_at)
         VALUES (?, ?, ?, ?, ?, 'started', NULL, NULL, ?)`,
      )
        .bind(id, trainee.id, mission.id, marker, mission.mode, now)
        .run();
      return c.json({
        attemptId: id,
        marker,
        mission: publicMission(mission, locationId(ghlConfig(c.env))),
      });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/live/attempts/:id/check", async (c) => {
    try {
      const trainee = c.get("trainee");
      const attempt = await c.env.DB.prepare(
        "SELECT id, trainee_id, mission_id, marker, mode, status FROM live_mission_attempts WHERE id = ?",
      )
        .bind(c.req.param("id"))
        .first<{ id: string; trainee_id: string; mission_id: string; marker: string; mode: string; status: string }>();
      if (!attempt || attempt.trainee_id !== trainee.id) throw new HttpError(404, "That attempt is not yours.");
      const mission = getLiveMission(attempt.mission_id);
      if (!mission || !isMarker(attempt.marker)) throw new HttpError(404, "That live mission is not on the floor.");
      assertLiveAccess(trainee.role, mission);
      if (mission.mode === "self") throw new HttpError(400, "This mission is a self-check. Confirm the checklist instead.");
      const config = ghlConfig(c.env);
      if (!liveConfigured(config)) {
        throw new HttpError(503, "Live checks are off until the private integration token is set.");
      }
      let checks;
      try {
        const world = await loadPracticeWorld(config.token ?? "", locationId(config), attempt.marker);
        checks = verifyLiveMission(mission.id, attempt.marker, world);
      } catch (error) {
        if (error instanceof GhlError) throw new HttpError(error.status === 0 ? 503 : error.status, error.message);
        throw error;
      }
      if (checks.length === 0) throw new HttpError(400, "This mission is not checked against HighLevel.");
      const score = liveScore(checks);
      const passed = allPassed(checks);
      const now = new Date().toISOString();
      const detail = checks.map((check) => `${check.pass ? "pass" : "miss"}: ${check.label}`).join("; ");
      await c.env.DB.prepare(
        "UPDATE live_mission_attempts SET status = ?, score = ?, detail = ?, checks_json = ?, completed_at = ? WHERE id = ?",
      )
        .bind(passed ? "passed" : "failed", score, detail, JSON.stringify(checks), now, attempt.id)
        .run();
      return c.json({ status: passed ? "passed" : "failed", score, mode: "api", checks });
    } catch (error) {
      dbFailure(error);
    }
  });

  app.post("/api/live/attempts/:id/self-check", async (c) => {
    try {
      const body = await readObject(c.req.raw);
      const trainee = c.get("trainee");
      const attempt = await c.env.DB.prepare(
        "SELECT id, trainee_id, mission_id, mode FROM live_mission_attempts WHERE id = ?",
      )
        .bind(c.req.param("id"))
        .first<{ id: string; trainee_id: string; mission_id: string; mode: string }>();
      if (!attempt || attempt.trainee_id !== trainee.id) throw new HttpError(404, "That attempt is not yours.");
      const mission = getLiveMission(attempt.mission_id);
      if (!mission || mission.mode !== "self") throw new HttpError(400, "This mission is checked against HighLevel, not a checklist.");
      assertLiveAccess(trainee.role, mission);
      const answers = body.answers;
      if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
        throw new HttpError(400, "Confirm each item on the checklist.");
      }
      const record = answers as Record<string, unknown>;
      const missing = mission.checklist.filter((item) => record[item.id] !== true);
      if (missing.length > 0) {
        throw new HttpError(400, "Confirm every item. This does not check HighLevel.");
      }
      const now = new Date().toISOString();
      const checks = mission.checklist.map((item) => ({
        id: item.id,
        label: item.label,
        pass: true,
        detail: "Confirmed by the trainee. Not read from HighLevel.",
      }));
      await c.env.DB.prepare(
        "UPDATE live_mission_attempts SET status = 'passed', score = 100, detail = ?, checks_json = ?, completed_at = ? WHERE id = ?",
      )
        .bind("Confirmed by the trainee. Not read from HighLevel.", JSON.stringify(checks), now, attempt.id)
        .run();
      return c.json({ status: "passed", score: 100, mode: "self", checks });
    } catch (error) {
      dbFailure(error);
    }
  });
}

export function liveMissionTitle(id: string): string {
  return getLiveMission(id)?.title ?? id;
}
