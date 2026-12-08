export const TRAINEE_ROLES = ["sales_agent", "admin"] as const;

export type TraineeRole = (typeof TRAINEE_ROLES)[number];

/** Live GHL areas a Sales Agent may open. Anything else is Admin only. */
export const SALES_AGENT_LIVE_AREAS = ["Contacts", "Conversations", "Calendars", "Opportunities", "Payments", "Calling"] as const;

/** Named Admin-only areas. A live area that is on neither list is Admin only too. */
export const ADMIN_LIVE_AREAS = [
  "Automation",
  "Marketing",
  "Sites",
  "Memberships",
  "Reputation",
  "Settings",
  "Reporting",
  "Dashboard",
] as const;

export function parseRole(value: unknown): TraineeRole {
  return value === "admin" ? "admin" : "sales_agent";
}

export function roleLabel(role: TraineeRole): string {
  return role === "admin" ? "Admin" : "Sales Agent";
}

export function canAccessLiveArea(role: TraineeRole, area: string): boolean {
  if (role === "admin") return true;
  return (SALES_AGENT_LIVE_AREAS as readonly string[]).includes(area);
}
