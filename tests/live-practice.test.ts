import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { guideImages } from "../shared/live/guideImages.ts";
import { liveMissions } from "../shared/live/missions.ts";
import {
  applyCopy,
  applyHotspotHit,
  applyHotspotMiss,
  applyMicro,
  applyReadiness,
  emptyPracticeProgress,
  fillPracticeValue,
  getMissionPractice,
  hitHotspot,
  hotspotKey,
  missionHotspotKeys,
  missionPractice,
  missNudge,
  pointInHotspot,
  practiceAccuracy,
  practicePercent,
  type ShotPractice,
} from "../shared/live/practice.ts";
import {
  LIVE_AUTO_CHECK_MS,
  allRadarVerified,
  nextLiveMissionId,
  radarItemsForMission,
  radarLabel,
  radarStatusForItem,
} from "../shared/live/radar.ts";
import { verifyLiveMission } from "../shared/live/verify.ts";
import type { LiveWorld } from "../shared/live/types.ts";

const emptyWorld: LiveWorld = {
  contacts: [],
  notesByContact: {},
  callsByContact: {},
  tasksByContact: {},
  appointmentsByContact: {},
  opportunities: [],
  products: [],
  workflows: [],
};

test("every live mission has practice shots, hotspots, and a readiness check", () => {
  assert.equal(Object.keys(missionPractice).length, liveMissions.length);
  for (const mission of liveMissions) {
    const practice = getMissionPractice(mission.id);
    assert.ok(practice, mission.id);
    const images = guideImages[mission.id] ?? [];
    assert.equal(practice.shots.length, images.length, mission.id);
    for (const image of images) {
      const found: ShotPractice | undefined = practice.shots.find((item) => item.url === image.url);
      assert.ok(found, image.url);
      assert.ok(found.hotspots.length > 0, image.url);
      for (const hotspot of found.hotspots) {
        assert.equal(hotspot.x >= 0 && hotspot.y >= 0, true, hotspot.id);
        assert.equal(hotspot.x + hotspot.width <= 100.5, true, hotspot.id);
        assert.equal(hotspot.y + hotspot.height <= 100.5, true, hotspot.id);
        assert.equal(hotspot.width > 1 && hotspot.height > 1, true, hotspot.id);
      }
    }
    assert.ok(practice.readiness.choices.length >= 2, mission.id);
    assert.equal(practice.readiness.answer >= 0 && practice.readiness.answer < practice.readiness.choices.length, true, mission.id);
    if (practice.micro) {
      assert.equal(practice.micro.answer >= 0 && practice.micro.answer < practice.micro.choices.length, true, mission.id);
    }
  }
});

test("hotspot hit testing, nudges, and practice scoring stay consistent", () => {
  const practice = getMissionPractice("live-contact-create");
  assert.ok(practice);
  const shot = practice.shots[0]!;
  const contacts = shot.hotspots[0]!;
  assert.equal(pointInHotspot(contacts.x + 1, contacts.y + 1, contacts), true);
  assert.equal(hitHotspot(2, 37, shot.hotspots)?.id, "contacts-nav");
  assert.equal(hitHotspot(50, 50, shot.hotspots), null);
  assert.match(missNudge({ x: 4, y: 80 }, contacts), /left sidebar/i);
  assert.equal(fillPracticeValue("{marker}@practice.example", "trn-ab12-k7qx"), "trn-ab12-k7qx@practice.example");
  let progress = emptyPracticeProgress(1);
  const key = hotspotKey(shot.url, contacts);
  progress = applyHotspotHit(progress, key);
  progress = applyHotspotHit(progress, key);
  assert.equal(progress.hits, 1);
  assert.equal(progress.xp, 10);
  progress = applyHotspotMiss(progress);
  assert.equal(progress.streak, 0);
  assert.equal(practiceAccuracy(3, 1), 75);
  progress = applyCopy(progress, "tag");
  progress = applyMicro(progress, true);
  progress = applyReadiness(progress, practice.readiness.answer, true);
  assert.equal(progress.microPassed, true);
  assert.ok(practicePercent(practice, progress) > 0);
  assert.equal(missionHotspotKeys(practice).includes(key), true);
});

test("live radar items match API checks and map status pills", () => {
  assert.equal(LIVE_AUTO_CHECK_MS >= 8000 && LIVE_AUTO_CHECK_MS <= 10000, true);
  for (const mission of liveMissions.filter((item) => item.mode === "api")) {
    const items = radarItemsForMission(mission);
    const checks = verifyLiveMission(mission.id, "trn-ab12-k7qx", emptyWorld);
    assert.deepEqual(
      items.map((item) => item.id),
      checks.map((check) => check.id),
      mission.id,
    );
    assert.equal(items.every((item) => item.hint.length > 20), true, mission.id);
  }
  assert.equal(radarStatusForItem({ checking: true, check: undefined, started: true }), "checking");
  assert.equal(radarStatusForItem({ checking: false, check: undefined, started: false }), "waiting");
  assert.equal(radarStatusForItem({ checking: false, check: { id: "tag", label: "Tag", pass: true, detail: "" }, started: true }), "verified");
  assert.equal(radarStatusForItem({ checking: false, check: { id: "tag", label: "Tag", pass: false, detail: "" }, started: true }), "attention");
  assert.equal(radarLabel("attention"), "Needs Attention");
  assert.equal(allRadarVerified([{ id: "tag", label: "Tag", hint: "x" }], [{ id: "tag", label: "Tag", pass: true, detail: "" }]), true);
  assert.equal(nextLiveMissionId("live-contact-create", ["live-contact-create", "live-contact-task"]), "live-contact-task");
});

test("interactive live components expose practice, radar, HUD, and audio controls", () => {
  const files = {
    stage: readFileSync("src/live/HotspotStage.tsx", "utf8"),
    radar: readFileSync("src/live/LiveRadar.tsx", "utf8"),
    hud: readFileSync("src/live/MissionHud.tsx", "utf8"),
    chips: readFileSync("src/live/CopyChips.tsx", "utf8"),
    ready: readFileSync("src/live/ReadinessCheck.tsx", "utf8"),
    page: readFileSync("src/pages/LivePage.tsx", "utf8"),
    narration: readFileSync("src/live/narration.tsx", "utf8"),
  };
  assert.match(files.stage, /data-testid="practice-stage"/);
  assert.match(files.stage, /Show hint|hintOn/);
  assert.match(files.stage, /hotspot-box/);
  assert.match(files.radar, /data-testid="live-radar"/);
  assert.match(files.radar, /Live Auto-Check/);
  assert.match(files.radar, /Check Now/);
  assert.match(files.radar, /Needs Attention|radarLabel/);
  assert.match(files.hud, /Open LP7 Demo/);
  assert.match(files.hud, /data-testid="mission-hud"/);
  assert.match(files.chips, /data-testid="copy-chips"/);
  assert.match(files.ready, /data-testid="readiness-check"/);
  assert.match(files.page, /Try it here/);
  assert.match(files.page, /Reference view/);
  assert.match(files.page, /data-testid="start-live"/);
  assert.match(files.page, /data-testid="live-marker"/);
  assert.match(files.page, /Next mission/);
  assert.match(files.narration, /data-testid="listen-instructions"/);
  assert.match(files.narration, /\/api\/live\/missions\/\$\{missionId\}\/audio\?step=/);
  assert.match(files.narration, /method: "POST"/);
});

test("the HighLevel worker client still has no write verbs", () => {
  const source = readFileSync("worker/ghl.ts", "utf8");
  assert.equal(source.includes('method: "GET"'), true);
  assert.equal(/\b(POST|PUT|PATCH|DELETE)\b/.test(source), false);
  assert.equal(source.includes("ghlGet"), true);
});
