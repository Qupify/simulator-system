import type { LiveCheck, LiveContact, LiveWorld } from "./types.ts";

export function includesMarker(value: string, marker: string): boolean {
  return value.toLowerCase().includes(marker.toLowerCase());
}

export function contactOwnsMarker(contact: LiveContact, marker: string): boolean {
  const haystack = [contact.name, contact.email, contact.phone, contact.company, contact.customText, ...contact.tags].join(" ");
  return includesMarker(haystack, marker);
}

export function practiceContacts(world: LiveWorld, marker: string): LiveContact[] {
  return world.contacts.filter((contact) => contactOwnsMarker(contact, marker));
}

function appointmentOnMarker(world: LiveWorld, marker: string, mine: LiveContact[]): LiveCheck {
  return {
    id: "booked",
    label: "Your practice contact has an appointment",
    pass: mine.some((contact) => (world.appointmentsByContact[contact.id] ?? []).length > 0),
    detail: mine.length
      ? "Looked for appointments on the contact that has your marker."
      : `Book the contact that carries ${marker}, not an existing customer.`,
  };
}

function joined(world: LiveWorld, marker: string, bucket: Record<string, string[]>): string {
  return practiceContacts(world, marker)
    .flatMap((contact) => bucket[contact.id] ?? [])
    .join(" ");
}

export function verifyLiveMission(missionId: string, marker: string, world: LiveWorld): LiveCheck[] {
  const mine = practiceContacts(world, marker);
  const tagged = mine.filter((contact) => contact.tags.some((tag) => tag.toLowerCase() === "lp7-practice"));
  switch (missionId) {
    case "live-contact-create":
      return [
        {
          id: "marker",
          label: "A contact carries your marker",
          pass: mine.length > 0,
          detail: mine.length ? `Found ${mine.map((contact) => contact.name).join(", ")}.` : "No contact with that marker yet.",
        },
        {
          id: "tag",
          label: "That contact is tagged lp7-practice",
          pass: tagged.length > 0,
          detail: tagged.length ? "Tag lp7-practice is on your contact." : "Add the tag lp7-practice to the contact that has your marker.",
        },
      ];
    case "live-contact-task":
      return [
        {
          id: "task",
          label: "A task on your contact includes the marker",
          pass: includesMarker(joined(world, marker, world.tasksByContact), marker),
          detail: mine.length
            ? "Looked at tasks on the contact that has your marker."
            : "Create the practice contact first, then add the task to that contact only.",
        },
      ];
    case "live-note":
      return [
        {
          id: "note",
          label: "A note on your contact includes the marker",
          pass: includesMarker(joined(world, marker, world.notesByContact), marker),
          detail: mine.length
            ? "Looked at notes on the contact that has your marker."
            : "Create the practice contact first, then add the note there.",
        },
      ];
    case "live-appointment":
    case "live-contact-book":
      return [appointmentOnMarker(world, marker, mine)];
    case "live-call-placed":
      return [
        {
          id: "call",
          label: "A call is logged on your practice contact",
          pass: mine.some((contact) => (world.callsByContact[contact.id] ?? []).length > 0),
          detail: mine.length
            ? "Looked for a call message on the contact that has your marker."
            : "Call only a team test number on the contact that carries your marker.",
        },
      ];
    case "live-opportunity":
      return [
        {
          id: "deal",
          label: "An All-Star Pipeline deal is named with your marker",
          pass: world.opportunities.some(
            (deal) => includesMarker(deal.name, marker) && deal.pipeline.toLowerCase().includes("all-star"),
          ),
          detail: "The deal name must include your marker and the pipeline must be All-Star Pipeline.",
        },
      ];
    case "live-opportunity-value":
      return [
        {
          id: "value",
          label: "That deal is worth at least 100",
          pass: world.opportunities.some(
            (deal) =>
              includesMarker(deal.name, marker) &&
              deal.pipeline.toLowerCase().includes("all-star") &&
              deal.value !== null &&
              deal.value >= 100,
          ),
          detail: "Set the monetary value to 100 or more on the deal named with your marker.",
        },
      ];
    case "live-product":
      return [
        {
          id: "product",
          label: "A product named with your marker is priced at 49",
          pass: world.products.some((product) => includesMarker(product.name, marker) && product.price === 49),
          detail: "Name the product with your marker and set the price to 49.",
        },
      ];
    case "live-workflow-name":
      return [
        {
          id: "workflow",
          label: "A workflow is named with your marker",
          pass: world.workflows.some((workflow) => includesMarker(workflow.name, marker)),
          detail:
            "The workflow list must include your marker. If you only saved a draft and it does not appear, the API cannot see it. Do not add a send action just to make it list.",
        },
      ];
    default:
      return [];
  }
}

export function liveScore(checks: LiveCheck[]): number {
  if (checks.length === 0) return 0;
  const passed = checks.filter((check) => check.pass).length;
  return Math.round((100 * passed) / checks.length);
}

export function allPassed(checks: LiveCheck[]): boolean {
  return checks.length > 0 && checks.every((check) => check.pass);
}
