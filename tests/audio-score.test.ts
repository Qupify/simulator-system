import assert from "node:assert/strict";
import { test } from "node:test";
import { audioBase64, decodeAudio } from "../shared/audio.ts";
import { takeSentences } from "../shared/voice.ts";
import { applyScoreCap, practiceCap } from "../shared/score-cap.ts";
import type { Scorecard } from "../shared/types.ts";

test("decodeAudio reads a stream of string and byte chunks", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue("Hi");
      controller.enqueue(new Uint8Array([33]));
      controller.close();
    },
  });
  const bytes = await decodeAudio(stream);
  assert.deepEqual([...bytes!], [...new TextEncoder().encode("Hi!")]);
});

test("decodeAudio awaits a nested audio stream", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue("OK");
      controller.close();
    },
  });
  const bytes = await decodeAudio({ audio: stream });
  assert.equal(new TextDecoder().decode(bytes!), "OK");
});

test("audio base64 round-trips a chunk larger than one block", () => {
  const bytes = new Uint8Array(0x8001);
  bytes[0] = 65;
  bytes[0x8000] = 66;
  const encoded = audioBase64(bytes);
  const binary = atob(encoded);
  assert.equal(binary.length, bytes.length);
  assert.equal(binary.charCodeAt(0), 65);
  assert.equal(binary.charCodeAt(0x8000), 66);
});

test("the sentence chunker releases the first sentence before the rest", () => {
  const split = takeSentences("Thursday is tight. Can we do Friday");
  assert.deepEqual(split.ready, ["Thursday is tight."]);
  assert.equal(split.rest, "Can we do Friday");
});

test("a short mediocre chat cannot score 90", () => {
  const card: Scorecard = {
    rapport: 92,
    discovery: 88,
    objections: 90,
    value: 91,
    closing: 89,
    overall: 90,
    summary: "Nice chat.",
    strengths: ["Friendly"],
    improvements: ["Ask more"],
    betterLines: [],
    source: "ai",
  };
  assert.equal(practiceCap(["Hi, how are you?"]), 60);
  const capped = applyScoreCap(card, ["Hi, how are you?"]);
  assert.equal(capped.overall, 60);
  assert.ok(capped.rapport <= 60);
  const full = [
    "What happens to new-patient calls after hours?",
    "How many of those go to voicemail?",
    "Who calls them back the next morning?",
    "When the desk is with a patient, where does the call land?",
    "Thursday at 7:30 works for a 15-minute look at the calendar.",
    "If that time works, shall we get started and send the agreement?",
  ];
  assert.equal(practiceCap(full), 100);
  assert.equal(applyScoreCap(card, full).overall, 90);
});
