import { getCourseModule } from "./modules.ts";

export const COURSE_AUDIO_CACHE_VERSION = "1";
export const COURSE_VOICE = "@cf/deepgram/aura-2-en:asteria";

/** Narration text comes only from the module's stored speaker notes. */
export function courseNarrationText(moduleId: string, screenId: string): string | null {
  const module = getCourseModule(moduleId);
  if (!module || module.audio !== "tts") return null;
  const slide = module.lessons.flatMap((lesson) => lesson.slides).find((item) => item.id === screenId);
  const text = slide?.transcript.trim() ?? "";
  return text ? text.slice(0, 900) : null;
}

/** Cache key follows the spoken words, voice, and version. Client text is never part of the key. */
export async function courseAudioCacheKey(requestUrl: string, text: string, voice: string): Promise<string> {
  const url = new URL(requestUrl);
  url.searchParams.delete("v");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${COURSE_AUDIO_CACHE_VERSION}\n${voice}\n${text}`));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 12);
  url.searchParams.set("v", `${COURSE_AUDIO_CACHE_VERSION}-${hex}`);
  return url.toString();
}
