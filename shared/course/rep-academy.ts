/** LP7 & TFP Rep Academy curriculum. Answer indexes stay on the server. */

import academyData from "./rep-academy-data.json" with { type: "json" };

export const ACADEMY_PASS_MARK = 80;
export const ACADEMY_EXAM_SIZE = 25;
export const ACADEMY_SCORECARD_MAX = 24;
export const ACADEMY_SCORECARD_PASS = 20;
export const ACADEMY_SCORECARD_REVIEW = 15;

export type AcademyTrackId = "lp7" | "tfp" | "both";
export type AcademyCourseTrack = "shared" | "lp7" | "tfp";

export type AcademyQuizQuestion = {
  q: string;
  o: string[];
  a: number;
  e: string;
};

export type AcademyBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "tip"; text: string }
  | { type: "script"; title: string; lines: string[] }
  | { type: "dodont"; dos: string[]; donts: string[] }
  | { type: "drill"; title: string; body: string };

export type AcademyLesson = {
  id: string;
  courseId: string;
  title: string;
  mins: number;
  goal: string;
  blocks: AcademyBlock[];
  quiz: AcademyQuizQuestion[];
};

export type AcademyCourse = {
  id: string;
  track: AcademyCourseTrack;
  title: string;
  blurb: string;
  lessons: AcademyLesson[];
};

export type AcademyComingSoon = {
  id: string;
  track: AcademyCourseTrack;
  title: string;
  blurb: string;
};

export type AcademyExamQuestion = AcademyQuizQuestion & {
  id: string;
  lessonId: string;
  courseId: string;
};

type RawLesson = {
  id: string;
  title: string;
  mins: number;
  goal: string;
  blocks: unknown[];
  quiz: AcademyQuizQuestion[];
};

type RawCourse = {
  id: string;
  track: AcademyCourseTrack;
  title: string;
  blurb: string;
  modules: RawLesson[];
};

type RawAcademy = {
  academy: { title: string; subtitle: string; audience: string; pass_mark: number };
  courses: RawCourse[];
  exam_note: string;
  scorecard: string[];
};

const raw = academyData as RawAcademy;

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.flatMap((item) => (typeof item === "string" ? [item] : [])) : [];
}

function parseBlock(rawBlock: unknown): AcademyBlock {
  if (!Array.isArray(rawBlock) || typeof rawBlock[0] !== "string") {
    throw new Error("Rep Academy block is missing a type.");
  }
  const kind = rawBlock[0];
  if (kind === "p" || kind === "h" || kind === "tip") {
    return { type: kind, text: typeof rawBlock[1] === "string" ? rawBlock[1] : "" };
  }
  if (kind === "ul" || kind === "steps") {
    return { type: kind, items: asStringList(rawBlock[1]) };
  }
  if (kind === "table") {
    const headers = asStringList(rawBlock[1]);
    const rows = Array.isArray(rawBlock[2]) ? rawBlock[2].map((row) => asStringList(row)) : [];
    return { type: "table", headers, rows };
  }
  if (kind === "script") {
    return {
      type: "script",
      title: typeof rawBlock[1] === "string" ? rawBlock[1] : "Script",
      lines: asStringList(rawBlock[2]),
    };
  }
  if (kind === "dodont") {
    return { type: "dodont", dos: asStringList(rawBlock[1]), donts: asStringList(rawBlock[2]) };
  }
  if (kind === "drill") {
    return {
      type: "drill",
      title: typeof rawBlock[1] === "string" ? rawBlock[1] : "Drill",
      body: typeof rawBlock[2] === "string" ? rawBlock[2] : "",
    };
  }
  throw new Error(`Unknown Rep Academy block type: ${kind}`);
}

export const academyMeta = raw.academy;
export const academyExamNote = raw.exam_note;
export const academyScorecard = raw.scorecard;

export const academyCourses: AcademyCourse[] = raw.courses.map((course) => ({
  id: course.id,
  track: course.track,
  title: course.title,
  blurb: course.blurb,
  lessons: course.modules.map((lesson) => ({
    id: lesson.id,
    courseId: course.id,
    title: lesson.title,
    mins: lesson.mins,
    goal: lesson.goal,
    blocks: lesson.blocks.map(parseBlock),
    quiz: lesson.quiz,
  })),
}));

export const academyComingSoon: AcademyComingSoon[] = [
  {
    id: "L2",
    track: "lp7",
    title: "L2 · LP7 Client Accounts",
    blurb: "Coming soon. Offer details wait on Faye and April's confirmation — nothing here is invented.",
  },
  {
    id: "T2",
    track: "tfp",
    title: "T2 · TFP Coach Offer Knowledge",
    blurb: "Coming soon. Coach offer modules wait on Faye and April's confirmation — nothing here is invented.",
  },
];

export const ACADEMY_TRACKS: { id: AcademyTrackId; label: string }[] = [
  { id: "lp7", label: "LP7" },
  { id: "tfp", label: "TFP" },
  { id: "both", label: "LP7 + TFP" },
];

export function parseAcademyTrack(value: unknown): AcademyTrackId {
  return value === "lp7" || value === "tfp" || value === "both" ? value : "both";
}

export function courseVisibleOnTrack(course: { track: AcademyCourseTrack }, track: AcademyTrackId): boolean {
  if (course.track === "shared") return true;
  if (track === "both") return true;
  return course.track === track;
}

export function academyCoursesForTrack(track: AcademyTrackId): AcademyCourse[] {
  return academyCourses.filter((course) => courseVisibleOnTrack(course, track));
}

export function academyLessonsForTrack(track: AcademyTrackId): AcademyLesson[] {
  return academyCoursesForTrack(track).flatMap((course) => course.lessons);
}

export function getAcademyCourse(courseId: string): AcademyCourse | undefined {
  return academyCourses.find((course) => course.id === courseId);
}

export function getAcademyLesson(lessonId: string): AcademyLesson | undefined {
  for (const course of academyCourses) {
    const lesson = course.lessons.find((item) => item.id === lessonId);
    if (lesson) return lesson;
  }
  return undefined;
}

export function academyLessonCount(): number {
  return academyCourses.reduce((sum, course) => sum + course.lessons.length, 0);
}

export function academySlideId(lessonId: string): string {
  return `ra:${lessonId}`;
}

export function academyQuizModuleId(lessonId: string): string {
  return `ra-quiz:${lessonId}`;
}

export function academyExamModuleId(track: AcademyTrackId): string {
  return `ra-exam:${track}`;
}

export const ACADEMY_TRACK_STATE_ID = "ra-track";
export const ACADEMY_RESUME_STATE_ID = "ra-resume";
export const ACADEMY_SCORECARD_MODULE_ID = "ra-scorecard";

export function academyPassCount(total: number): number {
  return Math.ceil((ACADEMY_PASS_MARK / 100) * total);
}

export function academyPassed(score: number, total: number): boolean {
  return total > 0 && score / total >= ACADEMY_PASS_MARK / 100;
}

export type AcademyGrade = {
  score: number;
  total: number;
  passed: boolean;
  wrong: number[];
  explanations: { index: number; correct: boolean; answer: number; explanation: string }[];
};

export function gradeAcademyQuiz(questions: readonly AcademyQuizQuestion[], answers: readonly unknown[]): AcademyGrade {
  const wrong: number[] = [];
  const explanations = questions.map((question, index) => {
    const correct = answers[index] === question.a;
    if (!correct) wrong.push(index);
    return { index, correct, answer: question.a, explanation: question.e };
  });
  const score = questions.length - wrong.length;
  return { score, total: questions.length, passed: academyPassed(score, questions.length), wrong, explanations };
}

export function checkAcademyQuestion(question: AcademyQuizQuestion, choice: unknown) {
  const correct = choice === question.a;
  return { correct, answer: question.a, explanation: question.e };
}

export function examQuestionsForTrack(track: AcademyTrackId): AcademyExamQuestion[] {
  const lessons = academyLessonsForTrack(track);
  const picked: AcademyExamQuestion[] = [];
  const used = new Set<string>();
  const take = (lesson: AcademyLesson, questionIndex: number) => {
    const question = lesson.quiz[questionIndex];
    if (!question) return;
    const id = `${lesson.id}-q${questionIndex}`;
    if (used.has(id)) return;
    used.add(id);
    picked.push({ ...question, id, lessonId: lesson.id, courseId: lesson.courseId });
  };
  for (const lesson of lessons) take(lesson, 0);
  let extra = 1;
  while (picked.length < ACADEMY_EXAM_SIZE) {
    let added = false;
    for (const lesson of lessons) {
      if (picked.length >= ACADEMY_EXAM_SIZE) break;
      if (lesson.quiz[extra]) {
        take(lesson, extra);
        added = true;
      }
    }
    if (!added) break;
    extra += 1;
  }
  return picked.slice(0, ACADEMY_EXAM_SIZE);
}

export function blockSpeech(block: AcademyBlock): string {
  if (block.type === "p" || block.type === "h" || block.type === "tip") return block.text;
  if (block.type === "ul" || block.type === "steps") return block.items.join(". ");
  if (block.type === "table") {
    return [block.headers.join(", "), ...block.rows.map((row) => row.join(". "))].join(". ");
  }
  if (block.type === "script") return `${block.title}. ${block.lines.join(" ")}`;
  if (block.type === "dodont") return `Do: ${block.dos.join(". ")}. Don't: ${block.donts.join(". ")}.`;
  return `${block.title}. ${block.body}`;
}

export function academyLessonTranscript(lesson: AcademyLesson): string {
  return [`${lesson.title}.`, lesson.goal, ...lesson.blocks.map(blockSpeech)].filter(Boolean).join(" ");
}

export function academyNarrationChunks(text: string, max = 880): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (!current) {
      current = sentence;
      continue;
    }
    if (`${current} ${sentence}`.length <= max) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.flatMap((chunk) => {
    if (chunk.length <= max) return [chunk];
    const parts: string[] = [];
    for (let index = 0; index < chunk.length; index += max) parts.push(chunk.slice(index, index + max));
    return parts;
  });
}

export function academyLessonAudioUrl(lessonId: string, chunk: number): string {
  return `/api/academy/audio?lesson=${encodeURIComponent(lessonId)}&chunk=${chunk}`;
}

export type AcademyScorecardBand = "pass" | "review" | "retake";

export function scorecardBand(total: number, integrityFail: boolean): AcademyScorecardBand {
  if (integrityFail || total < ACADEMY_SCORECARD_REVIEW) return "retake";
  if (total < ACADEMY_SCORECARD_PASS) return "review";
  return "pass";
}

export function scorecardBandLabel(band: AcademyScorecardBand): string {
  if (band === "pass") return "Ready for live calls";
  if (band === "review") return "Keep drilling";
  return "Shadow a top agent";
}

export type AcademyQuizAttempt = {
  moduleId: string;
  score: number;
  total: number;
  passed: boolean;
  at: string;
  answers?: number[];
};

export type AcademyProgressState = {
  seen: ReadonlySet<string>;
  quizzes: readonly AcademyQuizAttempt[];
  track: AcademyTrackId;
  lastLessonId: string | null;
  scorecard: { scores: number[]; total: number; passed: boolean; integrityFail: boolean; mode: string; at: string } | null;
};

function bestAttempt(attempts: readonly AcademyQuizAttempt[], moduleId: string): AcademyQuizAttempt | null {
  let best: AcademyQuizAttempt | null = null;
  for (const row of attempts) {
    if (row.moduleId !== moduleId) continue;
    if (!best) {
      best = row;
      continue;
    }
    if (row.score > best.score) {
      best = row;
      continue;
    }
    if (row.score < best.score) continue;
    if (row.passed !== best.passed) {
      if (row.passed) best = row;
      continue;
    }
    if (row.at.localeCompare(best.at) > 0) best = row;
  }
  return best;
}

export function presentAcademy(state: AcademyProgressState) {
  const track = state.track;
  const courses = academyCoursesForTrack(track).map((course) => {
    const lessons = course.lessons.map((lesson) => {
      const seen = state.seen.has(academySlideId(lesson.id));
      const best = bestAttempt(state.quizzes, academyQuizModuleId(lesson.id));
      return {
        id: lesson.id,
        title: lesson.title,
        mins: lesson.mins,
        goal: lesson.goal,
        seen,
        quiz: {
          questions: lesson.quiz.map((question, index) => ({
            id: `${lesson.id}-q${index}`,
            prompt: question.q,
            choices: question.o,
          })),
          best: best?.score ?? null,
          total: lesson.quiz.length,
          passed: Boolean(best?.passed),
          attempts: state.quizzes.filter((row) => row.moduleId === academyQuizModuleId(lesson.id)).length,
        },
      };
    });
    const done = lessons.filter((lesson) => lesson.seen && lesson.quiz.passed).length;
    return {
      id: course.id,
      track: course.track,
      title: course.title,
      blurb: course.blurb,
      lessons,
      done,
      total: lessons.length,
    };
  });
  const comingSoon = academyComingSoon.filter((course) => courseVisibleOnTrack(course, track));
  const lessons = courses.flatMap((course) => course.lessons);
  const lessonsDone = lessons.filter((lesson) => lesson.seen && lesson.quiz.passed).length;
  const examQs = examQuestionsForTrack(track);
  const examBest = bestAttempt(state.quizzes, academyExamModuleId(track));
  const examUnlocked = lessons.length > 0 && lessonsDone === lessons.length;
  const next = lessons.find((lesson) => !lesson.seen || !lesson.quiz.passed) ?? null;
  return {
    academy: academyMeta,
    examNote: academyExamNote,
    passMark: ACADEMY_PASS_MARK,
    track,
    tracks: ACADEMY_TRACKS,
    courses,
    comingSoon,
    progress: {
      lessonsDone,
      lessonsTotal: lessons.length,
      percent: lessons.length === 0 ? 0 : Math.round((100 * lessonsDone) / lessons.length),
    },
    nextLesson: next
      ? {
          courseId: academyCourses.find((course) => course.lessons.some((lesson) => lesson.id === next.id))?.id ?? "",
          lessonId: next.id,
          title: next.title,
        }
      : null,
    lastLessonId: state.lastLessonId,
    exam: {
      unlocked: examUnlocked,
      size: examQs.length,
      passMark: ACADEMY_PASS_MARK,
      questions: examQs.map((question) => ({
        id: question.id,
        prompt: question.q,
        choices: question.o,
        lessonId: question.lessonId,
        courseId: question.courseId,
      })),
      best: examBest?.score ?? null,
      total: ACADEMY_EXAM_SIZE,
      passed: Boolean(examBest?.passed),
      attempts: state.quizzes.filter((row) => row.moduleId === academyExamModuleId(track)).length,
    },
    scorecard: {
      items: academyScorecard,
      max: ACADEMY_SCORECARD_MAX,
      pass: ACADEMY_SCORECARD_PASS,
      review: ACADEMY_SCORECARD_REVIEW,
      last: state.scorecard,
    },
  };
}

export function presentAcademyLesson(lessonId: string, state: AcademyProgressState) {
  const lesson = getAcademyLesson(lessonId);
  if (!lesson) return null;
  const course = getAcademyCourse(lesson.courseId);
  if (!course) return null;
  const transcript = academyLessonTranscript(lesson);
  const chunks = academyNarrationChunks(transcript);
  const best = bestAttempt(state.quizzes, academyQuizModuleId(lesson.id));
  return {
    course: { id: course.id, title: course.title, track: course.track },
    lesson: {
      id: lesson.id,
      title: lesson.title,
      mins: lesson.mins,
      goal: lesson.goal,
      blocks: lesson.blocks,
      seen: state.seen.has(academySlideId(lesson.id)),
      transcript,
      audioChunks: chunks.map((_, index) => academyLessonAudioUrl(lesson.id, index)),
    },
    quiz: {
      questions: lesson.quiz.map((question, index) => ({
        id: `${lesson.id}-q${index}`,
        prompt: question.q,
        choices: question.o,
      })),
      best: best?.score ?? null,
      total: lesson.quiz.length,
      passed: Boolean(best?.passed),
      passMark: ACADEMY_PASS_MARK,
    },
    siblings: course.lessons.map((item) => item.id),
  };
}

export function academyNarrationText(lessonId: string, chunk: number): string | null {
  const lesson = getAcademyLesson(lessonId);
  if (!lesson) return null;
  const chunks = academyNarrationChunks(academyLessonTranscript(lesson));
  return chunks[chunk] ?? null;
}
