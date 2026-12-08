import assert from "node:assert/strict";
import { test } from "node:test";
import { managerCodeMatches } from "../shared/access.ts";
import {
  itemStatus,
  moduleStatus,
  quizStatus,
  summarize,
  toCsv,
} from "../shared/progress/rules.ts";

test("quiz, lesson, and module status follow the finish rule", () => {
  assert.equal(quizStatus(null), "not_started");
  assert.equal(quizStatus(69), "in_progress");
  assert.equal(quizStatus(70), "completed");
  assert.equal(itemStatus(false, false), "not_started");
  assert.equal(itemStatus(false, true), "in_progress");
  assert.equal(itemStatus(true, false), "completed");
  assert.equal(moduleStatus(["completed", "completed"], "completed"), "completed");
  assert.equal(moduleStatus(["completed", "not_started"], "completed"), "in_progress");
  assert.equal(moduleStatus(["not_started"], "not_started"), "not_started");
});

test("the floor is finished only when every required item is complete", () => {
  const open = summarize(["completed", "in_progress", "not_started"]);
  assert.equal(open.badge, "In progress");
  assert.equal(open.percent, 33);
  const done = summarize(["completed", "completed"]);
  assert.equal(done.badge, "Finished");
  assert.equal(done.percent, 100);
  assert.equal(summarize(["not_started"]).badge, "Not started");
});

test("manager code stays locked when unset and csv escapes commas", async () => {
  assert.equal(await managerCodeMatches("anything", ""), false);
  assert.equal(await managerCodeMatches("anything", undefined), false);
  assert.equal(await managerCodeMatches("", "secret-code"), false);
  assert.equal(await managerCodeMatches("secret-code", "secret-code"), true);
  assert.equal(await managerCodeMatches("nope", "secret-code"), false);
  assert.equal(toCsv([["Ada, Chen", 'She said "hi"']]), '"Ada, Chen","She said ""hi"""');
});
