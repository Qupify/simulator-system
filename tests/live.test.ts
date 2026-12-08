import assert from "node:assert/strict";
import { test } from "node:test";
import { isMarker, makeMarker } from "../shared/live/marker.ts";
import { getLiveMission, liveMissions } from "../shared/live/missions.ts";
import { parseCallMessages, parseContacts, parseOpportunities, parsePipelines, parseProducts } from "../shared/live/parse.ts";
import { ADMIN_LIVE_AREAS, SALES_AGENT_LIVE_AREAS, canAccessLiveArea, parseRole, roleLabel } from "../shared/roles.ts";
import type { LiveWorld } from "../shared/live/types.ts";
import { allPassed, liveScore, verifyLiveMission } from "../shared/live/verify.ts";
import { ghlGet, loadPracticeWorld } from "../worker/ghl.ts";

const marker = "trn-ab12-k7qx";

function world(extra: Partial<LiveWorld> = {}): LiveWorld {
  return {
    contacts: [],
    notesByContact: {},
    callsByContact: {},
    tasksByContact: {},
    appointmentsByContact: {},
    opportunities: [],
    products: [],
    workflows: [],
    ...extra,
  };
}

test("markers are unique enough and recognizable", () => {
  const first = makeMarker("trainee-abcdef");
  const second = makeMarker("trainee-abcdef");
  assert.match(first, /^trn-trai-[a-z0-9]{4}$/);
  assert.notEqual(first, second);
  assert.equal(isMarker(first), true);
  assert.equal(isMarker("trn-short"), false);
});

test("api missions ignore records that do not carry the marker", () => {
  const checks = verifyLiveMission(
    "live-contact-create",
    marker,
    world({
      contacts: [
        {
          id: "old",
          name: "Maria Alvarez",
          email: "maria@alvarez.example",
          phone: "555",
          tags: ["lp7-practice"],
          company: "Alvarez Family Dental",
          customText: "",
        },
      ],
    }),
  );
  assert.equal(allPassed(checks), false);
  assert.equal(checks[0]?.pass, false);
});

test("contact, note, task, appointment, deal, product, and workflow checks", () => {
  const mine = {
    id: "new",
    name: `Practice ${marker}`,
    email: `${marker}@practice.example`,
    phone: "555-0101",
    tags: ["lp7-practice"],
    company: marker,
    customText: "",
  };
  const full = world({
    contacts: [mine],
    notesByContact: { new: [`practice note ${marker}`] },
    tasksByContact: { new: [`Call back ${marker}`] },
    appointmentsByContact: { new: ["Discovery"] },
    opportunities: [{ name: `Deal ${marker}`, pipeline: "All-Star Pipeline", stage: "Booked", value: 150 }],
    products: [{ name: `Product ${marker}`, price: 49 }],
    workflows: [{ name: `Quiet ${marker}` }],
  });
  for (const id of [
    "live-contact-create",
    "live-contact-task",
    "live-note",
    "live-appointment",
    "live-opportunity",
    "live-opportunity-value",
    "live-product",
    "live-workflow-name",
  ]) {
    const checks = verifyLiveMission(id, marker, full);
    assert.equal(allPassed(checks), true, id);
    assert.equal(liveScore(checks), 100, id);
  }
  const cheap = verifyLiveMission("live-product", marker, world({ products: [{ name: `Product ${marker}`, price: 10 }] }));
  assert.equal(cheap[0]?.pass, false);
  const otherPipeline = verifyLiveMission(
    "live-opportunity",
    marker,
    world({ opportunities: [{ name: `Deal ${marker}`, pipeline: "Other", stage: "New", value: 100 }] }),
  );
  assert.equal(otherPipeline[0]?.pass, false);
});

test("sales agents open calling and five sales areas, and everything else is admin only", () => {
  assert.deepEqual([...SALES_AGENT_LIVE_AREAS], ["Contacts", "Conversations", "Calendars", "Opportunities", "Payments", "Calling"]);
  for (const area of SALES_AGENT_LIVE_AREAS) {
    assert.equal(canAccessLiveArea("sales_agent", area), true, area);
    assert.equal(canAccessLiveArea("admin", area), true, area);
  }
  for (const area of ADMIN_LIVE_AREAS) {
    assert.equal(canAccessLiveArea("sales_agent", area), false, area);
    assert.equal(canAccessLiveArea("admin", area), true, area);
  }
  assert.equal(canAccessLiveArea("sales_agent", "Future Area"), false);
  assert.equal(canAccessLiveArea("admin", "Future Area"), true);
  const outside = [...new Set(liveMissions.map((mission) => mission.area))].filter(
    (area) => !(SALES_AGENT_LIVE_AREAS as readonly string[]).includes(area) && !(ADMIN_LIVE_AREAS as readonly string[]).includes(area),
  );
  assert.deepEqual(outside, []);
  assert.equal(parseRole("admin"), "admin");
  assert.equal(parseRole("sales_agent"), "sales_agent");
  assert.equal(parseRole("user"), "sales_agent");
  assert.equal(roleLabel("sales_agent"), "Sales Agent");
  assert.equal(roleLabel("admin"), "Admin");
  assert.equal(getLiveMission("live-contact-book")?.area, "Contacts");
  assert.equal(getLiveMission("live-call-placed")?.area, "Calling");
  assert.equal(verifyLiveMission("live-contact-book", marker, world({ appointmentsByContact: { new: ["Tuesday"] }, contacts: [{ id: "new", name: marker, email: "", phone: "", tags: [], company: "", customText: "" }] }))[0]?.pass, true);
});

test("a call message counts and a text does not", () => {
  const calls = parseCallMessages({ messages: { messages: [{ messageType: "TYPE_CALL", body: "completed" }, { messageType: "TYPE_SMS", body: "hello" }] } });
  assert.deepEqual(calls, ["completed"]);
  const passed = verifyLiveMission(
    "live-call-placed",
    marker,
    world({
      contacts: [{ id: "new", name: marker, email: "", phone: "", tags: [], company: "", customText: "" }],
      callsByContact: { new: ["completed"] },
    }),
  );
  assert.equal(passed[0]?.pass, true);
  const missed = verifyLiveMission("live-call-placed", marker, world());
  assert.equal(missed[0]?.pass, false);
});

test("every area has a live mission and self-checks are labeled", () => {
  const areas = new Set(liveMissions.map((mission) => mission.area));
  assert.ok(areas.size >= 10);
  assert.ok(liveMissions.filter((mission) => mission.mode === "api").length >= 6);
  assert.ok(liveMissions.filter((mission) => mission.mode === "self").length >= 6);
  for (const mission of liveMissions.filter((item) => item.mode === "self")) {
    assert.ok(mission.checklist.length >= 2, mission.id);
    assert.match(mission.warning + mission.steps.join(" "), /do not/i);
  }
  assert.equal(getLiveMission("live-note")?.mode, "api");
});

test("parsers read the shapes HighLevel returns", () => {
  const contacts = parseContacts({
    contacts: [{ id: "c1", firstName: "Pat", lastName: marker, email: "a@practice.example", tags: ["lp7-practice"], companyName: "Demo" }],
  });
  assert.equal(contacts[0]?.name, `Pat ${marker}`);
  const pipelines = parsePipelines({
    pipelines: [{ id: "p1", name: "All-Star Pipeline", stages: [{ id: "s1", name: "Booked" }] }],
  });
  const deals = parseOpportunities(
    { opportunities: [{ name: `Deal ${marker}`, pipelineId: "p1", pipelineStageId: "s1", monetaryValue: 100 }] },
    pipelines,
  );
  assert.equal(deals[0]?.pipeline, "All-Star Pipeline");
  assert.equal(deals[0]?.value, 100);
  const products = parseProducts({ products: [{ name: `Kit ${marker}`, prices: [{ amount: 49 }] }] });
  assert.equal(products[0]?.price, 49);
});

test("the HighLevel client is read-only and hides the token", async () => {
  const token = "pit-secret-do-not-leak";
  const calls: { url: string; method: string; auth: string }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    calls.push({ url, method: init?.method ?? "", auth: String(new Headers(init?.headers).get("authorization")) });
    if (url.includes("/contacts/?")) {
      return Response.json({ contacts: [{ id: "c1", firstName: "Pat", lastName: marker, tags: ["lp7-practice"], email: "a@practice.example" }] });
    }
    if (url.includes("/notes")) return Response.json({ notes: [{ body: marker }] });
    if (url.includes("/tasks")) return Response.json({ tasks: [] });
    if (url.includes("/appointments")) return new Response("missing", { status: 404 });
    if (url.includes("/pipelines")) return Response.json({ pipelines: [] });
    if (url.includes("/opportunities/search")) return Response.json({ opportunities: [] });
    if (url.includes("/products")) return Response.json({ products: [] });
    if (url.includes("/workflows")) return Response.json({ workflows: [{ name: `Quiet ${marker}` }] });
    if (url.includes("/conversations/")) return Response.json({ conversations: [] });
    return new Response("no", { status: 500 });
  };
  const loaded = await loadPracticeWorld(token, "9TDdGedysudwjqUEmAfD", marker, fetchImpl);
  assert.equal(loaded.contacts.length, 1);
  assert.equal(loaded.notesByContact.c1?.[0], marker);
  assert.deepEqual(loaded.appointmentsByContact.c1, []);
  assert.equal(loaded.workflows.length, 1);
  for (const call of calls) {
    assert.equal(call.method, "GET");
    assert.equal(call.url.includes("services.leadconnectorhq.com"), true);
    assert.equal(call.auth, `Bearer ${token}`);
  }
  const denied = await ghlGet(token, "/locations/abc", async () => new Response("no", { status: 401 })).catch((error: unknown) => error);
  assert.ok(denied instanceof Error);
  assert.equal(denied.message.includes(token), false);
  const limited = await ghlGet(token, "/contacts/", async () => new Response("slow", { status: 429 })).catch((error: unknown) => error);
  assert.match(limited instanceof Error ? limited.message : "", /rate limit/i);
  await assert.rejects(() => ghlGet("", "/contacts/"), /not configured/);
});
