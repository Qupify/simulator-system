export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function dbFailure(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("no such table")) {
    throw new HttpError(503, "The database is not ready. Apply the D1 migrations and reload.");
  }
  throw error instanceof Error ? error : new Error(message);
}

export async function readObject(request: Request, max = 20_000): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > max) throw new HttpError(413, "That request is too large.");
  if (!text.trim()) return {};
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, "That body wasn't valid JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Send a JSON object.");
  }
  return value as Record<string, unknown>;
}

export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 40) return null;
  if (!/^[\p{L}][\p{L}\p{M}'’.\- ]+$/u.test(name)) return null;
  return name;
}
