import assert from "node:assert/strict";
import { test } from "node:test";
import { applyAll, isSandboxState, reduce } from "../shared/sandbox/engine.ts";
import { getMission, missionComplete, missions } from "../shared/sandbox/missions.ts";
import { missionScore } from "../shared/sandbox/score.ts";
import { seedState } from "../shared/sandbox/seed.ts";
import type { Action, SandboxState } from "../shared/sandbox/types.ts";
import { areas } from "../shared/sandbox/types.ts";

function finish(state: SandboxState, actions: Action[]): SandboxState {
  return applyAll(actions, state);
}

test("every practice area has at least two missions", () => {
  assert.ok(missions.length >= areas.length * 2);
  for (const area of areas) {
    const count = missions.filter((mission) => mission.area === area.id).length;
    assert.ok(count >= 2, area.id);
    for (const mission of missions.filter((item) => item.area === area.id)) {
      assert.ok(mission.steps.length >= 2, mission.id);
    }
  }
});

test("the seeded workspace does not already finish a mission", () => {
  const seed = seedState();
  for (const mission of missions) {
    assert.equal(missionComplete(mission, seed), false, mission.id);
  }
});

test("each mission can be completed against the sandbox state", () => {
  const solved = solutions();
  for (const mission of missions) {
    const actions = solved[mission.id];
    assert.ok(actions, `missing solution for ${mission.id}`);
    let state = seedState();
    for (const action of actions) state = reduce(state, action);
    assert.equal(missionComplete(mission, state), true, mission.id);
    for (const step of mission.steps) assert.equal(step.check(state), true, `${mission.id}:${step.id}`);
  }
});

test("mission score drops for hints, mistakes, and extra time", () => {
  assert.equal(missionScore({ hints: 0, mistakes: 0, seconds: 60, targetSeconds: 180 }), 100);
  assert.equal(missionScore({ hints: 2, mistakes: 1, seconds: 180, targetSeconds: 180 }), 72);
  assert.ok(missionScore({ hints: 0, mistakes: 0, seconds: 400, targetSeconds: 180 }) < 100);
  assert.equal(missionScore({ hints: 20, mistakes: 20, seconds: 9999, targetSeconds: 10 }), 0);
});

test("sandbox state guard rejects junk", () => {
  assert.equal(isSandboxState(seedState()), true);
  assert.equal(isSandboxState({ version: 1 }), false);
  assert.equal(isSandboxState(null), false);
});

function solutions(): Record<string, Action[]> {
  const seed = seedState();
  const withRiley = finish(seed, [
    {
      type: "createContact",
      firstName: "Riley",
      lastName: "Chen",
      email: "riley@example.com",
      phone: "555-0133",
      company: "Chen Co",
      tags: ["hot-lead"],
    },
  ]);
  const riley = withRiley.contacts.find((contact) => contact.firstName === "Riley");
  assert.ok(riley);
  const withProduct = finish(seed, [{ type: "createProduct", name: "Starter follow-up", price: 497 }]);
  const product = withProduct.products[0];
  assert.ok(product);
  const withCalendar = finish(seed, [{ type: "createCalendar", name: "Discovery calls", duration: 15, location: "Phone" }]);
  const calendar = withCalendar.calendars.find((item) => item.name.toLowerCase().includes("discovery"));
  assert.ok(calendar);
  const booked = reduce(withCalendar, { type: "bookAppointment", calendarId: calendar.id, contactId: "contact-maria", start: "Thursday 7:30am" });
  const appointment = booked.appointments[0];
  assert.ok(appointment);
  const withCourse = finish(seed, [{ type: "createCourse", name: "New client onboarding", published: true }]);
  const course = withCourse.courses[0];
  assert.ok(course);
  const speed = reduce(seed, { type: "createWorkflow", name: "Speed to lead", trigger: "form_submitted" });
  const speedId = speed.workflows[0]?.id;
  assert.ok(speedId);
  const branch = reduce(seed, { type: "createWorkflow", name: "Stage branch", trigger: "pipeline_stage_changed" });
  const branchId = branch.workflows[0]?.id;
  assert.ok(branchId);

  return {
    "dash-tasks": [
      { type: "toggleTask", taskId: "task-jordan" },
      { type: "setRange", range: "7d" },
    ],
    "dash-pin": [
      { type: "pinCard", cardId: "new-leads" },
      { type: "setRange", range: "30d" },
    ],
    "inbox-reply": [{ type: "sendMessage", threadId: "thread-maria", body: "Maria, does Thursday at 7:30 work?" }],
    "inbox-template": [
      { type: "createTemplate", name: "Booking confirm", channel: "sms", body: "Here is the calendar link." },
      { type: "sendMessage", threadId: "thread-luis", body: "Luis, the calendar link is in this note." },
    ],
    "cal-create": [{ type: "createCalendar", name: "Discovery calls", duration: 15, location: "Phone" }],
    "cal-book": [
      { type: "createCalendar", name: "Discovery calls", duration: 15, location: "Phone" },
      { type: "bookAppointment", calendarId: calendar.id, contactId: "contact-maria", start: "Thursday 7:30am" },
      { type: "setAppointmentStatus", appointmentId: appointment.id, status: "confirmed" },
    ],
    "contacts-create": [
      {
        type: "createContact",
        firstName: "Riley",
        lastName: "Chen",
        email: "riley@example.com",
        phone: "555-0133",
        company: "Chen Co",
        tags: ["hot-lead"],
      },
      { type: "createOpportunity", contactId: riley.id, name: "Chen follow-up", stageId: "stage-booked", value: 900 },
    ],
    "contacts-list": [
      { type: "createSmartList", name: "Hot leads", tag: "hot-lead" },
      { type: "bulkTag", contactIds: ["contact-maria", "contact-priya"], tag: "status-nurture" },
    ],
    "deals-win": [{ type: "moveOpportunity", opportunityId: "opp-jordan", stageId: "stage-won", value: 2500 }],
    "deals-luis": [{ type: "createOpportunity", contactId: "contact-luis", name: "Catering follow-up", stageId: "stage-connected", value: 800 }],
    "pay-product": [{ type: "createProduct", name: "Starter follow-up", price: 497 }],
    "pay-collect": [
      { type: "createProduct", name: "Starter follow-up", price: 497 },
      { type: "createInvoice", contactId: "contact-jordan", productId: product.id, status: "sent" },
      { type: "createPaymentLink", name: "Starter link", productId: product.id },
    ],
    "mkt-campaign": [
      { type: "createCampaign", name: "Spring check-in", subject: "Your appointment window", audienceTag: "src-inbound", status: "scheduled" },
    ],
    "mkt-social": [
      { type: "createSocial", channel: "instagram", body: "Booking is open this week.", when: "Friday 9:00" },
      { type: "createEmailTemplate", name: "No-show note", subject: "We missed you", body: "Want another time?" },
    ],
    "auto-speed": [
      { type: "createWorkflow", name: "Speed to lead", trigger: "form_submitted" },
      { type: "addWorkflowStep", workflowId: speedId, stepType: "add_tag", detail: "hot-lead" },
      { type: "addWorkflowStep", workflowId: speedId, stepType: "send_sms", detail: "Thanks, we got it." },
      { type: "addWorkflowStep", workflowId: speedId, stepType: "wait", detail: "1 day" },
      { type: "addWorkflowStep", workflowId: speedId, stepType: "send_email", detail: "Still want to talk?" },
      { type: "publishWorkflow", workflowId: speedId },
    ],
    "auto-branch": [
      { type: "createWorkflow", name: "Stage branch", trigger: "pipeline_stage_changed" },
      { type: "addWorkflowStep", workflowId: branchId, stepType: "if_else", detail: "stage is Booked" },
      { type: "addWorkflowStep", workflowId: branchId, stepType: "send_email", detail: "You are booked." },
      { type: "publishWorkflow", workflowId: branchId },
    ],
    "sites-funnel": [
      { type: "createFunnel", name: "New patient" },
      { type: "addFunnelStep", funnelId: "funnel-101", name: "Offer", kind: "optin" },
      { type: "addFunnelStep", funnelId: "funnel-101", name: "Thanks", kind: "thankyou" },
      { type: "createForm", name: "Consult form", fields: ["name", "phone", "email"] },
    ],
    "sites-survey": [
      { type: "createSurvey", name: "Fit check", questions: ["What hurts?", "How soon?", "Who decides?"] },
      { type: "createWebsite", name: "Harbor site", published: true },
    ],
    "member-course": [{ type: "createCourse", name: "New client onboarding", published: true }],
    "member-offer": [
      { type: "createCourse", name: "New client onboarding", published: true },
      { type: "createOffer", name: "Onboarding access", courseId: course.id },
    ],
    "rep-ask": [{ type: "requestReview", contactId: "contact-maria" }],
    "rep-log": [{ type: "logReview", contactId: "contact-jordan", rating: 5 }],
    "report-week": [{ type: "saveReport", name: "Weekly pipeline", range: "7d" }],
    "report-sources": [{ type: "saveReport", name: "Lead sources", range: "30d" }],
    "settings-profile": [{ type: "updateBusiness", timezone: "America/Chicago", phone: "555-0199" }],
    "settings-team": [
      { type: "addUser", name: "Sam Lee", email: "sam@harbor.example", role: "user" },
      { type: "addPhone", number: "555-0166", label: "Tracking" },
      { type: "addCustomValue", key: "booking_link", value: "https://harbor.example/book" },
      { type: "connectIntegration", integrationId: "stripe" },
    ],
    "contacts-book": [
      { type: "bookFromContact", calendarId: "cal-consult", contactId: "contact-maria", start: "Tuesday 10:00am" },
      { type: "setAppointmentStatus", appointmentId: "appt-101", status: "confirmed" },
    ],
    "call-dialer": [
      { type: "setCallingFrom", numberId: "phone-harbor" },
      { type: "placeCall", contactId: "contact-jordan", origin: "dialer" },
    ],
    "call-contact": [
      { type: "setCallingFrom", numberId: "phone-harbor" },
      { type: "placeCall", contactId: "contact-jordan", origin: "contact" },
    ],
    "call-queue": [
      { type: "startQueue", queueId: "queue-jordan" },
      { type: "completeQueue", queueId: "queue-jordan" },
    ],
    "call-mobile": [
      { type: "setDevice", device: "mobile" },
      { type: "placeCall", contactId: "contact-jordan", origin: "mobile" },
    ],
    "call-route": [
      { type: "setOutboundBrowser" },
      { type: "setForwardNumber", number: "555-0199" },
    ],
    "call-missed": [{ type: "setMissedText", message: "Sorry we missed you" }],
    "call-voicemail": [
      { type: "setVoicemailGreeting", name: "Harbor greeting" },
      { type: "saveVoicemailDrop", name: "Practice drop" },
    ],
    "call-recording": [{ type: "setRecording", announcement: "This call is recorded" }],
    "call-disposition": [
      { type: "placeCall", contactId: "contact-jordan", origin: "dialer" },
      { type: "setDisposition", callId: "call-101", disposition: "Follow Up" },
    ],
    "call-follow-up": [
      { type: "placeCall", contactId: "contact-jordan", origin: "dialer" },
      { type: "setCallFollowUp", callId: "call-101", note: "next step is a demo", task: "callback Thursday" },
    ],
  };
}

test("lesson links point at real missions", () => {
  assert.ok(getMission("contacts-create"));
  assert.ok(getMission("auto-speed"));
});
