export type AccessResult = "ok" | "missing" | "invalid";

function equalDigest(left: ArrayBuffer, right: ArrayBuffer): boolean {
  const subtle = crypto.subtle as SubtleCrypto & {
    timingSafeEqual?: (a: ArrayBuffer, b: ArrayBuffer) => boolean;
  };
  if (typeof subtle.timingSafeEqual === "function") {
    return subtle.timingSafeEqual(left, right);
  }
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return mismatch === 0;
}

async function hashesEqual(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  return equalDigest(left, right);
}

/** Manager view stays locked when the secret is missing or the code does not match. */
export async function managerCodeMatches(provided: unknown, expected: string | undefined): Promise<boolean> {
  const code = typeof expected === "string" ? expected.trim() : "";
  if (!code || typeof provided !== "string" || provided.trim().length === 0) return false;
  return hashesEqual(provided.trim(), code);
}

/** Empty or missing team code leaves the floor open. A set code must match. */
export async function accessGranted(
  provided: unknown,
  expected: string | undefined,
): Promise<AccessResult> {
  const code = typeof expected === "string" ? expected.trim() : "";
  if (!code) return "ok";
  if (typeof provided !== "string" || provided.trim().length === 0) return "missing";
  return (await hashesEqual(provided.trim(), code)) ? "ok" : "invalid";
}
