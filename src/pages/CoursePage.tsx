import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { AcademyDeck, type AcademyModule } from "../course/AcademyDeck.tsx";
import { api } from "../api.ts";
import {
  AGENDA_COPY,
  ASSESS_INTRO_COPY,
  COMPARE_COPY,
  DODONT_COPY,
  FLOW7_COPY,
  FLOW_CARDS,
  FLOW_OVERVIEW_COPY,
  HOWTO_COPY,
  MINDSET_COPY,
  NEPQ_DEF_COPY,
  NOTES_PLACEHOLDER,
  OBJECTIONS_COPY,
  OBJECTIVE_COPY,
  OUTPUTS_COPY,
  PRACTICE_COPY,
  QC1_COPY,
  QC2_COPY,
  QC_CORRECT,
  QC_WRONG,
  QUIZ_PAGES,
  QUIZ_SEE_RESULT,
  QUIZ_SUBMIT,
  QUIZ_WRONG,
  REFLECT1_COPY,
  REFLECT2_COPY,
  RESULT_COPY,
  RESUME_TOAST,
  SAMPLE_CALL_COPY,
  SECTION_SCREENS,
  STAGES,
  STAGE_QUESTIONS,
  TAKEAWAYS_COPY,
  TITLE_COPY,
  TONALITY_COPY,
  WHY_CALL_COPY,
  img,
} from "../../shared/course/copy.ts";
import { COURSE_RATES, useCourseNarration, type CourseRate } from "../course/narration.ts";
import { ErrorNote, Loading } from "../ui.tsx";
import "../course/course-deck.css";

type Screen = {
  id: string;
  title: string;
  label: string;
  sec: string;
  transcript: string;
  audio: string | null;
  seen: boolean;
};

type QuizQuestion = { id: string; prompt: string; choices: string[]; reviewSlideId: string };

type QuizState = {
  answers: Array<number | undefined>;
  done: boolean;
  score: number;
  passed: boolean;
  wrong: number[];
};

type CourseModule = {
  id: string;
  title: string;
  subtitle: string;
  passCorrect: number;
  sections: { id: string; name: string }[];
  lastSlideId: string | null;
  screens: Screen[];
  quiz: {
    questions: QuizQuestion[];
    best: number | null;
    passed: boolean;
    attempts: number;
    last: { score: number; total: number; passed: boolean; answers: number[]; wrong: number[] } | null;
  };
};

type CoursePayload = { modules: CourseModule[] };

const NOTES_KEY = "lp7-nepq-m1-notes";
const UI_KEY = "lp7-nepq-m1-ui";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Icon({ name, small }: { name: string; small?: boolean }) {
  const tone = name === "ic8_1" || name === "ic27_2" ? " red" : name === "ic8_2" || name === "ic27_1" ? " grn" : "";
  return (
    <span className={`icw${small ? " sm" : ""}${tone}`} aria-hidden="true">
      <img src={img(name)} alt="" draggable={false} />
    </span>
  );
}

function Page({ kicker, title, children }: { kicker: string; title: string; children: React.ReactNode }) {
  return (
    <div className="screen">
      <div className="kicker">{kicker}</div>
      <h1 className="title" data-focus="" tabIndex={-1}>
        {title}
      </h1>
      {children}
    </div>
  );
}

export function CourseHome() {
  const { moduleId } = useParams();
  if (!moduleId) return <CourseHub />;
  if (moduleId === "nepq-m1") return <CourseDeck />;
  return <AcademyLoader moduleId={moduleId} />;
}

export function CourseLessonPage() {
  const { moduleId } = useParams();
  return <Navigate to={moduleId ? `/course/${moduleId}` : "/course"} replace />;
}

export function CourseQuizPage() {
  const { moduleId } = useParams();
  return <Navigate to={moduleId ? `/course/${moduleId}` : "/course"} replace />;
}

function CourseHub() {
  const [data, setData] = useState<CoursePayload | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<CoursePayload>("/api/course")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the course."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the course…" />;
  return (
    <div className="lp7-course course-hub">
      <header className="deck-top">
        <img className="logo" src={img("logo")} alt="LP7" />
        <div className="ttl">
          LP7 SALES ACADEMY
          <b>Choose a module</b>
        </div>
      </header>
      <main className="deck-stage">
        <div className="screen">
          <div className="kicker">LP7 SALES ACADEMY</div>
          <h1 className="title">Five modules. Pick up where you left off.</h1>
          <p className="lead">Slide Decks & Onboarding (Modules 1–5)</p>
          <div className="hub-grid">
            {data.modules.map((courseModule, index) => {
              const seen = courseModule.screens.filter((screen) => screen.seen).length;
              const resume = courseModule.lastSlideId ? "Resume" : "Start";
              return (
                <Link key={courseModule.id} className="hub-card" to={`/course/${courseModule.id}`}>
                  <span className="hub-num">Module {index + 1}</span>
                  <h2>{courseModule.title}</h2>
                  <p>{courseModule.subtitle}</p>
                  <small>
                    {seen} of {courseModule.screens.length} screens
                    {courseModule.quiz.best === null ? "" : ` · best ${courseModule.quiz.best}/10`}
                    {courseModule.quiz.passed ? " · passed" : ""}
                  </small>
                  <span className="btn gold small">{resume} →</span>
                </Link>
              );
            })}
          </div>
          <div className="academy-hub-callout card">
            <div className="kicker">Rep Academy Tracks (F1–T3)</div>
            <h2>LP7 & TFP Rep Academy</h2>
            <p>Shared foundations plus LP7 and TFP tracks: 8 courses, lesson quizzes, a 25-question Final Exam, and the Role-Play Certification Scorecard.</p>
            <Link className="btn gold" to="/course/academy" data-testid="open-rep-academy">
              Open Rep Academy →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function AcademyLoader({ moduleId }: { moduleId: string }) {
  const [data, setData] = useState<CoursePayload | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<CoursePayload>("/api/course")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the course."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the course…" />;
  const courseModule = data.modules.find((item) => item.id === moduleId);
  if (!courseModule) return <ErrorNote message="That module is not in the course." />;
  return <AcademyDeck module={courseModule as AcademyModule} />;
}

function CourseDeck() {
  const [data, setData] = useState<CoursePayload | null>(null);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>(() => readJson(NOTES_KEY, {}));
  const [ui, setUi] = useState<Record<string, unknown>>(() => readJson(UI_KEY, {}));
  const [quiz, setQuiz] = useState<QuizState>({ answers: [], done: false, score: 0, passed: false, wrong: [] });
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const seenPosted = useRef(new Set<string>());
  const toastTimer = useRef<number>(0);

  useEffect(() => {
    api<CoursePayload>("/api/course")
      .then((payload) => {
        const courseModule = payload.modules[0];
        if (!courseModule) {
          setError("That lesson is not in the course.");
          return;
        }
        const seen: Record<string, boolean> = {};
        for (const screen of courseModule.screens) seen[screen.id] = screen.seen;
        setVisited(seen);
        const last = courseModule.lastSlideId;
        const start = last ? Math.max(0, courseModule.screens.findIndex((screen) => screen.id === last)) : 0;
        setIndex(start);
        if (courseModule.quiz.last) {
          setQuiz({
            answers: courseModule.quiz.last.answers,
            done: true,
            score: courseModule.quiz.last.score,
            passed: courseModule.quiz.passed || courseModule.quiz.last.passed,
            wrong: courseModule.quiz.last.wrong,
          });
        } else if (courseModule.quiz.passed) {
          setQuiz((current) => ({ ...current, passed: true, score: courseModule.quiz.best ?? 0 }));
        }
        setData(payload);
        setReady(true);
        if (start > 0) {
          setToast(RESUME_TOAST);
          window.clearTimeout(toastTimer.current);
          toastTimer.current = window.setTimeout(() => setToast(""), 2200);
        }
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the course."));
  }, []);

  const courseModule = data?.modules[0];
  const screens = courseModule?.screens ?? [];
  const screen = screens[index];
  const narration = useCourseNarration(screen?.id ?? "title", screen?.audio ?? null, screen?.transcript ?? "");

  useEffect(() => {
    if (!screen) return;
    setVisited((current) => ({ ...current, [screen.id]: true }));
    if (seenPosted.current.has(screen.id)) return;
    seenPosted.current.add(screen.id);
    api(`/api/course/slides/${screen.id}/seen`, { method: "POST", body: "{}" }).catch(() => undefined);
  }, [screen]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      /* ignore */
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify(ui));
    } catch {
      /* ignore */
    }
  }, [ui]);

  const sectionName = courseModule?.sections.find((section) => section.id === screen?.sec)?.name ?? "";
  const seenCount = screens.filter((item) => visited[item.id]).length;
  const last = index === screens.length - 1;
  const gated = screen?.id === "result" && !quiz.passed;
  const answered = quiz.answers.filter((value) => value !== undefined).length;

  function go(next: number) {
    if (next < 0 || next >= screens.length) return;
    narration.halt();
    setIndex(next);
    setMenuOpen(false);
  }

  function goId(id: string) {
    const next = screens.findIndex((item) => item.id === id);
    if (next >= 0) go(next);
  }

  function next() {
    if (last || gated) return;
    go(index + 1);
  }

  function back() {
    if (index > 0) go(index - 1);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        return;
      }
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT" || event.altKey || event.ctrlKey || event.metaKey) return;
      if (menuOpen) return;
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") back();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  async function submitQuiz() {
    if (!courseModule || answered < courseModule.quiz.questions.length || quiz.done) return;
    try {
      const grade = await api<{ score: number; total: number; passed: boolean; wrong: number[] }>(`/api/course/modules/${courseModule.id}/quiz`, {
        method: "POST",
        body: JSON.stringify({ answers: quiz.answers }),
      });
      setQuiz((current) => ({
        ...current,
        done: true,
        score: grade.score,
        passed: grade.passed || current.passed,
        wrong: grade.wrong,
      }));
      goId("result");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not score the assessment.");
    }
  }

  const progress = screens.length ? Math.round((seenCount / screens.length) * 100) : 0;

  if (error && !data) return <ErrorNote message={error} />;
  if (!ready || !courseModule || !screen) return <Loading label="Opening the course…" />;

  return (
    <div className="lp7-course course-deck">
      <header className="deck-top">
        <img className="logo" src={img("logo")} alt="LP7" />
        <div className="ttl">
          LP7 SALES ACADEMY · MODULE 1<b>{sectionName}</b>
        </div>
        <Link className="btn small" to="/course">
          Modules
        </Link>
        <button className="btn small" type="button" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
          ☰ <span>Menu</span>
        </button>
      </header>
      <div className="deck-progress" role="progressbar" aria-label="Module progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <i style={{ width: `${progress}%` }} />
      </div>
      <main className="deck-stage">
        <ScreenView
          screen={screen}
          screens={screens}
          ui={ui}
          setUi={setUi}
          notes={notes}
          setNotes={setNotes}
          quiz={quiz}
          setQuiz={setQuiz}
          questions={courseModule.quiz.questions}
          answered={answered}
          onNext={next}
          onGoId={goId}
          onSubmit={() => void submitQuiz()}
        />
      </main>
      <footer className="deck-foot">
        {screen.transcript ? (
          <details className="deck-narr">
            <summary>Transcript</summary>
            <div className="txt">{screen.transcript}</div>
          </details>
        ) : null}
        <div className="deck-bar">
          <button className="btn" type="button" aria-label="Back" disabled={index === 0} onClick={back}>
            ◂ <span className="lbl">Back</span>
          </button>
          <div className="mid">
            <button className="btn gold small deck-play" type="button" aria-pressed={narration.status === "playing"} aria-label="Play or pause narration" onClick={narration.toggle} disabled={!screen.transcript}>
              <span className="glyph">{narration.glyph}</span> <span className="lbl">{narration.label}</span>
            </button>
            <button
              className="btn small deck-auto"
              type="button"
              aria-pressed={narration.auto}
              title="When on, narration starts automatically on each screen after you press Listen once"
              onClick={narration.toggleAuto}
            >
              <span className="lbl">{narration.auto ? "Auto-play on" : "Auto-play off"}</span>
            </button>
            <select
              className="deck-speed"
              aria-label="Narration speed"
              value={narration.rate}
              onChange={(event) => narration.setRate(Number(event.target.value) as CourseRate)}
            >
              {COURSE_RATES.map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
            <span className="deck-count">
              {index + 1} / {screens.length}
            </span>
          </div>
          <button className="btn primary" type="button" aria-label="Next" disabled={last || gated} title={gated ? RESULT_COPY.gate : ""} onClick={next}>
            <span className="lbl">Next</span> ▸
          </button>
        </div>
      </footer>
      {menuOpen ? (
        <div className="deck-menu open" role="dialog" aria-modal="true" aria-label="Module menu">
          <div className="sc" onClick={() => setMenuOpen(false)} />
          <nav>
            <h2>Module menu</h2>
            <p className="meta">Progress saving: your training account</p>
            {courseModule.sections.map((section) => (
              <div key={section.id}>
                <div className="sec">{section.name}</div>
                {screens.map((item, itemIndex) =>
                  item.sec === section.id ? (
                    <button
                      key={item.id}
                      type="button"
                      className={`it${itemIndex === index ? " cur" : ""}${visited[item.id] ? " vis" : ""}`}
                      onClick={() => go(itemIndex)}
                    >
                      <span className="ck">{visited[item.id] ? "✓" : ""}</span>
                      <span>{item.label}</span>
                    </button>
                  ) : null,
                )}
              </div>
            ))}
          </nav>
        </div>
      ) : null}
      <div className={`deck-toast${toast ? " on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
      {error ? <ErrorNote message={error} /> : null}
    </div>
  );
}

function ScreenView({
  screen,
  screens,
  ui,
  setUi,
  notes,
  setNotes,
  quiz,
  setQuiz,
  questions,
  answered,
  onNext,
  onGoId,
  onSubmit,
}: {
  screen: Screen;
  screens: Screen[];
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  notes: Record<string, string>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  quiz: QuizState;
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  questions: QuizQuestion[];
  answered: number;
  onNext: () => void;
  onGoId: (id: string) => void;
  onSubmit: () => void;
}) {
  if (screen.id === "title") {
    return (
      <div className="screen dk tscr">
        <img className="t-logo" src={img("logo")} alt="LP7" />
        <div className="inner">
          <div className="t-kicker">{TITLE_COPY.kicker}</div>
          <h1 className="t-h1" data-focus="" tabIndex={-1}>
            {TITLE_COPY.heading}
          </h1>
          <p className="t-sub">{TITLE_COPY.subtitle}</p>
          <p className="t-based">{TITLE_COPY.based}</p>
          <button className="btn gold" type="button" onClick={onNext}>
            {TITLE_COPY.start}
          </button>
          <div className="t-tag">{TITLE_COPY.tagline}</div>
        </div>
      </div>
    );
  }
  if (screen.id in SECTION_SCREENS) {
    const section = SECTION_SCREENS[screen.id as keyof typeof SECTION_SCREENS];
    return (
      <div className="screen dk">
        <div className="inner">
          <div className="sec-row">
            <div className="sec-num">{section.num}</div>
            <div>
              <h1 className="sec-h" data-focus="" tabIndex={-1}>
                {section.title}
              </h1>
              <p className="sec-s">{section.subtitle}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (screen.id === "objective") {
    return (
      <Page kicker={OBJECTIVE_COPY.kicker} title={OBJECTIVE_COPY.title}>
        <div className="card dark obj">
          <Icon name={OBJECTIVE_COPY.icon} />
          <p style={{ fontSize: "inherit" }}>{OBJECTIVE_COPY.statement}</p>
        </div>
        <div className="subh">{OBJECTIVE_COPY.heading}</div>
        <div className="grid g4">
          {OBJECTIVE_COPY.items.map((item) => (
            <div key={item.title} className="card">
              <Icon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </Page>
    );
  }
  if (screen.id === "outputs") {
    return (
      <Page kicker={OUTPUTS_COPY.kicker} title={OUTPUTS_COPY.title}>
        <div className="grid g4">
          {OUTPUTS_COPY.items.map((item) => (
            <div key={item.title} className="card">
              <div className="row">
                <Icon name={item.icon} small />
                <span style={{ fontFamily: "var(--serif)", fontSize: 34, fontWeight: 600, color: "var(--green)" }}>{item.figure}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </Page>
    );
  }
  if (screen.id === "agenda") {
    return (
      <Page kicker={AGENDA_COPY.kicker} title={AGENDA_COPY.title}>
        <div className="agenda">
          {AGENDA_COPY.items.map((item, itemIndex) => (
            <button
              key={item.title}
              className="ag"
              type="button"
              title="Jump to this part"
              onClick={() => {
                const target = screens.find((entry) => entry.sec === item.section);
                if (target) onGoId(target.id);
              }}
            >
              <span className="num">{itemIndex + 1}</span>
              <span>
                <b>{item.title}</b>
                <span>{item.detail}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="hint">{AGENDA_COPY.tip}</p>
      </Page>
    );
  }
  if (screen.id === "howto") {
    return (
      <Page kicker={HOWTO_COPY.kicker} title={HOWTO_COPY.title}>
        <div className="grid g3">
          {HOWTO_COPY.items.map((item) => (
            <div key={item.title} className="card">
              <Icon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </Page>
    );
  }
  if (screen.id === "nepq-def") {
    return (
      <Page kicker={NEPQ_DEF_COPY.kicker} title={NEPQ_DEF_COPY.title}>
        <div className="nepq">
          <div className="card dark" style={{ padding: 24 }}>
            <p className="big">{NEPQ_DEF_COPY.mark}</p>
            <p style={{ fontSize: 15, color: "#e8e1c9", margin: "4px 0 14px" }}>{NEPQ_DEF_COPY.expansion}</p>
            <p style={{ fontSize: 16 }}>{NEPQ_DEF_COPY.definition}</p>
          </div>
          <div>
            {NEPQ_DEF_COPY.principles.map((item) => (
              <div key={item.title} className="princ">
                <Icon name={item.icon} small />
                <div>
                  <b>{item.title}</b>
                  <span>{item.body}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Page>
    );
  }
  if (screen.id === "compare") return <CompareScreen ui={ui} setUi={setUi} />;
  if (screen.id === "qc1") return <QuickCheckScreen kicker={QC1_COPY.kicker} title={QC1_COPY.title} lead={QC1_COPY.lead} options={[...QC1_COPY.options]} items={QC1_COPY.items} review={QC1_COPY.review} ui={ui} setUi={setUi} storeKey="qc1" />;
  if (screen.id === "why-call") {
    return (
      <Page kicker={WHY_CALL_COPY.kicker} title={WHY_CALL_COPY.title}>
        <div className="nepq">
          <div className="card dark" style={{ padding: 26, textAlign: "center" }}>
            <p style={{ fontFamily: "var(--serif)", fontSize: 30, color: "var(--gold)", margin: 0 }}>{WHY_CALL_COPY.registered}</p>
            <p style={{ fontSize: 34, margin: "2px 0" }}>{WHY_CALL_COPY.neq}</p>
            <p style={{ fontFamily: "var(--serif)", fontSize: 30, color: "var(--gold)", margin: "0 0 14px" }}>{WHY_CALL_COPY.showing}</p>
            <p style={{ fontSize: 15 }}>{WHY_CALL_COPY.gap}</p>
          </div>
          <div>
            <div className="subh" style={{ marginTop: 0 }}>
              {WHY_CALL_COPY.goalsHeading}
            </div>
            {WHY_CALL_COPY.goals.map((goal, goalIndex) => (
              <div key={goal.title} className="princ">
                <span className="num">{goalIndex + 1}</span>
                <div>
                  <b>{goal.title}</b>
                  <span>{goal.body}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Page>
    );
  }
  if (screen.id === "mindset") {
    return (
      <Page kicker={MINDSET_COPY.kicker} title={MINDSET_COPY.title}>
        <div className="grid g3">
          {MINDSET_COPY.items.map((item) => (
            <div key={item.title} className="card c">
              <Icon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </Page>
    );
  }
  if (screen.id === "tonality") return <TonalityScreen ui={ui} setUi={setUi} />;
  if (screen.id === "reflect1") return <ReflectScreen copy={REFLECT1_COPY} notes={notes} setNotes={setNotes} />;
  if (screen.id === "flow-overview") return <FlowOverview ui={ui} setUi={setUi} />;
  if (screen.id === "flow-1" || screen.id === "flow-3" || screen.id === "flow-5") return <StageCards id={screen.id} ui={ui} setUi={setUi} />;
  if (screen.id === "flow-7") return <CommitScreen ui={ui} setUi={setUi} />;
  if (screen.id === "sample-call") return <SampleCall ui={ui} setUi={setUi} />;
  if (screen.id === "qc2") return <QuickCheckScreen kicker={QC2_COPY.kicker} title={QC2_COPY.title} lead={QC2_COPY.lead} options={[...QC2_COPY.options]} items={QC2_COPY.items} review={QC2_COPY.review} ui={ui} setUi={setUi} storeKey="qc2" />;
  if (screen.id === "objections") return <ObjectionsScreen ui={ui} setUi={setUi} />;
  if (screen.id === "dodont") {
    return (
      <Page kicker={DODONT_COPY.kicker} title={DODONT_COPY.title}>
        <div className="grid g2 dd">
          <div className="card do">
            <h3>
              <Icon name={DODONT_COPY.doIcon} small />
              Do
            </h3>
            <ul>
              {DODONT_COPY.dos.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="card dont">
            <h3>
              <Icon name={DODONT_COPY.dontIcon} small />
              Don't
            </h3>
            <ul>
              {DODONT_COPY.donts.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Page>
    );
  }
  if (screen.id === "reflect2") return <ReflectScreen copy={REFLECT2_COPY} notes={notes} setNotes={setNotes} />;
  if (screen.id === "practice") return <PracticeScreen ui={ui} setUi={setUi} />;
  if (screen.id === "assess-intro") {
    return (
      <div className="screen dk">
        <div className="inner">
          <div className="sec-row">
            <div className="sec-num">✓</div>
            <div>
              <h1 className="sec-h" data-focus="" tabIndex={-1}>
                {ASSESS_INTRO_COPY.title}
              </h1>
              <p className="sec-s">{ASSESS_INTRO_COPY.subtitle}</p>
              <p style={{ marginTop: 22 }}>
                <button className="btn gold" type="button" onClick={onNext}>
                  {ASSESS_INTRO_COPY.begin}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  const quizPage = QUIZ_PAGES.find((page) => page.id === screen.id);
  if (quizPage) {
    return (
      <QuizPage
        title={quizPage.title}
        indexes={[...quizPage.indexes]}
        questions={questions}
        quiz={quiz}
        setQuiz={setQuiz}
        answered={answered}
        onSubmit={onSubmit}
        onGoId={onGoId}
      />
    );
  }
  if (screen.id === "result") return <ResultScreen quiz={quiz} questions={questions} setQuiz={setQuiz} onNext={onNext} onGoId={onGoId} />;
  if (screen.id === "takeaways") return <TakeawaysScreen quiz={quiz} onGoId={onGoId} />;
  return (
    <Page kicker="" title={screen.title}>
      <p>{screen.transcript}</p>
    </Page>
  );
}

function patchUi(setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>, key: string, value: unknown) {
  setUi((current) => ({ ...current, [key]: value }));
}

function CompareScreen({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const open = (ui.compare as Record<number, boolean> | undefined) ?? {};
  function setAll(value: boolean) {
    const next: Record<number, boolean> = {};
    COMPARE_COPY.rows.forEach((_, index) => {
      next[index] = value;
    });
    patchUi(setUi, "compare", next);
  }
  return (
    <Page kicker={COMPARE_COPY.kicker} title={COMPARE_COPY.title}>
      <div className="cmp">
        <div className="hd old">
          <Icon name={COMPARE_COPY.leftIcon} />
          {COMPARE_COPY.left}
        </div>
        <div className="hd neu">
          <Icon name={COMPARE_COPY.rightIcon} />
          {COMPARE_COPY.right}
        </div>
        {COMPARE_COPY.rows.map((row, index) => (
          <div key={row[0]} style={{ display: "contents" }}>
            <div className="cell old">{row[0]}</div>
            <button
              className={`cell neu${open[index] ? "" : " cover"}`}
              type="button"
              aria-label={open[index] ? undefined : "Reveal the NEPQ approach for this row"}
              onClick={() => patchUi(setUi, "compare", { ...open, [index]: !open[index] })}
            >
              {open[index] ? row[1] : COMPARE_COPY.reveal}
            </button>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <button className="btn small" type="button" onClick={() => setAll(true)}>
          {COMPARE_COPY.revealAll}
        </button>
        <button className="btn small" type="button" onClick={() => setAll(false)}>
          {COMPARE_COPY.hideAll}
        </button>
      </div>
    </Page>
  );
}

function QuickCheckScreen({
  kicker,
  title,
  lead,
  options,
  items,
  review,
  ui,
  setUi,
  storeKey,
}: {
  kicker: string;
  title: string;
  lead: string;
  options: string[];
  items: readonly { prompt: string; answer: number }[];
  review: string;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const picks = (ui[storeKey] as Record<number, number> | undefined) ?? {};
  const answered = items.filter((_, index) => picks[index] !== undefined).length;
  const right = items.filter((item, index) => picks[index] === item.answer).length;
  const summary =
    answered < items.length
      ? `${answered} of ${items.length} answered`
      : `${right === items.length ? `All ${items.length} correct. ` : `${right} of ${items.length} correct. `}${right < items.length ? review : ""}`;
  return (
    <Page kicker={kicker} title={title}>
      <p className="lead">{lead}</p>
      <div className="qc">
        {items.map((item, index) => {
          const pick = picks[index];
          const ok = pick === item.answer;
          return (
            <div key={item.prompt} className={`qi${pick === undefined ? "" : ok ? " ok" : " bad"}`}>
              <div className="q">
                <span className="num">{index + 1}</span>
                <span>{item.prompt}</span>
              </div>
              <div className="opts" role="group" aria-label="Answer options">
                {options.map((option, optionIndex) => (
                  <button
                    key={option}
                    className="opt"
                    type="button"
                    aria-pressed={pick === optionIndex}
                    onClick={() => patchUi(setUi, storeKey, { ...picks, [index]: optionIndex })}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className={`fb${pick === undefined ? "" : ok ? " ok" : " bad"}`} aria-live="polite">
                {pick === undefined ? "" : ok ? QC_CORRECT : QC_WRONG}
              </div>
            </div>
          );
        })}
      </div>
      <div className="qc-sum" aria-live="polite">
        {summary}
      </div>
    </Page>
  );
}

function TonalityScreen({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const open = (ui.tonality as Record<number, boolean> | undefined) ?? {};
  return (
    <Page kicker={TONALITY_COPY.kicker} title={TONALITY_COPY.title}>
      <div className="tones">
        {TONALITY_COPY.tones.map((tone, index) => (
          <button
            key={tone.name}
            className="tone"
            type="button"
            aria-expanded={Boolean(open[index])}
            onClick={() => patchUi(setUi, "tonality", { ...open, [index]: !open[index] })}
          >
            <h3>{tone.name}</h3>
            <p>{tone.body}</p>
            <span className="ex">{tone.example}</span>
            <span className="tap">{TONALITY_COPY.tap}</span>
          </button>
        ))}
      </div>
      <p className="hint">{TONALITY_COPY.hint}</p>
    </Page>
  );
}

function ReflectScreen({
  copy,
  notes,
  setNotes,
}: {
  copy: typeof REFLECT1_COPY | typeof REFLECT2_COPY;
  notes: Record<string, string>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  return (
    <Page kicker={copy.kicker} title={copy.title}>
      <div className="card dark reflect">
        <Icon name={copy.icon} />
        <div>
          <h2>{copy.heading}</h2>
          <p style={{ fontSize: 15.5 }}>{copy.intro}</p>
        </div>
      </div>
      <div className="prompts">
        {copy.prompts.map((prompt, index) => {
          const key = `${copy.title}-${index}`;
          return (
            <div key={prompt} className="prompt">
              <div className="q">
                <span className="num">{index + 1}</span>
                <span>{prompt}</span>
              </div>
              <textarea
                aria-label={`Your notes for question ${index + 1}`}
                placeholder={NOTES_PLACEHOLDER}
                value={notes[key] ?? ""}
                onChange={(event) => setNotes((current) => ({ ...current, [key]: event.target.value }))}
              />
            </div>
          );
        })}
      </div>
    </Page>
  );
}

function FlowOverview({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const open = typeof ui.flowStage === "number" ? ui.flowStage : null;
  return (
    <Page kicker={FLOW_OVERVIEW_COPY.kicker} title={FLOW_OVERVIEW_COPY.title}>
      <div className="flow">
        {STAGES.map((stage, index) => (
          <button
            key={stage.name}
            className="st"
            type="button"
            title="Open the details for this stage"
            aria-expanded={open === index}
            onClick={() => patchUi(setUi, "flowStage", open === index ? null : index)}
          >
            <span className="chev">{index + 1}</span>
            <span>
              <b>{stage.name}</b>
              <span>{stage.detail}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="hint">{FLOW_OVERVIEW_COPY.hint}</p>
      {open !== null ? (
        <div className="card flow-open">
          <h3>{STAGES[open]?.name}</h3>
          <ul className="qs">
            {STAGE_QUESTIONS[STAGES[open]!.name].map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="rule">
        <b>{FLOW_OVERVIEW_COPY.ruleLead}</b>
        {FLOW_OVERVIEW_COPY.rule}
      </div>
    </Page>
  );
}

function StageCards({ id, ui, setUi }: { id: "flow-1" | "flow-3" | "flow-5"; ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const copy = FLOW_CARDS[id];
  const stored = (ui[id] as { a?: boolean; b?: boolean } | undefined) ?? { a: true, b: true };
  function setOpen(next: { a?: boolean; b?: boolean }) {
    patchUi(setUi, id, { ...stored, ...next });
  }
  return (
    <Page kicker={copy.kicker} title={copy.title}>
      <div className="grid g2">
        {copy.cards.map((card, cardIndex) => {
          const key = cardIndex === 0 ? "a" : "b";
          const open = stored[key] !== false;
          return (
            <div key={card.name} className="card sd">
              <div className="head">
                <span className="num">{card.num}</span>
                <div>
                  <h3>{card.name}</h3>
                  <small>{card.sub}</small>
                </div>
              </div>
              <div className="body">
                {open ? (
                  <ul className="qs">
                    {card.questions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="rv">
                  <button className={`btn small${open ? "" : " primary"}`} type="button" aria-expanded={open} onClick={() => setOpen({ [key]: !open })}>
                    {open ? "Hide sample questions" : "Show sample questions"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="toolbar">
        <button className="btn small" type="button" onClick={() => setOpen({ a: true, b: true })}>
          Show all questions
        </button>
      </div>
    </Page>
  );
}

function CommitScreen({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const checked = (ui.commit as Record<number, boolean> | undefined) ?? {};
  return (
    <Page kicker={FLOW7_COPY.kicker} title={FLOW7_COPY.title}>
      <div className="commit-grid">
        <div className="card dark sd">
          <div className="head">
            <span className="num">7</span>
            <div>
              <h3>{FLOW7_COPY.stage}</h3>
            </div>
          </div>
          <div className="body">
            <div className="lab">{FLOW7_COPY.transition}</div>
            <ul className="qs">
              <li>{FLOW7_COPY.transitionQ}</li>
            </ul>
            <div className="lab">{FLOW7_COPY.committing}</div>
            <ul className="qs">
              <li>{FLOW7_COPY.committingQ}</li>
            </ul>
          </div>
        </div>
        <div>
          <div className="subh" style={{ marginTop: 0 }}>
            {FLOW7_COPY.confirm}
          </div>
          {FLOW7_COPY.items.map((item, index) => (
            <button
              key={item.text}
              className="chk"
              type="button"
              aria-pressed={Boolean(checked[index])}
              onClick={() => patchUi(setUi, "commit", { ...checked, [index]: !checked[index] })}
            >
              <span className="box">✓</span>
              <Icon name={item.icon} small />
              <span>{item.text}</span>
            </button>
          ))}
        </div>
      </div>
    </Page>
  );
}

function SampleCall({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const shown = typeof ui.sampleShown === "number" ? ui.sampleShown : 1;
  const done = shown >= SAMPLE_CALL_COPY.lines.length;
  return (
    <Page kicker={SAMPLE_CALL_COPY.kicker} title={SAMPLE_CALL_COPY.title}>
      <div className="call" aria-live="polite">
        {SAMPLE_CALL_COPY.lines.slice(0, shown).map((line, index) => (
          <div key={`${line.speaker}-${index}`} className={`msg ${line.speaker === "Agent" ? "agent" : "reg"}`}>
            <b>{line.speaker}: </b>
            {line.text}
            {"tag" in line && line.tag ? <span className="tag">{line.tag}</span> : null}
          </div>
        ))}
      </div>
      <div className="call-bar">
        <button className="btn primary" type="button" disabled={done} onClick={() => patchUi(setUi, "sampleShown", Math.min(SAMPLE_CALL_COPY.lines.length, shown + 1))}>
          {done ? SAMPLE_CALL_COPY.end : SAMPLE_CALL_COPY.next}
        </button>
        <button className="btn" type="button" onClick={() => patchUi(setUi, "sampleShown", done ? 1 : SAMPLE_CALL_COPY.lines.length)}>
          {done ? SAMPLE_CALL_COPY.replay : SAMPLE_CALL_COPY.showAll}
        </button>
        <span className="cnt">
          {shown} of {SAMPLE_CALL_COPY.lines.length} lines
        </span>
      </div>
    </Page>
  );
}

function ObjectionsScreen({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const flipped = (ui.objections as Record<number, boolean> | undefined) ?? {};
  function all(value: boolean) {
    const next: Record<number, boolean> = {};
    OBJECTIONS_COPY.cards.forEach((_, index) => {
      next[index] = value;
    });
    patchUi(setUi, "objections", next);
  }
  return (
    <Page kicker={OBJECTIONS_COPY.kicker} title={OBJECTIONS_COPY.title}>
      <div className="grid g2">
        {OBJECTIONS_COPY.cards.map((card, index) => (
          <button
            key={card.say}
            className="flip"
            type="button"
            aria-pressed={Boolean(flipped[index])}
            aria-label="Objection card. Select to flip and see what you ask."
            onClick={() => patchUi(setUi, "objections", { ...flipped, [index]: !flipped[index] })}
          >
            <div className="in">
              <div className="face f">
                <span className="lbl">{OBJECTIONS_COPY.front}</span>
                <q>{card.say}</q>
                <span className="tap">{OBJECTIONS_COPY.tap}</span>
              </div>
              <div className="face b">
                <span className="lbl">{OBJECTIONS_COPY.back}</span>
                {card.tone ? <span className="tn">{card.tone}</span> : null}
                {card.ask.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="toolbar">
        <button className="btn small" type="button" onClick={() => all(true)}>
          {OBJECTIONS_COPY.flipAll}
        </button>
        <button className="btn small" type="button" onClick={() => all(false)}>
          {OBJECTIONS_COPY.reset}
        </button>
      </div>
    </Page>
  );
}

function PracticeScreen({ ui, setUi }: { ui: Record<string, unknown>; setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  const checked = (ui.practice as Record<number, boolean> | undefined) ?? {};
  const count = PRACTICE_COPY.checklist.filter((_, index) => checked[index]).length;
  return (
    <Page kicker={PRACTICE_COPY.kicker} title={PRACTICE_COPY.title}>
      <div className="prac">
        <div className="card dark" style={{ padding: 22 }}>
          <h2 style={{ fontFamily: "var(--serif)", color: "var(--gold)", margin: "0 0 16px", fontSize: 24 }}>{PRACTICE_COPY.stepsHeading}</h2>
          {PRACTICE_COPY.steps.map((step, index) => (
            <div key={step.title} className="pstep">
              <span className="num">{index + 1}</span>
              <div>
                <b>{step.title}</b>
                <span>{step.body}</span>
              </div>
            </div>
          ))}
        </div>
        <div>
          <h2 style={{ fontFamily: "var(--serif)", margin: "0 0 4px", fontSize: 24 }}>{PRACTICE_COPY.checklistHeading}</h2>
          <div className="prog-s" aria-live="polite">
            {count} of {PRACTICE_COPY.checklist.length} items checked
          </div>
          {PRACTICE_COPY.checklist.map((item, index) => (
            <button
              key={item}
              className="chk"
              type="button"
              aria-pressed={Boolean(checked[index])}
              onClick={() => patchUi(setUi, "practice", { ...checked, [index]: !checked[index] })}
            >
              <span className="box">✓</span>
              <span>{item}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="practice-link">
        <Link className="btn gold" to={`/practice/${PRACTICE_COPY.scenarioId}`}>
          Practice this call
        </Link>
      </p>
    </Page>
  );
}

function QuizPage({
  title,
  indexes,
  questions,
  quiz,
  setQuiz,
  answered,
  onSubmit,
  onGoId,
}: {
  title: string;
  indexes: number[];
  questions: QuizQuestion[];
  quiz: QuizState;
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  answered: number;
  onSubmit: () => void;
  onGoId: (id: string) => void;
}) {
  const letters = "ABCD";
  return (
    <Page kicker="FINAL ASSESSMENT" title={title}>
      <div className="qz">
        {indexes.map((questionIndex) => {
          const question = questions[questionIndex];
          if (!question) return null;
          const wrong = quiz.done && quiz.wrong.includes(questionIndex);
          return (
            <div key={question.id} className={`qq${quiz.done ? (wrong ? " wrong" : " right") : ""}`} role="radiogroup" aria-labelledby={`qt${questionIndex}`}>
              <div className="qt" id={`qt${questionIndex}`}>
                <span className="num">{questionIndex + 1}</span>
                <span>{question.prompt}</span>
              </div>
              {question.choices.map((choice, choiceIndex) => (
                <button
                  key={choice}
                  className="ans"
                  type="button"
                  role="radio"
                  aria-checked={quiz.answers[questionIndex] === choiceIndex}
                  disabled={quiz.done}
                  onClick={() =>
                    setQuiz((current) => {
                      const answers = current.answers.slice();
                      answers[questionIndex] = choiceIndex;
                      return { ...current, answers };
                    })
                  }
                >
                  <span className="l">{letters.charAt(choiceIndex)}</span>
                  <span>{choice}</span>
                </button>
              ))}
              {wrong ? <p style={{ margin: "6px 0 0", fontWeight: 700, color: "var(--red)", fontSize: 14 }}>{QUIZ_WRONG}</p> : null}
            </div>
          );
        })}
      </div>
      <div className="qbar">
        <span className="qnote" aria-live="polite">
          {answered} of 10 answered
        </span>
        {quiz.done ? (
          <button className="btn" type="button" onClick={() => onGoId("result")}>
            {QUIZ_SEE_RESULT}
          </button>
        ) : (
          <button className="btn primary" type="button" disabled={answered < 10} onClick={onSubmit}>
            {QUIZ_SUBMIT}
          </button>
        )}
      </div>
    </Page>
  );
}

function ResultScreen({
  quiz,
  questions,
  setQuiz,
  onNext,
  onGoId,
}: {
  quiz: QuizState;
  questions: QuizQuestion[];
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  onNext: () => void;
  onGoId: (id: string) => void;
}) {
  if (!quiz.done) {
    return (
      <Page kicker={RESULT_COPY.kicker} title={RESULT_COPY.title}>
        <div className={`result${quiz.passed ? " pass" : ""}`} style={quiz.passed ? undefined : { background: "var(--sand)" }}>
          <h2>{quiz.passed ? `You passed this assessment earlier${quiz.score ? ` (${quiz.score}/10)` : ""}.` : RESULT_COPY.notSubmitted}</h2>
          <p style={{ margin: "10px 0 0" }}>{RESULT_COPY.notSubmittedHint}</p>
          <p style={{ margin: "16px 0 0" }}>
            <button className="btn primary" type="button" onClick={() => onGoId("quiz1")}>
              {RESULT_COPY.goToQ1}
            </button>
          </p>
        </div>
      </Page>
    );
  }
  return (
    <Page kicker={RESULT_COPY.kicker} title={RESULT_COPY.title}>
      <div className={`result ${quiz.passed ? "pass" : "fail"}`} role="status">
        <div style={{ fontSize: 13, letterSpacing: ".2em", fontWeight: 700 }}>{RESULT_COPY.scoreLabel}</div>
        <div className="sc">{quiz.score}/10</div>
        <h2>{quiz.passed ? RESULT_COPY.passed : RESULT_COPY.failed}</h2>
        <p style={{ margin: "8px 0 0" }}>{quiz.passed ? RESULT_COPY.passedHint : RESULT_COPY.failedHint}</p>
        <p style={{ margin: "16px 0 0" }}>
          {quiz.passed ? (
            <button className="btn primary" type="button" onClick={onNext}>
              {RESULT_COPY.continue}
            </button>
          ) : (
            <button
              className="btn primary"
              type="button"
              onClick={() => {
                setQuiz((current) => ({ answers: [], done: false, score: current.score, passed: current.passed, wrong: [] }));
                onGoId("quiz1");
              }}
            >
              {RESULT_COPY.retry}
            </button>
          )}
        </p>
      </div>
      <div className="rlist">
        {questions.map((question, index) => {
          const wrong = quiz.wrong.includes(index);
          return (
            <div key={question.id} className={`ri${wrong ? " w" : ""}`}>
              <span className="mk">{wrong ? "✗" : "✓"}</span>
              <span>
                Question {index + 1}
                {wrong ? " — not correct" : " — correct"}
              </span>
              {wrong ? (
                <button className="link" type="button" title="Review the related screen" onClick={() => onGoId(question.reviewSlideId)}>
                  Review
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </Page>
  );
}

function TakeawaysScreen({ quiz, onGoId }: { quiz: QuizState; onGoId: (id: string) => void }) {
  const ok = quiz.passed;
  return (
    <div className="screen dk">
      <div className="inner">
        <h1 className="sec-h" style={{ textAlign: "center", marginBottom: 22 }} data-focus="" tabIndex={-1}>
          {TAKEAWAYS_COPY.title}
        </h1>
        <div className="tk">
          {TAKEAWAYS_COPY.items.map((item, index) => (
            <div key={item.title} className="card">
              <span className="num">{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
        <p className="next">{TAKEAWAYS_COPY.next}</p>
        <div className={`banner ${ok ? "ok" : "warn"}`}>{ok ? TAKEAWAYS_COPY.passed : TAKEAWAYS_COPY.needPass}</div>
        <div className="toolbar">
          {ok ? null : (
            <button className="btn gold" type="button" onClick={() => onGoId(quiz.done ? "result" : "quiz1")}>
              {TAKEAWAYS_COPY.goAssess}
            </button>
          )}
          <button className="btn" type="button" style={{ color: "#fff", borderColor: "var(--gold)" }} onClick={() => onGoId("title")}>
            {TAKEAWAYS_COPY.review}
          </button>
        </div>
      </div>
    </div>
  );
}
