import { emptyPracticeProgress, type PracticeProgress } from "../../shared/live/practice.ts";

const PREFIX = "lp7-live-practice:";

export function practiceStorageKey(missionId: string): string {
  return `${PREFIX}${missionId}`;
}

export function readPracticeProgress(missionId: string): PracticeProgress {
  try {
    const raw = localStorage.getItem(practiceStorageKey(missionId));
    if (!raw) return emptyPracticeProgress();
    const parsed = JSON.parse(raw) as Partial<PracticeProgress>;
    const base = emptyPracticeProgress(typeof parsed.startedAt === "number" ? parsed.startedAt : Date.now());
    return {
      ...base,
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter((item) => typeof item === "string") : [],
      hits: typeof parsed.hits === "number" ? parsed.hits : 0,
      misses: typeof parsed.misses === "number" ? parsed.misses : 0,
      streak: typeof parsed.streak === "number" ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
      xp: typeof parsed.xp === "number" ? parsed.xp : 0,
      copied: Array.isArray(parsed.copied) ? parsed.copied.filter((item) => typeof item === "string") : [],
      microPassed: parsed.microPassed === true,
      readinessChoice: typeof parsed.readinessChoice === "number" ? parsed.readinessChoice : null,
    };
  } catch {
    return emptyPracticeProgress();
  }
}

export function writePracticeProgress(missionId: string, progress: PracticeProgress): void {
  try {
    localStorage.setItem(practiceStorageKey(missionId), JSON.stringify(progress));
  } catch {
    /* private mode can refuse storage */
  }
}

export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
