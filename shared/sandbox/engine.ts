import { seedState } from "./seed.ts";
import type { Action, SandboxState, StepType } from "./types.ts";

function nid(state: SandboxState, prefix: string): { state: SandboxState; id: string } {
  const seq = state.seq + 1;
  return { state: { ...state, seq }, id: `${prefix}-${seq}` };
}

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function tagOf(value: string): string {
  return clean(value).toLowerCase().replace(/\s+/g, "-");
}

function statusFor(stageId: string): "open" | "won" | "lost" {
  if (stageId === "stage-won") return "won";
  if (stageId === "stage-lost") return "lost";
  return "open";
}

export function reduce(incoming: SandboxState, action: Action): SandboxState {
  const state = incoming.calling ? incoming : { ...incoming, calling: seedState().calling };
  switch (action.type) {
    case "setRange":
      return { ...state, dashboard: { ...state.dashboard, range: action.range } };
    case "toggleTask":
      return {
        ...state,
        dashboard: {
          ...state.dashboard,
          tasks: state.dashboard.tasks.map((task) => (task.id === action.taskId ? { ...task, done: !task.done } : task)),
        },
      };
    case "pinCard":
      return state.dashboard.pinned.includes(action.cardId)
        ? state
        : { ...state, dashboard: { ...state.dashboard, pinned: [...state.dashboard.pinned, action.cardId] } };
    case "sendMessage": {
      const body = clean(action.body);
      if (!body) return state;
      const next = nid(state, "msg");
      return {
        ...next.state,
        threads: state.threads.map((thread) =>
          thread.id === action.threadId
            ? { ...thread, unread: false, messages: [...thread.messages, { id: next.id, direction: "out", body }] }
            : thread,
        ),
      };
    }
    case "markRead":
      return { ...state, threads: state.threads.map((thread) => (thread.id === action.threadId ? { ...thread, unread: false } : thread)) };
    case "createTemplate": {
      const name = clean(action.name);
      const body = clean(action.body);
      if (!name || !body) return state;
      const next = nid(state, "tpl");
      return { ...next.state, templates: [...state.templates, { id: next.id, name, channel: action.channel, body }] };
    }
    case "createCalendar": {
      const name = clean(action.name);
      if (!name || action.duration < 5) return state;
      const next = nid(state, "cal");
      return {
        ...next.state,
        calendars: [...state.calendars, { id: next.id, name, duration: action.duration, location: clean(action.location) || "Phone" }],
      };
    }
    case "bookAppointment": {
      if (!action.calendarId || !action.contactId || !clean(action.start)) return state;
      const next = nid(state, "appt");
      return {
        ...next.state,
        appointments: [
          ...state.appointments,
          {
            id: next.id,
            calendarId: action.calendarId,
            contactId: action.contactId,
            start: clean(action.start),
            status: "booked",
            source: "calendar",
          },
        ],
      };
    }
    case "setAppointmentStatus":
      return {
        ...state,
        appointments: state.appointments.map((appt) => (appt.id === action.appointmentId ? { ...appt, status: action.status } : appt)),
      };
    case "createContact": {
      const firstName = clean(action.firstName);
      const lastName = clean(action.lastName);
      if (!firstName || !lastName) return state;
      const next = nid(state, "contact");
      return {
        ...next.state,
        contacts: [
          ...state.contacts,
          {
            id: next.id,
            firstName,
            lastName,
            email: clean(action.email),
            phone: clean(action.phone),
            company: clean(action.company),
            tags: [...new Set(action.tags.map(tagOf).filter(Boolean))],
            custom: {},
          },
        ],
      };
    }
    case "addTag":
    case "bulkTag": {
      const ids = action.type === "addTag" ? [action.contactId] : action.contactIds;
      const tag = tagOf(action.tag);
      if (!tag) return state;
      return {
        ...state,
        contacts: state.contacts.map((contact) =>
          ids.includes(contact.id) && !contact.tags.includes(tag) ? { ...contact, tags: [...contact.tags, tag] } : contact,
        ),
      };
    }
    case "importContacts": {
      let current = state;
      for (const row of action.rows) {
        current = reduce(current, {
          type: "createContact",
          firstName: row.firstName,
          lastName: row.lastName,
          email: row.email,
          phone: row.phone,
          company: "",
          tags: ["src-import"],
        });
      }
      return current;
    }
    case "setCustom": {
      const key = clean(action.key);
      if (!key) return state;
      return {
        ...state,
        contacts: state.contacts.map((contact) =>
          contact.id === action.contactId ? { ...contact, custom: { ...contact.custom, [key]: clean(action.value) } } : contact,
        ),
      };
    }
    case "createCustomField": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "field");
      return { ...next.state, customFields: [...state.customFields, { id: next.id, name, key: tagOf(name) }] };
    }
    case "createSmartList": {
      const name = clean(action.name);
      const tag = tagOf(action.tag);
      if (!name || !tag) return state;
      const next = nid(state, "list");
      return { ...next.state, smartLists: [...state.smartLists, { id: next.id, name, tag }] };
    }
    case "createOpportunity": {
      const name = clean(action.name);
      if (!name || !action.contactId || !action.stageId) return state;
      const next = nid(state, "opp");
      return {
        ...next.state,
        opportunities: [
          ...state.opportunities,
          {
            id: next.id,
            contactId: action.contactId,
            name,
            stageId: action.stageId,
            value: Math.max(0, Math.round(action.value)),
            status: statusFor(action.stageId),
          },
        ],
      };
    }
    case "moveOpportunity":
      return {
        ...state,
        opportunities: state.opportunities.map((opp) =>
          opp.id === action.opportunityId
            ? {
                ...opp,
                stageId: action.stageId,
                value: action.value === undefined ? opp.value : Math.max(0, Math.round(action.value)),
                status: statusFor(action.stageId),
              }
            : opp,
        ),
      };
    case "createProduct": {
      const name = clean(action.name);
      if (!name || action.price <= 0) return state;
      const next = nid(state, "product");
      return { ...next.state, products: [...state.products, { id: next.id, name, price: Math.round(action.price) }] };
    }
    case "createInvoice": {
      if (!action.contactId || !action.productId) return state;
      const next = nid(state, "inv");
      return {
        ...next.state,
        invoices: [...state.invoices, { id: next.id, contactId: action.contactId, productId: action.productId, status: action.status }],
      };
    }
    case "createPaymentLink": {
      const name = clean(action.name);
      if (!name || !action.productId) return state;
      const next = nid(state, "link");
      return { ...next.state, paymentLinks: [...state.paymentLinks, { id: next.id, name, productId: action.productId }] };
    }
    case "createCampaign": {
      const name = clean(action.name);
      if (!name || !clean(action.subject)) return state;
      const next = nid(state, "camp");
      return {
        ...next.state,
        campaigns: [
          ...state.campaigns,
          { id: next.id, name, subject: clean(action.subject), audienceTag: tagOf(action.audienceTag), status: action.status },
        ],
      };
    }
    case "createSocial": {
      const body = clean(action.body);
      if (!body || !clean(action.when)) return state;
      const next = nid(state, "social");
      return { ...next.state, socialPosts: [...state.socialPosts, { id: next.id, channel: action.channel, body, when: clean(action.when) }] };
    }
    case "createEmailTemplate": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "etpl");
      return {
        ...next.state,
        emailTemplates: [...state.emailTemplates, { id: next.id, name, subject: clean(action.subject), body: clean(action.body) }],
      };
    }
    case "createWorkflow": {
      const name = clean(action.name);
      if (!name || !action.trigger) return state;
      const next = nid(state, "wf");
      return {
        ...next.state,
        workflows: [...state.workflows, { id: next.id, name, trigger: action.trigger, status: "draft", steps: [] }],
      };
    }
    case "addWorkflowStep": {
      const next = nid(state, "step");
      const stepType: StepType = action.stepType;
      return {
        ...next.state,
        workflows: state.workflows.map((workflow) =>
          workflow.id === action.workflowId
            ? { ...workflow, steps: [...workflow.steps, { id: next.id, type: stepType, detail: clean(action.detail) }] }
            : workflow,
        ),
      };
    }
    case "removeWorkflowStep":
      return {
        ...state,
        workflows: state.workflows.map((workflow) =>
          workflow.id === action.workflowId ? { ...workflow, steps: workflow.steps.filter((step) => step.id !== action.stepId) } : workflow,
        ),
      };
    case "publishWorkflow":
      return {
        ...state,
        workflows: state.workflows.map((workflow) =>
          workflow.id === action.workflowId ? { ...workflow, status: "published" } : workflow,
        ),
      };
    case "createFunnel": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "funnel");
      return { ...next.state, funnels: [...state.funnels, { id: next.id, name, steps: [] }] };
    }
    case "addFunnelStep": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "fstep");
      return {
        ...next.state,
        funnels: state.funnels.map((funnel) =>
          funnel.id === action.funnelId ? { ...funnel, steps: [...funnel.steps, { id: next.id, name, kind: action.kind }] } : funnel,
        ),
      };
    }
    case "createForm": {
      const name = clean(action.name);
      const fields = action.fields.map(clean).filter(Boolean);
      if (!name || fields.length === 0) return state;
      const next = nid(state, "form");
      return { ...next.state, forms: [...state.forms, { id: next.id, name, fields }] };
    }
    case "createSurvey": {
      const name = clean(action.name);
      const questions = action.questions.map(clean).filter(Boolean);
      if (!name || questions.length === 0) return state;
      const next = nid(state, "survey");
      return { ...next.state, surveys: [...state.surveys, { id: next.id, name, questions }] };
    }
    case "createWebsite": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "site");
      return { ...next.state, websites: [...state.websites, { id: next.id, name, published: action.published }] };
    }
    case "createCourse": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "course");
      return { ...next.state, courses: [...state.courses, { id: next.id, name, published: action.published }] };
    }
    case "createOffer": {
      const name = clean(action.name);
      if (!name || !action.courseId) return state;
      const next = nid(state, "offer");
      return { ...next.state, offers: [...state.offers, { id: next.id, name, courseId: action.courseId }] };
    }
    case "requestReview": {
      if (!action.contactId) return state;
      if (state.reviews.some((review) => review.contactId === action.contactId && review.status === "requested")) return state;
      const next = nid(state, "review");
      return { ...next.state, reviews: [...state.reviews, { id: next.id, contactId: action.contactId, status: "requested", rating: null }] };
    }
    case "logReview": {
      const rating = Math.max(1, Math.min(5, Math.round(action.rating)));
      const existing = state.reviews.find((review) => review.contactId === action.contactId);
      if (existing) {
        return {
          ...state,
          reviews: state.reviews.map((review) => (review.id === existing.id ? { ...review, status: "received", rating } : review)),
        };
      }
      const next = nid(state, "review");
      return { ...next.state, reviews: [...state.reviews, { id: next.id, contactId: action.contactId, status: "received", rating }] };
    }
    case "saveReport": {
      const name = clean(action.name);
      if (!name) return state;
      const next = nid(state, "report");
      return { ...next.state, reports: [...state.reports, { id: next.id, name, range: action.range }] };
    }
    case "updateBusiness":
      return {
        ...state,
        business: {
          ...state.business,
          phone: action.phone === undefined ? state.business.phone : clean(action.phone),
          timezone: action.timezone === undefined ? state.business.timezone : action.timezone,
          email: action.email === undefined ? state.business.email : clean(action.email),
          address: action.address === undefined ? state.business.address : clean(action.address),
        },
      };
    case "addUser": {
      const name = clean(action.name);
      const email = clean(action.email);
      if (!name || !email.includes("@")) return state;
      const next = nid(state, "user");
      return { ...next.state, users: [...state.users, { id: next.id, name, email, role: action.role }] };
    }
    case "addPhone": {
      const number = clean(action.number);
      if (number.length < 7) return state;
      const next = nid(state, "phone");
      return { ...next.state, phoneNumbers: [...state.phoneNumbers, { id: next.id, number, label: clean(action.label) || "Main" }] };
    }
    case "addCustomValue": {
      const key = tagOf(action.key).replace(/-/g, "_");
      if (!key) return state;
      const next = nid(state, "cv");
      return { ...next.state, customValues: [...state.customValues, { id: next.id, key, value: clean(action.value) }] };
    }
    case "bookFromContact": {
      if (!action.calendarId || !action.contactId || !clean(action.start)) return state;
      if (!state.calendars.some((calendar) => calendar.id === action.calendarId)) return state;
      if (!state.contacts.some((contact) => contact.id === action.contactId)) return state;
      const next = nid(state, "appt");
      return {
        ...next.state,
        appointments: [
          ...state.appointments,
          {
            id: next.id,
            calendarId: action.calendarId,
            contactId: action.contactId,
            start: clean(action.start),
            status: "booked",
            source: "contact",
          },
        ],
      };
    }
    case "setCallingFrom":
      return { ...state, calling: { ...state.calling, fromNumberId: action.numberId } };
    case "placeCall": {
      if (!state.contacts.some((contact) => contact.id === action.contactId)) return state;
      const next = nid(state, "call");
      return {
        ...next.state,
        calling: {
          ...next.state.calling,
          calls: [
            ...next.state.calling.calls,
            { id: next.id, contactId: action.contactId, origin: action.origin, disposition: "", note: "", followUpTask: "" },
          ],
        },
      };
    }
    case "startQueue":
      return {
        ...state,
        calling: {
          ...state.calling,
          queue: state.calling.queue.map((item) => (item.id === action.queueId ? { ...item, started: true } : item)),
        },
      };
    case "completeQueue":
      return {
        ...state,
        calling: {
          ...state.calling,
          queue: state.calling.queue.map((item) => (item.id === action.queueId && item.started ? { ...item, done: true } : item)),
        },
      };
    case "setOutboundBrowser":
      return { ...state, calling: { ...state.calling, outbound: "browser" } };
    case "setForwardNumber": {
      const number = clean(action.number);
      if (number.length < 7) return state;
      return { ...state, calling: { ...state.calling, forwardNumber: number } };
    }
    case "setMissedText": {
      const message = clean(action.message);
      if (!message) return state;
      return { ...state, calling: { ...state.calling, missedTextEnabled: true, missedText: message } };
    }
    case "setVoicemailGreeting": {
      const name = clean(action.name);
      if (!name) return state;
      return { ...state, calling: { ...state.calling, voicemailGreeting: name } };
    }
    case "saveVoicemailDrop": {
      const name = clean(action.name);
      if (!name) return state;
      return { ...state, calling: { ...state.calling, voicemailDropName: name, voicemailDropStatus: "draft" } };
    }
    case "setRecording": {
      const announcement = clean(action.announcement);
      if (!announcement.toLowerCase().includes("recorded")) return state;
      return { ...state, calling: { ...state.calling, recording: true, recordingAnnouncement: announcement } };
    }
    case "setDevice":
      return { ...state, calling: { ...state.calling, device: action.device } };
    case "setDisposition": {
      const disposition = clean(action.disposition);
      if (!disposition) return state;
      return {
        ...state,
        calling: {
          ...state.calling,
          calls: state.calling.calls.map((call) => (call.id === action.callId ? { ...call, disposition } : call)),
        },
      };
    }
    case "setCallFollowUp": {
      const note = clean(action.note);
      const task = clean(action.task);
      if (!note || !task) return state;
      return {
        ...state,
        calling: {
          ...state.calling,
          calls: state.calling.calls.map((call) => (call.id === action.callId ? { ...call, note, followUpTask: task } : call)),
        },
      };
    }
    case "connectIntegration":
      return {
        ...state,
        integrations: state.integrations.map((item) => (item.id === action.integrationId ? { ...item, connected: true } : item)),
      };
    default:
      return state;
  }
}

export function applyAll(actions: Action[], start: SandboxState = seedState()): SandboxState {
  return actions.reduce(reduce, start);
}

export function isSandboxState(value: unknown): value is SandboxState {
  if (!value || typeof value !== "object") return false;
  const record = value as { version?: unknown; contacts?: unknown; workflows?: unknown; dashboard?: unknown };
  return record.version === 1 && Array.isArray(record.contacts) && Array.isArray(record.workflows) && !!record.dashboard;
}
