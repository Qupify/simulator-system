import { itemStatus, type ItemStatus } from "../progress/rules.ts";
import { courseModules, getCourseModule, type CourseModule } from "./modules.ts";

export type CourseQuizGrade = {
  score: number;
  total: number;
  passed: boolean;
  wrong: number[];
};

/** Score choices the trainee sent. Missing or out-of-range answers are wrong. The route never trusts a client score. */
export function gradeCourseQuiz(module: CourseModule, answers: readonly unknown[]): CourseQuizGrade {
  const wrong: number[] = [];
  module.quiz.forEach((question, index) => {
    if (answers[index] !== question.answer) wrong.push(index);
  });
  const score = module.quiz.length - wrong.length;
  return { score, total: module.quiz.length, passed: score >= module.passCorrect, wrong };
}

export function lessonSeenStatus(slideIds: readonly string[], seen: ReadonlySet<string>): ItemStatus {
  const started = slideIds.some((id) => seen.has(id));
  const completed = slideIds.length > 0 && slideIds.every((id) => seen.has(id));
  return itemStatus(completed, started);
}

export type CoursePiece = {
  id: string;
  moduleId: string;
  title: string;
  kind: "Lesson" | "Quiz";
  status: ItemStatus;
  bestScore: number | null;
  attempts: number;
  lastAt: string | null;
};

export function coursePieces(
  seen: ReadonlySet<string>,
  quizzes: readonly { moduleId: string; score: number; total: number; at: string }[],
): CoursePiece[] {
  const pieces: CoursePiece[] = [];
  for (const module of courseModules) {
    for (const lesson of module.lessons) {
      pieces.push({
        id: lesson.id,
        moduleId: module.id,
        title: lesson.title,
        kind: "Lesson",
        status: lessonSeenStatus(lesson.slides.map((slide) => slide.id), seen),
        bestScore: null,
        attempts: lesson.slides.filter((slide) => seen.has(slide.id)).length,
        lastAt: null,
      });
    }
    const attempts = quizzes.filter((row) => row.moduleId === module.id);
    const best = attempts.reduce((max, row) => Math.max(max, row.score), -1);
    pieces.push({
      id: `${module.id}-quiz`,
      moduleId: module.id,
      title: `${module.title} assessment`,
      kind: "Quiz",
      status: itemStatus(attempts.some((row) => row.score >= module.passCorrect), attempts.length > 0),
      bestScore: best < 0 ? null : best,
      attempts: attempts.length,
      lastAt: attempts.map((row) => row.at).sort().at(-1) ?? null,
    });
  }
  return pieces;
}

export type PublicCourse = ReturnType<typeof presentCourse>;

export function presentCourse(seen: ReadonlySet<string>, quizzes: readonly { moduleId: string; score: number; at: string }[]) {
  return {
    modules: courseModules.map((module) => {
      const attempts = quizzes.filter((row) => row.moduleId === module.id);
      const best = attempts.reduce((max, row) => Math.max(max, row.score), -1);
      return {
        id: module.id,
        title: module.title,
        subtitle: module.subtitle,
        summary: module.summary,
        minutes: module.minutes,
        passCorrect: module.passCorrect,
        quizIntro: module.quizIntro,
        quizNarration: module.quizNarration.map((clip) => ({
          id: clip.id,
          transcript: clip.transcript,
          audio: clip.audio ? `/course/audio/${clip.id}.mp3` : null,
        })),
        quiz: {
          questions: module.quiz.map((question) => ({
            id: question.id,
            prompt: question.prompt,
            choices: question.choices,
            reviewSlideId: question.reviewSlideId,
          })),
          best: best < 0 ? null : best,
          passed: attempts.some((row) => row.score >= module.passCorrect),
          attempts: attempts.length,
        },
        lessons: module.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          minutes: lesson.minutes,
          summary: lesson.summary,
          scenarioId: lesson.scenarioId ?? null,
          status: lessonSeenStatus(lesson.slides.map((slide) => slide.id), seen),
          slides: lesson.slides.map((slide) => ({
            id: slide.id,
            title: slide.title,
            transcript: slide.transcript,
            audio: slide.audio ? `/course/audio/${slide.id}.mp3` : null,
            blocks: slide.blocks,
            seen: seen.has(slide.id),
          })),
        })),
      };
    }),
  };
}

export function quizModuleOrNull(moduleId: string): CourseModule | undefined {
  return getCourseModule(moduleId);
}
