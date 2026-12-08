import { contactOwnsMarker } from "../shared/live/verify.ts";
import {
  parseAppointments,
  parseCallMessages,
  parseContacts,
  parseConversationIds,
  parseNotes,
  parseOpportunities,
  parsePipelines,
  parseProducts,
  parseTasks,
  parseWorkflows,
} from "../shared/live/parse.ts";
import type { LiveWorld } from "../shared/live/types.ts";

const BASE = "https://services.leadconnectorhq.com";

export class GhlError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type GhlConfig = { token?: string; locationId?: string };

export function liveConfigured(config: GhlConfig): boolean {
  return Boolean(config.token?.trim() && config.locationId?.trim());
}

export function locationId(config: GhlConfig): string {
  return config.locationId?.trim() ?? "";
}

/** Read-only. This function cannot send mail, change a record, or call any method but GET. */
export async function ghlGet(token: string, pathAndQuery: string, fetchImpl: typeof fetch = fetch): Promise<unknown> {
  if (!token.trim()) throw new GhlError(0, "Live GHL is not configured.");
  if (pathAndQuery.includes("://") || pathAndQuery.includes("..")) throw new GhlError(400, "That HighLevel path is blocked.");
  const url = new URL(pathAndQuery.replace(/^\//, ""), `${BASE}/`);
  if (url.origin !== BASE) throw new GhlError(400, "That HighLevel host is blocked.");
  let response: Response;
  try {
    response = await fetchImpl(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Version: "2021-07-28",
        Accept: "application/json",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "network";
    console.error(JSON.stringify({ message: "ghl_network", error: message }));
    throw new GhlError(502, "HighLevel could not be reached.");
  }
  if (response.status === 429) {
    throw new GhlError(429, "HighLevel is rate limiting reads. Wait a minute and check again.");
  }
  if (response.status === 401 || response.status === 403) {
    throw new GhlError(response.status, "HighLevel refused the private integration token.");
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    console.error(JSON.stringify({ message: "ghl_read_failed", status: response.status, path: url.pathname }));
    throw new GhlError(response.status, "HighLevel could not be read.");
  }
  return response.json();
}

export async function loadPracticeWorld(
  token: string,
  location: string,
  marker: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LiveWorld> {
  const encoded = encodeURIComponent(marker);
  const locationQuery = encodeURIComponent(location);
  const [contactPayload, pipelinePayload, opportunityPayload, productPayload, workflowPayload] = await Promise.all([
    ghlGet(token, `/contacts/?locationId=${locationQuery}&query=${encoded}&limit=20`, fetchImpl),
    ghlGet(token, `/opportunities/pipelines?locationId=${locationQuery}`, fetchImpl),
    ghlGet(token, `/opportunities/search?location_id=${locationQuery}&q=${encoded}`, fetchImpl),
    ghlGet(token, `/products/?locationId=${locationQuery}`, fetchImpl),
    ghlGet(token, `/workflows/?locationId=${locationQuery}`, fetchImpl),
  ]);
  const contacts = parseContacts(contactPayload).filter((contact) => contactOwnsMarker(contact, marker));
  const pipelines = parsePipelines(pipelinePayload);
  const notesByContact: Record<string, string[]> = {};
  const tasksByContact: Record<string, string[]> = {};
  const appointmentsByContact: Record<string, string[]> = {};
  const callsByContact: Record<string, string[]> = {};
  await Promise.all(
    contacts.map(async (contact) => {
      const id = encodeURIComponent(contact.id);
      const [notes, tasks, appointments, conversations] = await Promise.all([
        ghlGet(token, `/contacts/${id}/notes`, fetchImpl),
        ghlGet(token, `/contacts/${id}/tasks`, fetchImpl),
        ghlGet(token, `/contacts/${id}/appointments`, fetchImpl),
        ghlGet(token, `/conversations/search?locationId=${locationQuery}&contactId=${id}`, fetchImpl),
      ]);
      notesByContact[contact.id] = parseNotes(notes);
      tasksByContact[contact.id] = parseTasks(tasks);
      appointmentsByContact[contact.id] = parseAppointments(appointments);
      const callNotes: string[] = [];
      for (const conversationId of parseConversationIds(conversations).slice(0, 3)) {
        const messages = await ghlGet(token, `/conversations/${encodeURIComponent(conversationId)}/messages`, fetchImpl);
        callNotes.push(...parseCallMessages(messages));
      }
      callsByContact[contact.id] = callNotes;
    }),
  );
  return {
    contacts,
    notesByContact,
    callsByContact,
    tasksByContact,
    appointmentsByContact,
    opportunities: parseOpportunities(opportunityPayload, pipelines).filter((deal) =>
      deal.name.toLowerCase().includes(marker.toLowerCase()),
    ),
    products: parseProducts(productPayload).filter((product) => product.name.toLowerCase().includes(marker.toLowerCase())),
    workflows: parseWorkflows(workflowPayload).filter((workflow) => workflow.name.toLowerCase().includes(marker.toLowerCase())),
  };
}
