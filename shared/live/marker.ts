const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function makeMarker(traineeId: string): string {
  const slug = traineeId.replace(/[^a-z0-9]/gi, "").slice(0, 4).toLowerCase() || "user";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let tail = "";
  for (const byte of bytes) tail += ALPHABET[byte % ALPHABET.length];
  return `trn-${slug}-${tail}`;
}

export function isMarker(value: string): boolean {
  return /^trn-[a-z0-9]{4}-[a-z0-9]{4}$/.test(value);
}
