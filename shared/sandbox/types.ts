export const areas = [
  { id: "dashboard", label: "Dashboard" },
  { id: "conversations", label: "Conversations" },
  { id: "calling", label: "Calling" },
  { id: "calendars", label: "Calendars" },
  { id: "contacts", label: "Contacts" },
  { id: "opportunities", label: "Opportunities" },
  { id: "payments", label: "Payments" },
  { id: "marketing", label: "Marketing" },
  { id: "automation", label: "Automation" },
  { id: "sites", label: "Sites" },
  { id: "memberships", label: "Memberships" },
  { id: "reputation", label: "Reputation" },
  { id: "reporting", label: "Reporting" },
  { id: "settings", label: "Settings" },
] as const;

export type AreaId = (typeof areas)[number]["id"];

export type DashboardRange = "today" | "7d" | "30d";

export type StepType = "add_tag" | "send_sms" | "send_email" | "wait" | "if_else";

export type SandboxState = {
  version: 1;
  seq: number;
  business: {
    name: string;
    phone: string;
    email: string;
    website: string;
    timezone: string;
    address: string;
  };
  users: { id: string; name: string; email: string; role: "admin" | "user" }[];
  phoneNumbers: { id: string; number: string; label: string }[];
  customValues: { id: string; key: string; value: string }[];
  integrations: { id: string; name: string; connected: boolean }[];
  customFields: { id: string; name: string; key: string }[];
  contacts: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
    tags: string[];
    custom: Record<string, string>;
  }[];
  smartLists: { id: string; name: string; tag: string }[];
  threads: {
    id: string;
    contactId: string;
    channel: "sms" | "email";
    unread: boolean;
    messages: { id: string; direction: "in" | "out"; body: string }[];
  }[];
  templates: { id: string; name: string; channel: "sms" | "email"; body: string }[];
  calendars: { id: string; name: string; duration: number; location: string }[];
  appointments: {
    id: string;
    calendarId: string;
    contactId: string;
    start: string;
    status: "booked" | "confirmed" | "showed" | "noshow" | "cancelled";
    source?: "calendar" | "contact";
  }[];
  calling: {
    fromNumberId: string;
    outbound: "unset" | "browser";
    forwardNumber: string;
    missedTextEnabled: boolean;
    missedText: string;
    voicemailGreeting: string;
    voicemailDropName: string;
    voicemailDropStatus: "none" | "draft";
    recording: boolean;
    recordingAnnouncement: string;
    device: "web" | "mobile";
    queue: { id: string; contactId: string; started: boolean; done: boolean }[];
    calls: { id: string; contactId: string; origin: "dialer" | "contact" | "queue" | "mobile"; disposition: string; note: string; followUpTask: string }[];
  };
  stages: { id: string; name: string }[];
  opportunities: {
    id: string;
    contactId: string;
    name: string;
    stageId: string;
    value: number;
    status: "open" | "won" | "lost";
  }[];
  products: { id: string; name: string; price: number }[];
  invoices: { id: string; contactId: string; productId: string; status: "draft" | "sent" | "paid" }[];
  paymentLinks: { id: string; name: string; productId: string }[];
  campaigns: { id: string; name: string; subject: string; audienceTag: string; status: "draft" | "scheduled" }[];
  socialPosts: { id: string; channel: string; body: string; when: string }[];
  emailTemplates: { id: string; name: string; subject: string; body: string }[];
  workflows: {
    id: string;
    name: string;
    trigger: string;
    status: "draft" | "published";
    steps: { id: string; type: StepType; detail: string }[];
  }[];
  funnels: { id: string; name: string; steps: { id: string; name: string; kind: "optin" | "thankyou" | "calendar" }[] }[];
  websites: { id: string; name: string; published: boolean }[];
  forms: { id: string; name: string; fields: string[] }[];
  surveys: { id: string; name: string; questions: string[] }[];
  courses: { id: string; name: string; published: boolean }[];
  offers: { id: string; name: string; courseId: string }[];
  reviews: { id: string; contactId: string; status: "requested" | "received"; rating: number | null }[];
  dashboard: { range: DashboardRange; pinned: string[]; tasks: { id: string; title: string; done: boolean }[] };
  reports: { id: string; name: string; range: DashboardRange }[];
};

export type Action =
  | { type: "setRange"; range: DashboardRange }
  | { type: "toggleTask"; taskId: string }
  | { type: "pinCard"; cardId: string }
  | { type: "sendMessage"; threadId: string; body: string }
  | { type: "markRead"; threadId: string }
  | { type: "createTemplate"; name: string; channel: "sms" | "email"; body: string }
  | { type: "createCalendar"; name: string; duration: number; location: string }
  | { type: "bookAppointment"; calendarId: string; contactId: string; start: string }
  | { type: "bookFromContact"; calendarId: string; contactId: string; start: string }
  | { type: "setCallingFrom"; numberId: string }
  | { type: "placeCall"; contactId: string; origin: "dialer" | "contact" | "queue" | "mobile" }
  | { type: "startQueue"; queueId: string }
  | { type: "completeQueue"; queueId: string }
  | { type: "setOutboundBrowser" }
  | { type: "setForwardNumber"; number: string }
  | { type: "setMissedText"; message: string }
  | { type: "setVoicemailGreeting"; name: string }
  | { type: "saveVoicemailDrop"; name: string }
  | { type: "setRecording"; announcement: string }
  | { type: "setDevice"; device: "web" | "mobile" }
  | { type: "setDisposition"; callId: string; disposition: string }
  | { type: "setCallFollowUp"; callId: string; note: string; task: string }
  | { type: "setAppointmentStatus"; appointmentId: string; status: SandboxState["appointments"][number]["status"] }
  | { type: "createContact"; firstName: string; lastName: string; email: string; phone: string; company: string; tags: string[] }
  | { type: "addTag"; contactId: string; tag: string }
  | { type: "bulkTag"; contactIds: string[]; tag: string }
  | { type: "importContacts"; rows: { firstName: string; lastName: string; email: string; phone: string }[] }
  | { type: "setCustom"; contactId: string; key: string; value: string }
  | { type: "createCustomField"; name: string }
  | { type: "createSmartList"; name: string; tag: string }
  | { type: "createOpportunity"; contactId: string; name: string; stageId: string; value: number }
  | { type: "moveOpportunity"; opportunityId: string; stageId: string; value?: number }
  | { type: "createProduct"; name: string; price: number }
  | { type: "createInvoice"; contactId: string; productId: string; status: "draft" | "sent" | "paid" }
  | { type: "createPaymentLink"; name: string; productId: string }
  | { type: "createCampaign"; name: string; subject: string; audienceTag: string; status: "draft" | "scheduled" }
  | { type: "createSocial"; channel: string; body: string; when: string }
  | { type: "createEmailTemplate"; name: string; subject: string; body: string }
  | { type: "createWorkflow"; name: string; trigger: string }
  | { type: "addWorkflowStep"; workflowId: string; stepType: StepType; detail: string }
  | { type: "removeWorkflowStep"; workflowId: string; stepId: string }
  | { type: "publishWorkflow"; workflowId: string }
  | { type: "createFunnel"; name: string }
  | { type: "addFunnelStep"; funnelId: string; name: string; kind: "optin" | "thankyou" | "calendar" }
  | { type: "createForm"; name: string; fields: string[] }
  | { type: "createSurvey"; name: string; questions: string[] }
  | { type: "createWebsite"; name: string; published: boolean }
  | { type: "createCourse"; name: string; published: boolean }
  | { type: "createOffer"; name: string; courseId: string }
  | { type: "requestReview"; contactId: string }
  | { type: "logReview"; contactId: string; rating: number }
  | { type: "saveReport"; name: string; range: DashboardRange }
  | { type: "updateBusiness"; phone?: string; timezone?: string; email?: string; address?: string }
  | { type: "addUser"; name: string; email: string; role: "admin" | "user" }
  | { type: "addPhone"; number: string; label: string }
  | { type: "addCustomValue"; key: string; value: string }
  | { type: "connectIntegration"; integrationId: string };

export type MissionStep = {
  id: string;
  instruction: string;
  hint: string;
  hintTarget: string;
  screen: AreaId;
  check: (state: SandboxState) => boolean;
};

export type Mission = {
  id: string;
  area: AreaId;
  title: string;
  summary: string;
  targetSeconds: number;
  steps: MissionStep[];
};

export type MissionPublic = {
  id: string;
  area: AreaId;
  areaLabel: string;
  title: string;
  summary: string;
  steps: { id: string; instruction: string; hint: string; hintTarget: string; screen: AreaId }[];
  targetSeconds: number;
};
