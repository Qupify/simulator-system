import assert from "node:assert/strict";
import { test } from "node:test";
import { BARGE_RMS, SILENCE_MS, takeSentences, vadStep } from "../shared/voice.ts";

test("a pause after speech ends the turn", () => {
  const started = vadStep({ speaking: false, quietSince: 0 }, 0.08, 1000);
  assert.equal(started.event, "start");
  const still = vadStep(started.state, 0.02, 1200);
  assert.equal(still.event, null);
  assert.equal(still.state.speaking, true);
  const ended = vadStep(still.state, 0.01, 1200 + SILENCE_MS);
  assert.equal(ended.event, "end");
  assert.equal(ended.state.speaking, false);
});

test("speaker bleed under the barge threshold does not count as an interruption", () => {
  const quiet = vadStep({ speaking: false, quietSince: 0 }, BARGE_RMS - 0.02, 500, BARGE_RMS);
  assert.equal(quiet.event, null);
  const loud = vadStep({ speaking: false, quietSince: 0 }, BARGE_RMS, 500, BARGE_RMS);
  assert.equal(loud.event, "start");
});

test("streaming text yields a sentence before the reply is finished", () => {
  const first = takeSentences("Thursday is tight. ");
  assert.deepEqual(first.ready, ["Thursday is tight."]);
  assert.equal(first.rest, "");
  const partial = takeSentences("Thursday is tight");
  assert.deepEqual(partial.ready, []);
  assert.equal(partial.rest, "Thursday is tight");
});
