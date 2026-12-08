import type { LiveContact, LiveOpportunity, LiveProduct } from "./types.ts";

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function listFrom(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) return payload;
  const body = record(payload);
  if (!body) return [];
  for (const key of keys) {
    const value = body[key];
    if (Array.isArray(value)) return value;
  }
  return [];
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function tagsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((tag) => (typeof tag === "string" ? tag : record(tag)?.name))
    .filter((tag): tag is string => typeof tag === "string" && tag.trim().length > 0);
}

function customText(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .map((field) => {
      const item = record(field);
      if (!item) return "";
      const fieldValue = item.value ?? item.fieldValue ?? item.field_value;
      return typeof fieldValue === "string" ? fieldValue : "";
    })
    .filter(Boolean)
    .join(" ");
}

export function parseContacts(payload: unknown): LiveContact[] {
  return listFrom(payload, ["contacts", "data"]).flatMap((entry) => {
    const item = record(entry);
    if (!item || typeof item.id !== "string") return [];
    const first = text(item.firstName ?? item.first_name);
    const last = text(item.lastName ?? item.last_name);
    const name = text(item.name) || [first, last].filter(Boolean).join(" ");
    return [
      {
        id: item.id,
        name,
        email: text(item.email),
        phone: text(item.phone),
        tags: tagsOf(item.tags),
        company: text(item.companyName ?? item.company_name ?? item.company),
        customText: customText(item.customFields ?? item.custom_fields),
      },
    ];
  });
}

export function parseNotes(payload: unknown): string[] {
  return listFrom(payload, ["notes", "data"]).flatMap((entry) => {
    const item = record(entry);
    const body = text(item?.body ?? item?.note ?? (typeof entry === "string" ? entry : ""));
    return body ? [body] : [];
  });
}

export function parseTasks(payload: unknown): string[] {
  return listFrom(payload, ["tasks", "data"]).flatMap((entry) => {
    const item = record(entry);
    const title = text(item?.title ?? item?.body);
    return title ? [title] : [];
  });
}

export function parseAppointments(payload: unknown): string[] {
  return listFrom(payload, ["events", "appointments", "data"]).flatMap((entry) => {
    const item = record(entry);
    const title = text(item?.title ?? item?.name ?? item?.appointmentStatus ?? "appointment");
    return title ? [title] : [];
  });
}

export type PipelineMap = { id: string; name: string; stages: { id: string; name: string }[] };

export function parsePipelines(payload: unknown): PipelineMap[] {
  return listFrom(payload, ["pipelines", "data"]).flatMap((entry) => {
    const item = record(entry);
    if (!item || typeof item.id !== "string") return [];
    const stages = listFrom(item.stages ?? item.pipelineStages, []).flatMap((stage) => {
      const row = record(stage);
      if (!row || typeof row.id !== "string") return [];
      return [{ id: row.id, name: text(row.name) }];
    });
    return [{ id: item.id, name: text(item.name), stages }];
  });
}

export function parseOpportunities(payload: unknown, pipelines: PipelineMap[]): LiveOpportunity[] {
  return listFrom(payload, ["opportunities", "data"]).flatMap((entry) => {
    const item = record(entry);
    if (!item) return [];
    const pipelineId = text(item.pipelineId ?? item.pipeline_id);
    const stageId = text(item.pipelineStageId ?? item.pipeline_stage_id);
    const pipeline = pipelines.find((item) => item.id === pipelineId);
    const stage = pipeline?.stages.find((item) => item.id === stageId);
    const rawValue = item.monetaryValue ?? item.monetary_value ?? item.value;
    const value = typeof rawValue === "number" && Number.isFinite(rawValue) ? rawValue : null;
    return [
      {
        name: text(item.name),
        pipeline: text(item.pipelineName) || pipeline?.name || "",
        stage: text(item.pipelineStageName) || stage?.name || "",
        value,
      },
    ];
  });
}

export function parseProducts(payload: unknown): LiveProduct[] {
  return listFrom(payload, ["products", "data"]).flatMap((entry) => {
    const item = record(entry);
    if (!item) return [];
    const raw = item.price ?? item.amount ?? record(item.prices);
    let price: number | null = null;
    if (typeof raw === "number" && Number.isFinite(raw)) price = raw;
    if (Array.isArray(item.prices) && item.prices[0] && typeof record(item.prices[0])?.amount === "number") {
      price = record(item.prices[0])?.amount as number;
    }
    return [{ name: text(item.name), price }];
  });
}

export function parseConversationIds(payload: unknown): string[] {
  return listFrom(payload, ["conversations", "data"]).flatMap((entry) => {
    const item = record(entry);
    const id = text(item?.id);
    return id ? [id] : [];
  });
}

function isCallType(value: unknown): boolean {
  if (typeof value === "number") return false;
  const label = text(value).toLowerCase().replace(/[_-]+/g, " ");
  return label === "call" || label === "type call" || label.includes("call");
}

export function parseCallMessages(payload: unknown): string[] {
  const body = record(payload);
  const nested = body ? record(body.messages) : null;
  const rows = nested ? listFrom(nested, ["messages", "data"]) : listFrom(payload, ["messages", "data"]);
  return rows.flatMap((entry) => {
    const item = record(entry);
    if (!item) return [];
    const kind = item.messageType ?? item.type ?? item.message_type;
    if (!isCallType(kind)) return [];
    const detail = text(item.body ?? item.subject ?? item.altId ?? item.alt_id) || "call";
    return [detail];
  });
}

export function parseWorkflows(payload: unknown): { name: string }[] {
  return listFrom(payload, ["workflows", "data"]).flatMap((entry) => {
    const item = record(entry);
    const name = text(item?.name);
    return name ? [{ name }] : [];
  });
}
