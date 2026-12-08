/** Base64 for Whisper. Built in 32KiB chunks so String.fromCharCode stays within the argument limit. */
export function audioBase64(bytes: Uint8Array): string {
  let binary = "";
  const size = 0x8000;
  for (let index = 0; index < bytes.length; index += size) {
    const slice = bytes.subarray(index, Math.min(index + size, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.byteLength;
  }
  return out;
}

/** Aura 2 returns a ReadableStream from the binding. String chunks are encoded as bytes. */
export async function decodeAudio(result: unknown): Promise<Uint8Array | null> {
  if (result instanceof Uint8Array) return result.byteLength ? result : null;
  if (result instanceof ArrayBuffer) return decodeAudio(new Uint8Array(result));
  if (typeof ReadableStream !== "undefined" && result instanceof ReadableStream) {
    const reader = result.getReader();
    const encoder = new TextEncoder();
    const parts: Uint8Array[] = [];
    while (true) {
      const step = await reader.read();
      if (step.done) break;
      const value: unknown = step.value;
      if (value instanceof Uint8Array) parts.push(value);
      else if (value instanceof ArrayBuffer) parts.push(new Uint8Array(value));
      else if (typeof value === "string") parts.push(encoder.encode(value));
    }
    const bytes = concatBytes(parts);
    return bytes.byteLength ? bytes : null;
  }
  if (typeof result === "string" && result.length > 16) {
    try {
      const binary = atob(result);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return bytes.byteLength ? bytes : null;
    } catch {
      return null;
    }
  }
  if (result && typeof result === "object" && "audio" in result) {
    return decodeAudio((result as { audio: unknown }).audio);
  }
  return null;
}
