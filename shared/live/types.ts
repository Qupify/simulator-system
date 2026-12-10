export type LiveMode = "api" | "self";

export type LiveArea =
  | "Dashboard"
  | "Conversations"
  | "Calendars"
  | "Contacts"
  | "Calling"
  | "Opportunities"
  | "Payments"
  | "Marketing"
  | "Automation"
  | "Sites"
  | "Memberships"
  | "Reputation"
  | "Reporting"
  | "Settings";

export type LiveChecklistItem = { id: string; label: string };

export type LiveGuideImage = {
  url: string;
  caption: string;
  /** 1-based step numbers this shot illustrates. Shown under the first of them. */
  steps: number[];
  partial?: boolean;
};

export type LiveMission = {
  id: string;
  area: LiveArea;
  title: string;
  summary: string;
  mode: LiveMode;
  /** Path after /v2/location/{id}/ */
  ghlPath: string;
  steps: string[];
  warning: string;
  checklist: LiveChecklistItem[];
  images?: LiveGuideImage[];
};

export type LiveContact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  tags: string[];
  company: string;
  customText: string;
};

export type LiveOpportunity = {
  name: string;
  pipeline: string;
  stage: string;
  value: number | null;
};

export type LiveProduct = { name: string; price: number | null };

export type LiveWorld = {
  contacts: LiveContact[];
  notesByContact: Record<string, string[]>;
  callsByContact: Record<string, string[]>;
  tasksByContact: Record<string, string[]>;
  appointmentsByContact: Record<string, string[]>;
  opportunities: LiveOpportunity[];
  products: LiveProduct[];
  workflows: { name: string }[];
};

export type LiveCheck = {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
};
