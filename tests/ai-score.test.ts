import assert from "node:assert/strict";
import { test } from "node:test";
import { describeAiResult, extractAiText, scorecardFromModel } from "../shared/ai-text.ts";
import { micErrorMessage } from "../src/mic-errors.ts";

const card = {
  rapport: 82,
  discovery: 74,
  objections: 69,
  value: 77,
  closing: 71,
  summary: "She asked a real question and stayed with the price.",
  strengths: ["Named the missed calls"],
  improvements: ["Offer one time"],
  betterLines: [{ moment: "price", line: "The missed calls are the cost." }],
};

test("a parsed llama response still becomes an ai scorecard", () => {
  const raw = { response: card, usage: { total_tokens: 40 } };
  assert.equal(describeAiResult(raw), "response:object");
  const text = extractAiText(raw);
  assert.equal(text.startsWith("{"), true);
  const parsed = scorecardFromModel(text, []);
  assert.equal(parsed?.source, "ai");
  assert.equal(parsed?.rapport, 82);
  assert.equal(parsed?.overall, 75);
  assert.equal(parsed?.betterLines[0]?.line, "The missed calls are the cost.");
});

test("a string response and a broken scorecard stay honest", () => {
  assert.equal(extractAiText({ response: "Thursday is tight." }), "Thursday is tight.");
  assert.equal(extractAiText("plain"), "plain");
  assert.equal(scorecardFromModel("not json", []), null);
  assert.equal(scorecardFromModel(JSON.stringify({ rapport: 10 }), []), null);
});

test("microphone errors tell the rep what to do", () => {
  assert.match(micErrorMessage("not-allowed"), /Microphone to Allow/);
  assert.match(micErrorMessage("network"), /network/);
  assert.match(micErrorMessage("no-speech"), /No speech/);
  assert.match(micErrorMessage("unsupported"), /Chrome or Edge/);
  assert.match(micErrorMessage("audio-capture"), /microphone/i);
});
