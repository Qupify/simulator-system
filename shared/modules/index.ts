import type { Lesson, Module } from "../types.ts";
import { calendars } from "./calendars.ts";
import { calling } from "./calling.ts";
import { contacts } from "./contacts.ts";
import { conversations } from "./conversations.ts";
import { followUp } from "./follow-up.ts";
import { funnels } from "./funnels.ts";
import { pipelines } from "./pipelines.ts";
import { subAccounts } from "./sub-accounts.ts";
import { workflows } from "./workflows.ts";

/** Append a module here after you add its file. Keep ids stable once people have progress. */
export const modules: Module[] = [
  subAccounts,
  contacts,
  conversations,
  pipelines,
  calendars,
  calling,
  workflows,
  funnels,
  followUp,
];

export function getModule(id: string): Module | undefined {
  return modules.find((module) => module.id === id);
}

export function findLesson(
  lessonId: string,
): { module: Module; lesson: Lesson; index: number } | undefined {
  for (const module of modules) {
    const index = module.lessons.findIndex((lesson) => lesson.id === lessonId);
    if (index >= 0) {
      const lesson = module.lessons[index];
      if (lesson) return { module, lesson, index };
    }
  }
  return undefined;
}

export function lessonCount(): number {
  return modules.reduce((total, module) => total + module.lessons.length, 0);
}
