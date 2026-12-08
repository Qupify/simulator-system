export const SPEECH_RMS = 0.045;
export const BARGE_RMS = 0.09;
export const SILENCE_MS = 700;

export type VadState = { speaking: boolean; quietSince: number };

export function vadStep(
  state: VadState,
  rms: number,
  now: number,
  threshold = SPEECH_RMS,
): { state: VadState; event: "start" | "end" | null } {
  if (rms >= threshold) {
    const event = state.speaking ? null : "start";
    return { state: { speaking: true, quietSince: 0 }, event };
  }
  if (!state.speaking) return { state, event: null };
  const quietSince = state.quietSince || now;
  if (now - quietSince >= SILENCE_MS) {
    return { state: { speaking: false, quietSince: 0 }, event: "end" };
  }
  return { state: { speaking: true, quietSince }, event: null };
}

/** Pull finished sentences out of a streaming buffer so speech can start early. */
export function takeSentences(buffer: string): { ready: string[]; rest: string } {
  const ready: string[] = [];
  let rest = buffer;
  while (rest.length > 0) {
    const match = rest.match(/^([\s\S]*?[.!?])(?:\s+|$)/);
    if (!match) break;
    const sentence = match[1]?.trim() ?? "";
    if (sentence.length < 2) break;
    ready.push(sentence);
    rest = rest.slice(match[0].length);
  }
  if (ready.length === 0 && rest.length > 140) {
    const cut = rest.lastIndexOf(" ", 110);
    if (cut > 40) {
      ready.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trimStart();
    }
  }
  return { ready, rest };
}
