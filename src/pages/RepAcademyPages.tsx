import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.ts";
import { useAcademyNarration } from "../course/academy-narration.ts";
import { ErrorNote, Loading } from "../ui.tsx";
import { img } from "../../shared/course/copy.ts";
import "../course/course-deck.css";

type TrackId = "lp7" | "tfp" | "both";

type QuizQuestion = { id: string; prompt: string; choices: string[] };

type AcademyLessonSummary = {
  id: string;
  title: string;
  mins: number;
  goal: string;
  day: number | null;
  seen: boolean;
  quiz: { questions: QuizQuestion[]; best: number | null; total: number; passed: boolean; attempts: number };
};

type CourseExamSummary = {
  courseId: string;
  unlocked: boolean;
  size: number;
  passMark: number;
  note: string;
  questions: QuizQuestion[];
  best: number | null;
  total: number;
  passed: boolean;
  attempts: number;
};

type AcademyCourseSummary = {
  id: string;
  track: string;
  title: string;
  blurb: string;
  intro: { heading: string; lead: string; who?: string; pass: string[]; days?: Record<string, string>; steps?: string[] } | null;
  lessons: AcademyLessonSummary[];
  done: number;
  total: number;
  exam: CourseExamSummary | null;
  practice: { calls: { id: string; objection: string; turns: number; done: boolean }[]; done: number; total: number } | null;
  scorecard:
    | {
        items: string[];
        bands: string[][];
        automaticFail: string;
        automaticFailLabel: string;
        max: number;
        pass: number;
        review: number;
        last: { scores: number[]; total: number; passed: boolean; integrityFail: boolean; mode: string; at: string } | null;
      }
    | {
        note: string;
        gap: string;
        automaticFailLabel: string;
        calls: { id: string; title: string; items: string[] }[];
        last: { heard: boolean[]; total: number; passed: boolean; integrityFail: boolean; at: string } | null;
      }
    | null;
};

type AcademyHome = {
  academy: { title: string; subtitle: string; audience: string; pass_mark: number };
  examNote: string;
  passMark: number;
  track: TrackId;
  tracks: { id: TrackId; label: string }[];
  courses: AcademyCourseSummary[];
  comingSoon: { id: string; track: string; title: string; blurb: string }[];
  progress: { lessonsDone: number; lessonsTotal: number; percent: number };
  nextLesson: { courseId: string; lessonId: string; title: string } | null;
  exam: {
    unlocked: boolean;
    size: number;
    passMark: number;
    questions: QuizQuestion[];
    best: number | null;
    total: number;
    passed: boolean;
    attempts: number;
  };
  scorecard: {
    items: string[];
    max: number;
    pass: number;
    review: number;
    last: { scores: number[]; total: number; passed: boolean; integrityFail: boolean; mode: string; at: string } | null;
  };
};

type AcademyBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "tip"; text: string }
  | { type: "gap"; text: string }
  | { type: "script"; title: string; lines: Array<string | { note: string }> }
  | { type: "obj"; title: string; means: string; steps: { label: string; say: string }[]; rule: string }
  | { type: "dodont"; dos: string[]; donts: string[] }
  | { type: "drill"; title: string; body: string };

type LessonPayload = {
  course: { id: string; title: string; track: string };
  lesson: {
    id: string;
    title: string;
    mins: number;
    goal: string;
    blocks: AcademyBlock[];
    seen: boolean;
    transcript: string;
    audioChunks: string[];
  };
  quiz: { questions: QuizQuestion[]; best: number | null; total: number; passed: boolean; passMark: number };
  siblings: string[];
};

const LOCAL_KEY = "lp7-rep-academy";

function readLocal(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function writeLocal(patch: Record<string, unknown>) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...readLocal(), ...patch }));
}

function AcademyChrome({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="lp7-course course-hub academy-shell" data-testid="rep-academy">
      <header className="deck-top">
        <img className="logo" src={img("logo")} alt="LP7" />
        <div className="ttl">
          LP7 & TFP REP ACADEMY
          <b>{title}</b>
        </div>
        <Link className="btn small" to="/course">
          Course hub
        </Link>
      </header>
      <main className="deck-stage">
        <div className="screen">{children}</div>
      </main>
    </div>
  );
}

function TrackSwitcher({
  track,
  tracks,
  onChange,
}: {
  track: TrackId;
  tracks: { id: TrackId; label: string }[];
  onChange: (track: TrackId) => void;
}) {
  return (
    <div className="academy-tracks" role="tablist" aria-label="Rep Academy track">
      {tracks.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          className={`btn small${track === item.id ? " gold" : ""}`}
          aria-selected={track === item.id}
          data-testid={`track-${item.id}`}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function RepAcademyHome() {
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const payload = await api<AcademyHome>("/api/academy");
    setData(payload);
    writeLocal({ track: payload.track });
  }

  useEffect(() => {
    load().catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the Rep Academy."));
  }, []);

  async function switchTrack(track: TrackId) {
    try {
      const payload = await api<AcademyHome>("/api/academy/track", { method: "POST", body: JSON.stringify({ track }) });
      setData(payload);
      writeLocal({ track });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not switch tracks.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the Rep Academy…" />;

  return (
    <AcademyChrome title={data.academy.title}>
      <div className="kicker">{data.academy.subtitle}</div>
      <h1 className="title">Rep Academy Tracks (F1–T3)</h1>
      <p className="lead">{data.academy.audience}. Pass mark {data.passMark}%.</p>
      <TrackSwitcher track={data.track} tracks={data.tracks} onChange={(track) => void switchTrack(track)} />
      <div className="academy-progress card">
        <strong>
          {data.progress.lessonsDone} of {data.progress.lessonsTotal} lessons complete
        </strong>
        <div className="deck-progress academy-bar">
          <i style={{ width: `${data.progress.percent}%` }} />
        </div>
        {data.nextLesson ? (
          <Link className="btn gold" to={`/course/academy/${data.nextLesson.courseId}/${data.nextLesson.lessonId}`} data-testid="academy-next">
            Next lesson: {data.nextLesson.title} →
          </Link>
        ) : (
          <p>All lessons on this track are complete. Take the Final Exam and the Role-Play Certification Scorecard.</p>
        )}
      </div>
      <div className="hub-grid">
        {data.courses.map((course) => (
          <Link key={course.id} className="hub-card" to={`/course/academy/${course.id}`} data-testid={`academy-course-${course.id}`}>
            <span className="hub-num">{course.track === "shared" ? "Shared" : course.track.toUpperCase()}</span>
            <h2>{course.title}</h2>
            <p>{course.blurb}</p>
            <small>
              {course.done} of {course.total} lessons
            </small>
            <span className="btn gold small">{course.done > 0 ? "Resume" : "Start"} →</span>
          </Link>
        ))}
        {data.comingSoon.map((course) => (
          <article key={course.id} className="hub-card academy-soon" data-testid={`academy-course-${course.id}`}>
            <span className="hub-num">Coming soon</span>
            <h2>{course.title}</h2>
            <p>{course.blurb}</p>
          </article>
        ))}
      </div>
      <div className="academy-certs">
        <Link className="hub-card" to="/course/academy/exam" data-testid="academy-exam-card">
          <span className="hub-num">Certification</span>
          <h2>25-question Final Exam</h2>
          <p>{data.examNote}</p>
          <small>
            {data.exam.unlocked ? "Unlocked" : `Locked · ${data.progress.lessonsDone}/${data.progress.lessonsTotal} lessons`}
            {data.exam.best === null ? "" : ` · best ${data.exam.best}/${data.exam.total}`}
            {data.exam.passed ? " · passed" : ""}
          </small>
          <span className="btn gold small">{data.exam.unlocked ? "Take exam →" : "View gate →"}</span>
        </Link>
        <Link className="hub-card" to="/course/academy/scorecard" data-testid="academy-scorecard-card">
          <span className="hub-num">Certification</span>
          <h2>Role-Play Scorecard</h2>
          <p>Eight criteria, 24 points. Pass with 20 or more. Trainer or self-check mode.</p>
          <small>
            {data.scorecard.last ? `Last score ${data.scorecard.last.total}/24` : "Not scored yet"}
            {data.scorecard.last?.passed ? " · passed" : ""}
          </small>
          <span className="btn gold small">Open scorecard →</span>
        </Link>
      </div>
    </AcademyChrome>
  );
}

export function RepAcademyCourse() {
  const { courseId } = useParams();
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the course."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the course…" />;
  const course = data.courses.find((item) => item.id === courseId);
  if (!course) {
    const soon = data.comingSoon.find((item) => item.id === courseId);
    if (soon) {
      return (
        <AcademyChrome title={soon.title}>
          <h1 className="title">{soon.title}</h1>
          <p className="lead">{soon.blurb}</p>
          <Link className="btn" to="/course/academy">
            Back to tracks
          </Link>
        </AcademyChrome>
      );
    }
    return <ErrorNote message="That course is not on this track." />;
  }
  return (
    <AcademyChrome title={course.title}>
      <div className="kicker">{course.track === "shared" ? "Shared" : course.track.toUpperCase()}</div>
      <h1 className="title">{course.title}</h1>
      <p className="lead">{course.blurb}</p>
      {course.intro ? (
        <div className="card academy-intro" data-testid={`academy-intro-${course.id}`}>
          <h2>{course.intro.heading}</h2>
          <p>{course.intro.lead}</p>
          {course.intro.who ? <p>{course.intro.who}</p> : null}
          {course.intro.steps ? (
            <ol className="academy-steps">
              {course.intro.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : null}
          <h3>How you pass</h3>
          <ol className="academy-steps">
            {course.intro.pass.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}
      <ol className="academy-lesson-list">
        {course.lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link to={`/course/academy/${course.id}/${lesson.id}`} data-testid={`academy-lesson-link-${lesson.id}`}>
              <strong>{lesson.title}</strong>
              <span>
                {lesson.day ? `Day ${lesson.day} · ` : ""}
                {lesson.mins} min · {lesson.seen ? "Opened" : "Not started"}
                {lesson.quiz.passed ? " · quiz passed" : lesson.quiz.best === null ? "" : ` · quiz ${lesson.quiz.best}/${lesson.quiz.total}`}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {course.id === "F4" ? (
        <div className="academy-certs">
          <Link className="hub-card" to="/practice/nepq-objection-drill" data-testid="f4-practice-roleplay">
            <span className="hub-num">Role-Play</span>
            <h2>Practice in Role-Play</h2>
            <p>Open the NEPQ Objection Handling drill. Pick one of the nine objections, draw a random one, or run a multi-objection call in Chat or Call mode.</p>
            <span className="btn gold small">Practice in Role-Play →</span>
          </Link>
        </div>
      ) : null}
      {course.practice ? (
        <div className="academy-certs">
          <Link className="hub-card" to={`/course/academy/${course.id}/practice`} data-testid={`academy-practice-${course.id}`}>
            <span className="hub-num">Practice</span>
            <h2>Practice calls</h2>
            <p>Play through all nine branching objection calls. Choose the next line, then hear the prospect's reply.</p>
            <small>
              {course.practice.done} of {course.practice.total} calls complete
            </small>
            <span className="btn gold small">Open practice calls →</span>
          </Link>
        </div>
      ) : null}
      {course.exam ? (
        <div className="academy-certs">
          <Link className="hub-card" to={`/course/academy/${course.id}/exam`} data-testid={`academy-course-exam-${course.id}`}>
            <span className="hub-num">Course exam</span>
            <h2>{course.exam.size}-question Final Exam</h2>
            <p>{course.exam.note}</p>
            <small>
              {course.exam.unlocked ? "Unlocked" : `Locked · ${course.done}/${course.total} lessons`}
              {course.exam.best === null ? "" : ` · best ${course.exam.best}/${course.exam.total}`}
              {course.exam.passed ? " · passed" : ""}
            </small>
            <span className="btn gold small">{course.exam.unlocked ? "Take exam →" : "View gate →"}</span>
          </Link>
          {course.scorecard ? (
            <Link className="hub-card" to={`/course/academy/${course.id}/scorecard`} data-testid={`academy-course-scorecard-${course.id}`}>
              <span className="hub-num">Scorecard</span>
              <h2>{course.id === "L1" ? "Mock Call Scorecard" : "Role-Play Scorecard"}</h2>
              <p>
                {course.id === "L1"
                  ? "Score one mock call of each type: Welcome, Reminder, and Ticket."
                  : "Eight items, 24 points. Pass with 20 or more. Invented urgency is an automatic fail."}
              </p>
              <span className="btn gold small">Open scorecard →</span>
            </Link>
          ) : null}
        </div>
      ) : null}
      <Link className="btn" to="/course/academy">
        Back to tracks
      </Link>
    </AcademyChrome>
  );
}

function BlockView({ block }: { block: AcademyBlock }) {
  const [copied, setCopied] = useState(false);
  if (block.type === "p") return <p>{block.text}</p>;
  if (block.type === "h") return <h2 className="subh">{block.text}</h2>;
  if (block.type === "tip")
    return (
      <aside className="academy-tip">
        <strong>Tip</strong>
        <p>{block.text}</p>
      </aside>
    );
  if (block.type === "gap")
    return (
      <aside className="academy-gap" data-testid="academy-gap">
        <strong>To be confirmed</strong>
        <p>{block.text}</p>
      </aside>
    );
  if (block.type === "ul")
    return (
      <ul className="academy-ul">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  if (block.type === "steps")
    return (
      <ol className="academy-steps">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  if (block.type === "table")
    return (
      <div className="table-wrap">
        <table className="deck-table">
          <thead>
            <tr>
              {block.headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if (block.type === "script") {
    const text = block.lines.map((line) => (typeof line === "string" ? line : line.note)).join("\n");
    return (
      <figure className="academy-script">
        <figcaption>{block.title}</figcaption>
        {block.lines.map((line, index) =>
          typeof line === "string" ? (
            <p key={`${index}-${line}`}>{line}</p>
          ) : (
            <p key={`${index}-${line.note}`} className="academy-note">
              {line.note}
            </p>
          ),
        )}
        <button
          type="button"
          className="btn small"
          onClick={() => {
            void navigator.clipboard.writeText(text).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? "Copied" : "Copy script"}
        </button>
      </figure>
    );
  }
  if (block.type === "obj") {
    const text = [block.title, block.means, ...block.steps.map((step) => `${step.label}: ${step.say}`), block.rule].filter(Boolean).join("\n");
    return (
      <figure className="academy-script academy-obj">
        <figcaption>{block.title}</figcaption>
        {block.means ? <p className="academy-note">{block.means}</p> : null}
        {block.steps.map((step) => (
          <p key={step.label}>
            <strong>{step.label}</strong>
            <span>{step.say}</span>
          </p>
        ))}
        {block.rule ? <p className="academy-rule">{block.rule}</p> : null}
        <button
          type="button"
          className="btn small"
          onClick={() => {
            void navigator.clipboard.writeText(text).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? "Copied" : "Copy word track"}
        </button>
      </figure>
    );
  }
  if (block.type === "dodont")
    return (
      <div className="dd academy-dd">
        <div className="card do">
          <h3>Do</h3>
          <ul>
            {block.dos.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="card dont">
          <h3>Don't</h3>
          <ul>
            {block.donts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  return (
    <aside className="academy-drill">
      <strong>{block.title}</strong>
      <p>{block.body}</p>
    </aside>
  );
}

export function RepAcademyLesson() {
  const { courseId, lessonId } = useParams();
  const [data, setData] = useState<LessonPayload | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Array<number | undefined>>([]);
  const [feedback, setFeedback] = useState<Record<number, { correct: boolean; explanation: string; answer: number }>>({});
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);

  useEffect(() => {
    if (!lessonId) return;
    setAnswers([]);
    setFeedback({});
    setResult(null);
    api<LessonPayload>(`/api/academy/lessons/${lessonId}`)
      .then((payload) => {
        setData(payload);
        void api(`/api/academy/lessons/${lessonId}/seen`, { method: "POST", body: "{}" }).catch(() => {
          writeLocal({ [`seen:${lessonId}`]: true });
        });
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the lesson."));
  }, [lessonId]);

  const narration = useAcademyNarration(data?.lesson.id ?? "", data?.lesson.audioChunks ?? [], data?.lesson.transcript ?? "");

  const answeredAll = useMemo(
    () => Boolean(data && data.quiz.questions.length > 0 && data.quiz.questions.every((_, index) => answers[index] !== undefined)),
    [answers, data],
  );

  async function choose(index: number, choice: number) {
    if (!lessonId || feedback[index]?.correct) return;
    setAnswers((current) => {
      const next = current.slice();
      next[index] = choice;
      return next;
    });
    try {
      const checked = await api<{ correct: boolean; explanation: string; answer: number }>(`/api/academy/lessons/${lessonId}/check`, {
        method: "POST",
        body: JSON.stringify({ index, choice }),
      });
      setFeedback((current) => ({ ...current, [index]: checked }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check that answer.");
    }
  }

  function retryQuiz() {
    setAnswers([]);
    setFeedback({});
    setResult(null);
  }

  async function submitQuiz() {
    if (!lessonId || !data) return;
    try {
      const grade = await api<{ score: number; total: number; passed: boolean }>(`/api/academy/lessons/${lessonId}/quiz`, {
        method: "POST",
        body: JSON.stringify({ answers: data.quiz.questions.map((_, index) => answers[index] ?? -1) }),
      });
      setResult(grade);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the quiz.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the lesson…" />;
  if (courseId && data.course.id !== courseId) return <ErrorNote message="That lesson is not in this course." />;

  const nextId = data.siblings[data.siblings.indexOf(data.lesson.id) + 1];

  return (
    <div className="lp7-course course-deck academy-lesson" data-testid={`academy-lesson-${data.lesson.id}`}>
      <header className="deck-top">
        <img className="logo" src={img("logo")} alt="LP7" />
        <div className="ttl">
          {data.course.title}
          <b>{data.lesson.title}</b>
        </div>
        <Link className="btn small" to={`/course/academy/${data.course.id}`}>
          Course
        </Link>
      </header>
      <main className="deck-stage">
        <article className="screen">
          <div className="kicker">{data.lesson.mins} min</div>
          <h1 className="title">{data.lesson.title}</h1>
          <p className="lead">{data.lesson.goal}</p>
          {data.lesson.id === "f4f" ? (
            <p>
              <Link className="btn gold" to="/practice/nepq-objection-drill" data-testid="f4-pocket-practice-roleplay">
                Practice in Role-Play
              </Link>
            </p>
          ) : null}
          {data.lesson.blocks.map((block, index) => (
            <BlockView key={index} block={block} />
          ))}
          <section className="academy-quiz" data-testid={`academy-quiz-${data.lesson.id}`}>
            <h2 className="subh">Lesson quiz · {data.quiz.passMark}% to pass</h2>
            {data.quiz.questions.map((question, index) => {
              const note = feedback[index];
              return (
                <div key={question.id} className={`qq${note ? (note.correct ? " right" : " wrong") : ""}`}>
                  <div className="qt">
                    <span className="num">{index + 1}</span>
                    <span>{question.prompt}</span>
                  </div>
                  {question.choices.map((choice, choiceIndex) => (
                    <button
                      key={choice}
                      type="button"
                      className="ans"
                      aria-checked={answers[index] === choiceIndex}
                      onClick={() => void choose(index, choiceIndex)}
                    >
                      <span className="l">{"ABCD"[choiceIndex]}</span>
                      {choice}
                    </button>
                  ))}
                  {note ? (
                    <p className={`fb ${note.correct ? "ok" : "bad"}`}>
                      {note.correct ? "Correct. " : `Not quite. The answer is ${"ABCD"[note.answer]}. `}
                      {note.explanation}
                    </p>
                  ) : null}
                </div>
              );
            })}
            <div className="toolbar">
              <button className="btn primary" type="button" disabled={!answeredAll} onClick={() => void submitQuiz()}>
                Save quiz result
              </button>
            </div>
            {result ? (
              <p className="qc-sum" data-testid="academy-quiz-result">
                {result.score}/{result.total} · {result.passed ? "Passed" : "Keep going — 80% is the pass mark"}
                {data.quiz.best !== null ? ` · best ${Math.max(data.quiz.best, result.score)}/${result.total}` : ""}
              </p>
            ) : data.quiz.passed ? (
              <p className="qc-sum">You already passed this quiz. Best {data.quiz.best}/{data.quiz.total}.</p>
            ) : data.quiz.best !== null ? (
              <p className="qc-sum">Best so far {data.quiz.best}/{data.quiz.total}. Retry to raise it.</p>
            ) : null}
            {result ? (
              <div className="toolbar">
                <button className="btn" type="button" data-testid="academy-quiz-retry" onClick={retryQuiz}>
                  Retry quiz
                </button>
              </div>
            ) : null}
          </section>
          <div className="toolbar">
            {nextId ? (
              <Link className="btn gold" to={`/course/academy/${data.course.id}/${nextId}`}>
                Next lesson →
              </Link>
            ) : (
              <Link className="btn gold" to="/course/academy">
                Back to tracks →
              </Link>
            )}
          </div>
        </article>
      </main>
      <footer className="deck-foot">
        <details className="deck-narr">
          <summary>Transcript</summary>
          <div className="txt">{data.lesson.transcript}</div>
        </details>
        <div className="deck-bar">
          <Link className="btn" to={`/course/academy/${data.course.id}`}>
            ◂ <span className="lbl">Back</span>
          </Link>
          <div className="mid">
            <button className="btn gold small deck-play" type="button" aria-pressed={narration.status === "playing"} aria-label="Play or pause narration" onClick={narration.toggle}>
              <span className="glyph">{narration.glyph}</span> <span className="lbl">{narration.label}</span>
            </button>
            <select className="deck-speed" aria-label="Narration speed" value={narration.rate} onChange={(event) => narration.setRate(Number(event.target.value) as 0.85 | 1 | 1.25)}>
              {narration.rates.map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </div>
          {nextId ? (
            <Link className="btn primary" to={`/course/academy/${data.course.id}/${nextId}`}>
              <span className="lbl">Next</span> ▸
            </Link>
          ) : (
            <Link className="btn primary" to="/course/academy">
              <span className="lbl">Tracks</span> ▸
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}

export function RepAcademyExam() {
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Array<number | undefined>>([]);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    passed: boolean;
    explanations: { index: number; correct: boolean; answer: number; explanation: string }[];
  } | null>(null);

  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the exam."));
  }, []);

  async function submit() {
    if (!data) return;
    try {
      const grade = await api<{
        score: number;
        total: number;
        passed: boolean;
        explanations: { index: number; correct: boolean; answer: number; explanation: string }[];
      }>("/api/academy/exam", {
        method: "POST",
        body: JSON.stringify({ track: data.track, answers: data.exam.questions.map((_, index) => answers[index] ?? -1) }),
      });
      setResult(grade);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not grade the exam.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the Final Exam…" />;

  return (
    <AcademyChrome title="Final Exam">
      <div className="kicker">Track: {data.tracks.find((item) => item.id === data.track)?.label}</div>
      <h1 className="title">25-question Final Exam</h1>
      <p className="lead">{data.examNote}</p>
      {!data.exam.unlocked ? (
        <div className="card" data-testid="academy-exam-locked">
          <p>
            Finish every lesson and lesson quiz on this track to unlock the exam. Progress: {data.progress.lessonsDone} of {data.progress.lessonsTotal}.
          </p>
          {data.nextLesson ? (
            <Link className="btn gold" to={`/course/academy/${data.nextLesson.courseId}/${data.nextLesson.lessonId}`}>
              Continue: {data.nextLesson.title}
            </Link>
          ) : null}
        </div>
      ) : null}
      <div data-testid="academy-exam">
        {data.exam.questions.map((question, index) => {
          const note = result?.explanations[index];
          return (
            <div key={question.id} className={`qq${note ? (note.correct ? " right" : " wrong") : ""}`}>
              <div className="qt">
                <span className="num">{index + 1}</span>
                <span>{question.prompt}</span>
              </div>
              {question.choices.map((choice, choiceIndex) => (
                <button
                  key={choice}
                  type="button"
                  className="ans"
                  aria-checked={answers[index] === choiceIndex}
                  disabled={!data.exam.unlocked || Boolean(result)}
                  onClick={() =>
                    setAnswers((current) => {
                      const next = current.slice();
                      next[index] = choiceIndex;
                      return next;
                    })
                  }
                >
                  <span className="l">{"ABCD"[choiceIndex]}</span>
                  {choice}
                </button>
              ))}
              {note ? (
                <p className={`fb ${note.correct ? "ok" : "bad"}`}>
                  {note.correct ? "Correct. " : `The answer is ${"ABCD"[note.answer]}. `}
                  {note.explanation}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      {data.exam.unlocked ? (
        <div className="toolbar">
          <button className="btn primary" type="button" disabled={data.exam.questions.some((_, index) => answers[index] === undefined) || Boolean(result)} onClick={() => void submit()}>
            Submit exam
          </button>
        </div>
      ) : null}
      {result ? (
        <p className="qc-sum" data-testid="academy-exam-result">
          {result.score}/{result.total} · {result.passed ? "Passed — 80% or higher" : "Not yet — 80% is the pass mark"}
        </p>
      ) : null}
      {result ? (
        <div className="toolbar">
          <button
            className="btn"
            type="button"
            data-testid="academy-exam-retry"
            onClick={() => {
              setAnswers([]);
              setResult(null);
            }}
          >
            Retake exam
          </button>
        </div>
      ) : null}
    </AcademyChrome>
  );
}

export function RepAcademyScorecard() {
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"self" | "trainer">("self");
  const [scores, setScores] = useState<number[]>(Array.from({ length: 8 }, () => 0));
  const [integrityFail, setIntegrityFail] = useState(false);
  const [saved, setSaved] = useState<{ total: number; band: string; passed: boolean } | null>(null);

  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then((payload) => {
        setData(payload);
        if (payload.scorecard.last?.scores.length === 8) setScores(payload.scorecard.last.scores);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the scorecard."));
  }, []);

  const total = scores.reduce((sum, value) => sum + value, 0);
  const band = integrityFail || total < 15 ? "retake" : total < 20 ? "review" : "pass";
  const bandLabel = band === "pass" ? "Pass · Ready for live calls" : band === "review" ? "Review · Keep drilling" : "Retake · Shadow a top agent";

  async function save() {
    try {
      const result = await api<{ total: number; band: string; passed: boolean }>("/api/academy/scorecard", {
        method: "POST",
        body: JSON.stringify({ scores, integrityFail, mode }),
      });
      setSaved(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the scorecard.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the scorecard…" />;

  return (
    <AcademyChrome title="Role-Play Certification Scorecard">
      <h1 className="title">Role-Play Certification Scorecard</h1>
      <p className="lead">Eight criteria, scored 1–3. Pass is 20+/24. Any invented deadline, seat limit or result claim is an automatic fail.</p>
      <div className="academy-tracks">
        <button type="button" className={`btn small${mode === "self" ? " gold" : ""}`} data-testid="scorecard-self" onClick={() => setMode("self")}>
          Self-check
        </button>
        <button type="button" className={`btn small${mode === "trainer" ? " gold" : ""}`} data-testid="scorecard-trainer" onClick={() => setMode("trainer")}>
          Trainer
        </button>
      </div>
      <div data-testid="academy-scorecard">
        {data.scorecard.items.map((item, index) => (
          <div key={item} className="academy-score-row">
            <strong>{item}</strong>
            <div className="academy-tracks">
              {[1, 2, 3].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`btn small${scores[index] === value ? " gold" : ""}`}
                  onClick={() =>
                    setScores((current) => {
                      const next = current.slice();
                      next[index] = value;
                      return next;
                    })
                  }
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <label className="academy-integrity">
        <input type="checkbox" checked={integrityFail} onChange={(event) => setIntegrityFail(event.target.checked)} />
        Invented a deadline, seat limit or result claim (automatic fail)
      </label>
      <p className="qc-sum" data-testid="academy-scorecard-total">
        {total}/24 · {bandLabel}
      </p>
      <div className="toolbar">
        <button className="btn primary" type="button" disabled={scores.some((value) => value < 1)} onClick={() => void save()}>
          Save scorecard
        </button>
      </div>
      {saved ? (
        <p className="qc-sum">
          Saved {saved.total}/24 · {saved.passed ? "Passed" : saved.band}
        </p>
      ) : null}
    </AcademyChrome>
  );
}

export function RepAcademyCourseExam() {
  const { courseId } = useParams();
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Array<number | undefined>>([]);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    passed: boolean;
    explanations: { index: number; correct: boolean; answer: number; explanation: string }[];
  } | null>(null);

  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the exam."));
  }, []);

  const course = data?.courses.find((item) => item.id === courseId);
  const exam = course?.exam ?? null;

  async function submit() {
    if (!courseId || !exam) return;
    try {
      const grade = await api<{
        score: number;
        total: number;
        passed: boolean;
        explanations: { index: number; correct: boolean; answer: number; explanation: string }[];
      }>(`/api/academy/courses/${courseId}/exam`, {
        method: "POST",
        body: JSON.stringify({ answers: exam.questions.map((_, index) => answers[index] ?? -1) }),
      });
      setResult(grade);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not grade the exam.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the course exam…" />;
  if (!course || !exam) return <ErrorNote message="That course does not have its own exam." />;

  return (
    <AcademyChrome title={`${course.id} Final Exam`}>
      <div className="kicker">{course.title}</div>
      <h1 className="title">{exam.size}-question Final Exam</h1>
      <p className="lead">{exam.note}</p>
      {!exam.unlocked ? (
        <div className="card" data-testid="academy-course-exam-locked">
          <p>
            Finish every lesson and lesson quiz in this course to unlock the exam. Progress: {course.done} of {course.total}.
          </p>
        </div>
      ) : null}
      <div data-testid={`academy-course-exam-${course.id}`}>
        {exam.questions.map((question, index) => {
          const note = result?.explanations[index];
          return (
            <div key={question.id} className={`qq${note ? (note.correct ? " right" : " wrong") : ""}`}>
              <div className="qt">
                <span className="num">{index + 1}</span>
                <span>{question.prompt}</span>
              </div>
              {question.choices.map((choice, choiceIndex) => (
                <button
                  key={choice}
                  type="button"
                  className="ans"
                  aria-checked={answers[index] === choiceIndex}
                  disabled={!exam.unlocked || Boolean(result)}
                  onClick={() =>
                    setAnswers((current) => {
                      const next = current.slice();
                      next[index] = choiceIndex;
                      return next;
                    })
                  }
                >
                  <span className="l">{"ABCD"[choiceIndex]}</span>
                  {choice}
                </button>
              ))}
              {note ? (
                <p className={`fb ${note.correct ? "ok" : "bad"}`}>
                  {note.correct ? "Correct. " : `The answer is ${"ABCD"[note.answer]}. `}
                  {note.explanation}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      {exam.unlocked ? (
        <div className="toolbar">
          <button className="btn primary" type="button" disabled={exam.questions.some((_, index) => answers[index] === undefined) || Boolean(result)} onClick={() => void submit()}>
            Submit exam
          </button>
        </div>
      ) : null}
      {result ? (
        <p className="qc-sum" data-testid="academy-course-exam-result">
          {result.score}/{result.total} · {result.passed ? "Passed — 80% or higher" : "Not yet — 80% is the pass mark"}
          {exam.best !== null ? ` · best ${Math.max(exam.best, result.score)}/${result.total}` : ""}
        </p>
      ) : exam.best !== null ? (
        <p className="qc-sum">
          Best {exam.best}/{exam.total}
          {exam.passed ? " · passed" : ""}
        </p>
      ) : null}
      {result ? (
        <div className="toolbar">
          <button
            className="btn"
            type="button"
            data-testid="academy-course-exam-retry"
            onClick={() => {
              setAnswers([]);
              setResult(null);
            }}
          >
            Retake exam
          </button>
        </div>
      ) : null}
      {result?.passed ? (
        <div className="card academy-cert" data-testid="academy-course-certificate">
          <div className="kicker">Loyalty Power 7 Solutions</div>
          <h2>Certificate of Completion</h2>
          <p>
            Passed {course.title} with {result.score}/{result.total}. Screenshot this certificate and send it to your floor manager on Slack.
          </p>
        </div>
      ) : null}
    </AcademyChrome>
  );
}

export function RepAcademyPracticeHome() {
  const { courseId } = useParams();
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the practice calls."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening practice calls…" />;
  const course = data.courses.find((item) => item.id === courseId);
  if (!course?.practice) return <ErrorNote message="Practice calls are part of F4." />;
  return (
    <AcademyChrome title="F4 Practice Calls">
      <div className="kicker">Practice</div>
      <h1 className="title">Practice calls</h1>
      <p className="lead">Pick an objection. At each turn, choose what you'd say next, and say it out loud in the right tone. The correct lines are the Issue 01 word tracks. The prospect's replies are samples.</p>
      <div className="hub-grid" data-testid="academy-practice-list">
        {course.practice.calls.map((call, index) => (
          <Link key={call.id} className="hub-card" to={`/course/academy/F4/practice/${call.id}`} data-testid={`academy-call-${call.id}`}>
            <span className="hub-num">Call {index + 1}{call.done ? " · Done" : ""}</span>
            <h2>“{call.objection}”</h2>
            <p>{call.turns} turns</p>
            <span className="btn gold small">{call.done ? "Run again →" : "Start call →"}</span>
          </Link>
        ))}
      </div>
      <Link className="btn" to="/course/academy/F4">
        Back to F4
      </Link>
    </AcademyChrome>
  );
}

type PracticePayload = {
  id: string;
  objection: string;
  done: boolean;
  turns: { index: number; step: string; options: string[] }[];
};

export function RepAcademyPracticeCall() {
  const { callId } = useParams();
  const [data, setData] = useState<PracticePayload | null>(null);
  const [error, setError] = useState("");
  const [turn, setTurn] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [history, setHistory] = useState<{ say: string; reply: string; step: string }[]>([]);

  useEffect(() => {
    if (!callId) return;
    setTurn(0);
    setWrong([]);
    setMisses(0);
    setHistory([]);
    api<PracticePayload>(`/api/academy/calls/${callId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the practice call."));
  }, [callId]);

  async function say(choice: number) {
    if (!callId || !data || wrong.includes(choice)) return;
    try {
      const checked = await api<{ correct: boolean; reply: string | null; say: string | null; last: boolean; nextTurn: number }>(
        `/api/academy/calls/${callId}/say`,
        { method: "POST", body: JSON.stringify({ turn, choice }) },
      );
      if (!checked.correct) {
        setWrong((current) => [...current, choice]);
        setMisses((current) => current + 1);
        return;
      }
      setHistory((current) => [...current, { say: checked.say ?? "", reply: checked.reply ?? "", step: data.turns[turn]?.step ?? "" }]);
      setWrong([]);
      setTurn(checked.nextTurn);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check that line.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the practice call…" />;
  const current = data.turns[turn];
  const over = turn >= data.turns.length;

  return (
    <AcademyChrome title="F4 Practice Call">
      <div className="kicker">Practice call</div>
      <h1 className="title">“{data.objection}”</h1>
      <div className="academy-call" data-testid={`academy-call-play-${data.id}`}>
        <div className="academy-bub them">
          <small>Prospect</small>
          {data.objection}
        </div>
        {history.map((line, index) => (
          <div key={`${line.step}-${index}`}>
            <div className="academy-bub you">
              <small>You · {line.step}</small>
              {line.say}
            </div>
            <div className="academy-bub them">
              <small>Prospect</small>
              {line.reply}
            </div>
          </div>
        ))}
        {!over && current ? (
          <div className="academy-quiz">
            <p>
              Turn {turn + 1} of {data.turns.length}. {current.step}: what do you do?
            </p>
            {current.options.map((option, index) => (
              <button key={option} type="button" className={`ans${wrong.includes(index) ? " wrong" : ""}`} disabled={wrong.includes(index)} onClick={() => void say(index)}>
                {option}
              </button>
            ))}
            {wrong.length ? <p className="fb bad">That line breaks the pattern. Look at the step named above and try again.</p> : null}
          </div>
        ) : (
          <p className="qc-sum" data-testid="academy-call-done">
            Call done. {misses ? `You missed ${misses} time${misses > 1 ? "s" : ""}. Run it again until it's clean.` : "Clean run, no misses."}
          </p>
        )}
      </div>
      <div className="toolbar">
        {over ? (
          <button
            className="btn"
            type="button"
            onClick={() => {
              setTurn(0);
              setWrong([]);
              setMisses(0);
              setHistory([]);
            }}
          >
            Run it again
          </button>
        ) : null}
        <Link className="btn" to="/course/academy/F4/practice">
          All calls
        </Link>
      </div>
    </AcademyChrome>
  );
}

export function RepAcademyCourseScorecard() {
  const { courseId } = useParams();
  const [data, setData] = useState<AcademyHome | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<AcademyHome>("/api/academy")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the scorecard."));
  }, [courseId]);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the scorecard…" />;
  const course = data.courses.find((item) => item.id === courseId);
  if (!course?.scorecard) return <ErrorNote message="That course does not have its own scorecard." />;
  if (course.id === "L1" && "calls" in course.scorecard) return <L1MockScorecard courseTitle={course.title} scorecard={course.scorecard} />;
  if (course.id === "F4" && "items" in course.scorecard) return <F4RolePlayScorecard courseTitle={course.title} scorecard={course.scorecard} />;
  return <ErrorNote message="That course does not have its own scorecard." />;
}

function F4RolePlayScorecard({
  courseTitle,
  scorecard,
}: {
  courseTitle: string;
  scorecard: Extract<AcademyCourseSummary["scorecard"], { items: string[] }>;
}) {
  const [mode, setMode] = useState<"self" | "trainer">("self");
  const [scores, setScores] = useState<number[]>(scorecard.last?.scores.length === 8 ? scorecard.last.scores : Array.from({ length: 8 }, () => 0));
  const [integrityFail, setIntegrityFail] = useState(Boolean(scorecard.last?.integrityFail));
  const [saved, setSaved] = useState<{ total: number; band: string; passed: boolean } | null>(null);
  const [error, setError] = useState("");
  const total = scores.reduce((sum, value) => sum + value, 0);
  const band = integrityFail || total < 15 ? "retake" : total < 20 ? "review" : "pass";
  const bandLabel = band === "pass" ? "Pass · Ready for live calls" : band === "review" ? "Review · Keep drilling" : "Retake · Shadow a top agent";

  async function save() {
    try {
      const result = await api<{ total: number; band: string; passed: boolean }>("/api/academy/scorecard", {
        method: "POST",
        body: JSON.stringify({ scores, integrityFail, mode, courseId: "F4" }),
      });
      setSaved(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the scorecard.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  return (
    <AcademyChrome title="F4 Role-Play Scorecard">
      <h1 className="title">Role-play scorecard</h1>
      <p className="lead">For the scorer. One person plays a prospect holding one of the nine objections. Score each item: 1 = missed, 2 = partly, 3 = nailed it.</p>
      <p className="lead">{courseTitle}</p>
      <div className="academy-tracks">
        <button type="button" className={`btn small${mode === "self" ? " gold" : ""}`} onClick={() => setMode("self")}>
          Self-check
        </button>
        <button type="button" className={`btn small${mode === "trainer" ? " gold" : ""}`} onClick={() => setMode("trainer")}>
          Trainer
        </button>
      </div>
      <div data-testid="academy-f4-scorecard">
        {scorecard.items.map((item, index) => (
          <div key={item} className="academy-score-row">
            <strong>{item}</strong>
            <div className="academy-tracks">
              {[1, 2, 3].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`btn small${scores[index] === value ? " gold" : ""}`}
                  onClick={() =>
                    setScores((current) => {
                      const next = current.slice();
                      next[index] = value;
                      return next;
                    })
                  }
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {scorecard.bands.length ? (
        <table className="deck-table">
          <thead>
            <tr>
              <th>Score</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {scorecard.bands.map((row) => (
              <tr key={row[0]}>
                <td>{row[0]}</td>
                <td>{row[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <label className="academy-integrity">
        <input type="checkbox" checked={integrityFail} onChange={(event) => setIntegrityFail(event.target.checked)} />
        {scorecard.automaticFailLabel}
      </label>
      {scorecard.automaticFail ? (
        <aside className="academy-gap">
          <strong>To be confirmed</strong>
          <p>{scorecard.automaticFail}</p>
        </aside>
      ) : null}
      <p className="qc-sum" data-testid="academy-f4-scorecard-total">
        {total}/24 · {bandLabel}
      </p>
      <div className="toolbar">
        <button className="btn primary" type="button" disabled={scores.some((value) => value < 1)} onClick={() => void save()}>
          Save scorecard
        </button>
      </div>
      {saved ? (
        <p className="qc-sum">
          Saved {saved.total}/24 · {saved.passed ? "Passed" : saved.band}
        </p>
      ) : null}
    </AcademyChrome>
  );
}

function L1MockScorecard({
  courseTitle,
  scorecard,
}: {
  courseTitle: string;
  scorecard: Extract<AcademyCourseSummary["scorecard"], { calls: { id: string; title: string; items: string[] }[] }>;
}) {
  const size = scorecard.calls.reduce((sum, call) => sum + call.items.length, 0);
  const [heard, setHeard] = useState<boolean[]>(scorecard.last?.heard.length === size ? scorecard.last.heard : Array.from({ length: size }, () => false));
  const [integrityFail, setIntegrityFail] = useState(Boolean(scorecard.last?.integrityFail));
  const [saved, setSaved] = useState<{ total: number; max: number; passed: boolean } | null>(null);
  const [error, setError] = useState("");
  const total = heard.filter(Boolean).length;

  async function save() {
    try {
      const result = await api<{ total: number; max: number; passed: boolean }>("/api/academy/courses/L1/scorecard", {
        method: "POST",
        body: JSON.stringify({ heard, integrityFail }),
      });
      setSaved(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the mock call scorecard.");
    }
  }

  if (error) return <ErrorNote message={error} />;
  let offset = 0;
  return (
    <AcademyChrome title="L1 Mock Call Scorecard">
      <h1 className="title">Mock call scorecard</h1>
      <p className="lead">{scorecard.note}</p>
      <p className="lead">{courseTitle}</p>
      <aside className="academy-gap">
        <strong>To confirm</strong>
        <p>{scorecard.gap}</p>
      </aside>
      <div data-testid="academy-l1-scorecard">
        {scorecard.calls.map((call) => {
          const start = offset;
          offset += call.items.length;
          const heardCount = call.items.filter((_, index) => heard[start + index]).length;
          return (
            <section key={call.id}>
              <h2 className="subh">
                {call.title} · {heardCount} of {call.items.length}
              </h2>
              {call.items.map((item, index) => (
                <label key={item} className="academy-integrity">
                  <input
                    type="checkbox"
                    checked={heard[start + index] ?? false}
                    onChange={(event) =>
                      setHeard((current) => {
                        const next = current.slice();
                        next[start + index] = event.target.checked;
                        return next;
                      })
                    }
                  />
                  {item}
                </label>
              ))}
            </section>
          );
        })}
      </div>
      <label className="academy-integrity">
        <input type="checkbox" checked={integrityFail} onChange={(event) => setIntegrityFail(event.target.checked)} />
        {scorecard.automaticFailLabel}
      </label>
      <p className="qc-sum" data-testid="academy-l1-scorecard-total">
        {integrityFail ? "Automatic fail: invented urgency, discount or results." : `${total} of ${size} items heard`}
      </p>
      <div className="toolbar">
        <button className="btn primary" type="button" onClick={() => void save()}>
          Save scorecard
        </button>
      </div>
      {saved ? (
        <p className="qc-sum">
          Saved {saved.total}/{saved.max}
          {saved.passed ? " · every item heard" : ""}
        </p>
      ) : null}
    </AcademyChrome>
  );
}
