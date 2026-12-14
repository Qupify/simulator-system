import assert from "node:assert/strict";
import { test } from "node:test";
import { getLiveMission } from "../shared/live/missions.ts";
import { decideMissionAudio, missionSpeechParts, speechText } from "../shared/live/speech.ts";

test("speech text drops arrows and markdown", () => {
  assert.equal(
    speechText("Settings → Phone System > Phone Numbers"),
    "Settings, then Phone System, then Phone Numbers",
  );
  assert.equal(speechText("Click **Contacts** then `+ Add`"), "Click Contacts then + Add");
  assert.equal(speechText("Open [LP7](https://example.com) now"), "Open https://example.com now");
});

test("a mission is spoken as title, steps, then the warning", () => {
  const mission = getLiveMission("live-contact-book");
  assert.ok(mission);
  const parts = missionSpeechParts(mission);
  assert.equal(parts[0]?.step, "0");
  assert.match(parts[0]?.text ?? "", /Book from the contact record/);
  assert.match(parts[1]?.text ?? "", /^Step 1\./);
  assert.equal(parts.length, 1 + mission.steps.length + 1);
  assert.equal(parts.at(-1)?.step, "warning");
  assert.match(parts.at(-1)?.text ?? "", /Never book a real customer/);
});

test("mission audio is refused for the wrong role and the wrong step", () => {
  const allowed = decideMissionAudio("sales_agent", "live-contact-book", "1");
  assert.equal(allowed.status, 200);
  if (allowed.status === 200) assert.match(allowed.text, /^Step 1\./);

  const adminOnly = decideMissionAudio("sales_agent", "live-dashboard", "0");
  assert.equal(adminOnly.status, 403);

  const adminOk = decideMissionAudio("admin", "live-dashboard", "0");
  assert.equal(adminOk.status, 200);

  const missing = decideMissionAudio("admin", "live-dashboard", "9");
  assert.equal(missing.status, 404);

  const unknown = decideMissionAudio("admin", "not-a-mission", "0");
  assert.equal(unknown.status, 404);
});
