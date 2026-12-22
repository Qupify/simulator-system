import { liveMissions } from "./missions.ts";
import type { LiveCheck, LiveChecklistItem, LiveMission } from "./types.ts";

export type RadarStatus = "waiting" | "checking" | "verified" | "attention";

export type RadarItem = {
  id: string;
  label: string;
  hint: string;
};

export const LIVE_AUTO_CHECK_MS = 9000;

const API_RADAR: Record<string, RadarItem[]> = {
  "live-contact-create": [
    {
      id: "marker",
      label: "A contact carries your marker",
      hint: "The simulator reads LP7 Demo for a contact whose name, email, company, phone, or tags contain your marker. Create a new contact and put the marker in the last name or company. Do not edit anyone who was already there.",
    },
    {
      id: "tag",
      label: "That contact is tagged lp7-practice",
      hint: "Add the tag lp7-practice to the same contact that has your marker. The check ignores that tag on anyone else.",
    },
  ],
  "live-contact-task": [
    {
      id: "task",
      label: "A task on your contact includes the marker",
      hint: "Open the contact that already has your marker, add a task, and put the marker in the task title. Tasks on other contacts are ignored.",
    },
  ],
  "live-note": [
    {
      id: "note",
      label: "A note on your contact includes the marker",
      hint: "Add a note on your practice contact. Include the marker. Do not send a message.",
    },
  ],
  "live-appointment": [
    {
      id: "booked",
      label: "Your practice contact has an appointment",
      hint: "Book only the contact that carries your marker. The check looks for an appointment on that contact.",
    },
  ],
  "live-contact-book": [
    {
      id: "booked",
      label: "Your practice contact has an appointment",
      hint: "Start from the contact: Appointments → + Add. Keep that same contact selected and save a time. Booking from the Calendars page is a different path.",
    },
  ],
  "live-call-placed": [
    {
      id: "call",
      label: "A call is logged on your practice contact",
      hint: "The check reads a call message on the contact that has your marker. If LP7 Demo asks you to connect a phone number, stop. Do not buy a number. A call only counts after a team-owned number is already connected.",
    },
  ],
  "live-opportunity": [
    {
      id: "deal",
      label: "An All-Star Pipeline deal is named with your marker",
      hint: "Create the deal in All-Star Pipeline and put your marker in the deal name. Attach it to your practice contact.",
    },
  ],
  "live-opportunity-value": [
    {
      id: "value",
      label: "That deal is worth at least 100",
      hint: "Open the All-Star Pipeline deal whose name contains your marker and set the monetary value to 100 or more.",
    },
  ],
  "live-product": [
    {
      id: "product",
      label: "A product named with your marker is priced at 49",
      hint: "Create a product whose name includes your marker and set the price to exactly 49. Do not email it.",
    },
  ],
  "live-workflow-name": [
    {
      id: "workflow",
      label: "A workflow is named with your marker",
      hint: "Save a workflow whose name includes your marker. If you only saved a draft and it does not appear in the list, the read cannot see it. Do not add a send action just to make it list.",
    },
  ],
};

export function radarItemsForMission(mission: Pick<LiveMission, "id" | "mode" | "checklist">): RadarItem[] {
  if (mission.mode === "api") return API_RADAR[mission.id] ?? [];
  return mission.checklist.map((item: LiveChecklistItem) => ({
    id: item.id,
    label: item.label,
    hint: "Confirm this yourself in LP7 Demo. HighLevel is not read for this mission.",
  }));
}

export function radarStatusForItem(options: {
  checking: boolean;
  check: LiveCheck | undefined;
  started: boolean;
}): RadarStatus {
  if (options.checking) return "checking";
  if (!options.started || !options.check) return "waiting";
  return options.check.pass ? "verified" : "attention";
}

export function radarLabel(status: RadarStatus): string {
  if (status === "checking") return "Checking";
  if (status === "verified") return "Verified";
  if (status === "attention") return "Needs Attention";
  return "Waiting";
}

export function nextLiveMissionId(currentId: string, allowedIds: string[]): string | null {
  const index = allowedIds.indexOf(currentId);
  if (index < 0) return allowedIds[0] ?? null;
  return allowedIds[index + 1] ?? null;
}

export function orderedLiveMissionIds(): string[] {
  return liveMissions.map((mission) => mission.id);
}

export function allRadarVerified(items: RadarItem[], checks: LiveCheck[] | undefined): boolean {
  if (!checks || items.length === 0) return false;
  return items.every((item) => checks.find((check) => check.id === item.id)?.pass === true);
}
