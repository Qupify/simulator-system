export const QUIZ_PASS_PERCENT = 70;

export type ItemStatus = "not_started" | "in_progress" | "completed";

export type ProgressBadge = "Not started" | "In progress" | "Finished";

export const FINISHED_DEFINITION =
  "A trainee has finished the floor when every lesson is complete, every module quiz is at least 70%, every call scenario has a scored session, every Harbor Studio mission is complete, and every Live GHL mission open to their role is passed. Sales Agents are scored on Contacts, Conversations, Calendars, Opportunities, Payments, and Calling. Admins are scored on every Live GHL area. A tutorial module is finished when all of its lessons are complete and its quiz is at least 70%.";

export function itemStatus(completed: boolean, started: boolean): ItemStatus {
  if (completed) return "completed";
  if (started) return "in_progress";
  return "not_started";
}

export function quizStatus(bestPercent: number | null): ItemStatus {
  if (bestPercent === null) return "not_started";
  if (bestPercent >= QUIZ_PASS_PERCENT) return "completed";
  return "in_progress";
}

export function moduleStatus(lessonStatuses: ItemStatus[], quiz: ItemStatus): ItemStatus {
  if (lessonStatuses.length > 0 && lessonStatuses.every((status) => status === "completed") && quiz === "completed") {
    return "completed";
  }
  if (lessonStatuses.every((status) => status === "not_started") && quiz === "not_started") return "not_started";
  return "in_progress";
}

export function summarize(statuses: ItemStatus[]): {
  done: number;
  total: number;
  percent: number;
  badge: ProgressBadge;
} {
  const total = statuses.length;
  const done = statuses.filter((status) => status === "completed").length;
  const percent = total === 0 ? 0 : Math.round((100 * done) / total);
  let badge: ProgressBadge = "Not started";
  if (total > 0 && done === total) badge = "Finished";
  else if (statuses.some((status) => status !== "not_started")) badge = "In progress";
  return { done, total, percent, badge };
}

export function csvCell(value: string | number | null): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows: (string | number | null)[][]): string {
  return rows.map((row) => row.map((cell) => csvCell(cell)).join(",")).join("\n");
}
