import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { guideImages } from "../shared/live/guideImages.ts";
import { getLiveMission, liveMissions } from "../shared/live/missions.ts";

test("every live mission has where-to-click images on disk", () => {
  assert.equal(Object.keys(guideImages).length, liveMissions.length);
  for (const mission of liveMissions) {
    const images = guideImages[mission.id];
    assert.ok(images && images.length > 0, mission.id);
    for (const image of images) {
      assert.equal(image.steps[0] >= 1 && image.steps[0] <= mission.steps.length, true, `${mission.id} ${image.url}`);
      assert.equal(existsSync(`public${image.url}`), true, image.url);
      assert.equal(image.url.startsWith("/guide/live/"), true);
      assert.equal(image.url.includes("workers.dev"), false);
    }
  }
  assert.match(getLiveMission("live-call-placed")?.warning ?? "", /Never buy a number/);
  assert.match(getLiveMission("live-call-placed")?.steps.join(" ") ?? "", /Connect a phone number/);
});
