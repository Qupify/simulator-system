import assert from "node:assert/strict";
import { test } from "node:test";
import { getLiveMission } from "../shared/live/missions.ts";
import {
  decideMissionAudio,
  DEFAULT_SPEECH_RATE,
  missionAudioCacheKey,
  missionSpeechParts,
  parseSpeechRate,
  shouldRetryMissionAudio,
  speechRateLabel,
  speechText,
} from "../shared/live/speech.ts";

test("speech text drops arrows and markdown", () => {
  assert.equal(
    speechText("Settings → Phone System > Phone Numbers"),
    "Settings, then Phone System, then Phone Numbers",
  );
  assert.equal(speechText("Click **Contacts** then `+ Add`"), "Click Contacts then + Add");
  assert.equal(speechText("Open [LP7](https://example.com) now"), "Open https://example.com now");
});

test("a mission is spoken as title, summary, steps, then the warning", () => {
  const mission = getLiveMission("live-contact-book");
  assert.ok(mission);
  const parts = missionSpeechParts(mission);
  assert.equal(parts[0]?.step, "0");
  assert.equal(parts[0]?.text, "Book from the contact record.");
  assert.equal(parts[1]?.step, "summary");
  assert.match(parts[1]?.text ?? "", /practice contact/);
  assert.doesNotMatch(parts[0]?.text ?? "", /practice contact/);
  assert.match(parts[2]?.text ?? "", /^Step 1\./);
  assert.equal(parts.length, 2 + mission.steps.length + 1);
  assert.equal(parts.at(-1)?.step, "warning");
  assert.match(parts.at(-1)?.text ?? "", /Never book a real customer/);
});

test("speaking speed defaults to a slightly faster rate and only known rates stick", () => {
  assert.equal(parseSpeechRate(null), DEFAULT_SPEECH_RATE);
  assert.equal(parseSpeechRate("1.15"), 1.15);
  assert.equal(parseSpeechRate("1"), 1);
  assert.equal(parseSpeechRate("1.25"), 1.25);
  assert.equal(parseSpeechRate("1.5"), 1.5);
  assert.equal(parseSpeechRate("2"), DEFAULT_SPEECH_RATE);
  assert.equal(speechRateLabel(1.15), "Normal+");
  assert.equal(speechRateLabel(1), "1x");
  assert.equal(speechRateLabel(1.25), "1.25x");
});

test("the mission audio cache key follows the spoken text and ignores the old url", async () => {
  const page = "https://sales.example/api/live/missions/live-contact-book/audio?step=0";
  const voice = "@cf/deepgram/aura-2-en:asteria";
  const title = "Book from the contact record.";
  const first = await missionAudioCacheKey(page, title, voice);
  const again = await missionAudioCacheKey(page, title, voice);
  assert.equal(first, again);
  assert.match(first, /[?&]v=2-[0-9a-f]{12}$/);
  assert.notEqual(first, page);

  const intro = await missionAudioCacheKey(page, `${title} Open your practice contact.`, voice);
  assert.notEqual(first, intro);

  const otherVoice = await missionAudioCacheKey(page, title, "@cf/deepgram/aura-2-en:luna");
  assert.notEqual(first, otherVoice);

  const clientVersion = await missionAudioCacheKey(`${page}&v=1-aaaaaaaaaaaa`, title, voice);
  assert.equal(clientVersion, first);
});

test("a failed mission clip is retried once when the status is a cache miss", () => {
  assert.equal(shouldRetryMissionAudio(404), true);
  assert.equal(shouldRetryMissionAudio(503), true);
  assert.equal(shouldRetryMissionAudio(500), true);
  assert.equal(shouldRetryMissionAudio(401), false);
  assert.equal(shouldRetryMissionAudio(403), false);
  assert.equal(shouldRetryMissionAudio(200), false);
});

test("mission audio is refused for the wrong role and the wrong step", () => {
  const allowed = decideMissionAudio("sales_agent", "live-contact-book", "1");
  assert.equal(allowed.status, 200);
  if (allowed.status === 200) assert.match(allowed.text, /^Step 1\./);

  const title = decideMissionAudio("sales_agent", "live-contact-book", "0");
  assert.equal(title.status, 200);
  if (title.status === 200) assert.equal(title.text, "Book from the contact record.");

  const summary = decideMissionAudio("sales_agent", "live-contact-book", "summary");
  assert.equal(summary.status, 200);
  if (summary.status === 200) {
    assert.match(summary.text, /practice contact/);
    assert.doesNotMatch(summary.text, /Book from the contact record/);
  }

  const adminOnly = decideMissionAudio("sales_agent", "live-dashboard", "0");
  assert.equal(adminOnly.status, 403);

  const adminOk = decideMissionAudio("admin", "live-dashboard", "0");
  assert.equal(adminOk.status, 200);

  const missing = decideMissionAudio("admin", "live-dashboard", "9");
  assert.equal(missing.status, 404);

  const unknown = decideMissionAudio("admin", "not-a-mission", "0");
  assert.equal(unknown.status, 404);
});
