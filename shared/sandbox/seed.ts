import type { SandboxState } from "./types.ts";

const SEED: SandboxState = {
  version: 1,
  seq: 100,
  business: {
    name: "Harbor Studio",
    phone: "555-0100",
    email: "hello@harbor.example",
    website: "harbor.example",
    timezone: "America/New_York",
    address: "18 Pier Street",
  },
  users: [{ id: "user-you", name: "You", email: "you@harbor.example", role: "admin" }],
  phoneNumbers: [{ id: "phone-harbor", number: "555-0100", label: "Harbor studio" }],
  customValues: [],
  integrations: [
    { id: "stripe", name: "Stripe", connected: false },
    { id: "google", name: "Google", connected: false },
  ],
  customFields: [],
  contacts: [
    {
      id: "contact-maria",
      firstName: "Maria",
      lastName: "Alvarez",
      email: "maria@alvarez.example",
      phone: "555-0142",
      company: "Alvarez Family Dental",
      tags: ["src-inbound"],
      custom: {},
    },
    {
      id: "contact-jordan",
      firstName: "Jordan",
      lastName: "Hale",
      email: "jordan@hale.example",
      phone: "555-0177",
      company: "Hale Home Services",
      tags: ["src-inbound"],
      custom: {},
    },
    {
      id: "contact-luis",
      firstName: "Luis",
      lastName: "Ortega",
      email: "luis@ortega.example",
      phone: "555-0190",
      company: "Ortega Market",
      tags: [],
      custom: {},
    },
    {
      id: "contact-priya",
      firstName: "Priya",
      lastName: "Shah",
      email: "priya@brightpath.example",
      phone: "555-0118",
      company: "BrightPath Tutoring",
      tags: [],
      custom: {},
    },
  ],
  smartLists: [],
  threads: [
    {
      id: "thread-maria",
      contactId: "contact-maria",
      channel: "sms",
      unread: true,
      messages: [{ id: "msg-maria-1", direction: "in", body: "Do you have any time Thursday morning?" }],
    },
    {
      id: "thread-luis",
      contactId: "contact-luis",
      channel: "email",
      unread: true,
      messages: [{ id: "msg-luis-1", direction: "in", body: "Can you send something short about catering leads?" }],
    },
  ],
  templates: [],
  calendars: [{ id: "cal-consult", name: "Consult", duration: 30, location: "Phone" }],
  appointments: [],
  calling: {
    fromNumberId: "",
    outbound: "unset",
    forwardNumber: "",
    missedTextEnabled: false,
    missedText: "",
    voicemailGreeting: "",
    voicemailDropName: "",
    voicemailDropStatus: "none",
    recording: false,
    recordingAnnouncement: "",
    device: "web",
    queue: [{ id: "queue-jordan", contactId: "contact-jordan", started: false, done: false }],
    calls: [],
  },
  stages: [
    { id: "stage-new", name: "New lead" },
    { id: "stage-connected", name: "Connected" },
    { id: "stage-booked", name: "Booked" },
    { id: "stage-won", name: "Won" },
    { id: "stage-lost", name: "Lost" },
  ],
  opportunities: [
    {
      id: "opp-jordan",
      contactId: "contact-jordan",
      name: "Hale follow-up system",
      stageId: "stage-connected",
      value: 1200,
      status: "open",
    },
  ],
  products: [],
  invoices: [],
  paymentLinks: [],
  campaigns: [],
  socialPosts: [],
  emailTemplates: [],
  workflows: [],
  funnels: [],
  websites: [],
  forms: [],
  surveys: [],
  courses: [],
  offers: [],
  reviews: [],
  dashboard: {
    range: "today",
    pinned: [],
    tasks: [
      { id: "task-jordan", title: "Call Jordan Hale about the form he submitted", done: false },
      { id: "task-maria", title: "Reply to Maria Alvarez", done: false },
    ],
  },
  reports: [],
};

export function seedState(): SandboxState {
  return structuredClone(SEED);
}

export function normalizeSandbox(state: SandboxState): SandboxState {
  const seed = seedState();
  return {
    ...state,
    phoneNumbers: state.phoneNumbers.some((phone) => phone.id === "phone-harbor")
      ? state.phoneNumbers
      : [...seed.phoneNumbers, ...state.phoneNumbers],
    calendars: state.calendars.some((calendar) => calendar.id === "cal-consult")
      ? state.calendars
      : [...seed.calendars, ...state.calendars],
    calling: state.calling ?? seed.calling,
  };
}
