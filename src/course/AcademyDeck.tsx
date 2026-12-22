import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ACADEMY_VIEWS, OBJECTION_FLIPS, SAMPLE_CALLS, type AcademyView } from "../../shared/course/academy-views.ts";
import { NOTES_PLACEHOLDER, QC_CORRECT, QC_WRONG, QUIZ_SEE_RESULT, QUIZ_SUBMIT, QUIZ_WRONG, RESULT_COPY, TAKEAWAYS_COPY, img } from "../../shared/course/copy.ts";
import { api } from "../api.ts";
import { ErrorNote, Loading } from "../ui.tsx";
import { COURSE_RATES, useCourseNarration, type CourseRate } from "./narration.ts";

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

export type AcademyModule = {
  id: string;
  title: string;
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

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Icon({ name }: { name?: string }) {
  if (!name) return null;
  return (
    <span className="icw" aria-hidden="true">
      <img src={img(name)} alt="" draggable={false} />
    </span>
  );
}

function Page({ kicker, title, children }: { kicker?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="screen">
      {kicker ? <div className="kicker">{kicker}</div> : null}
      <h1 className="title" data-focus="" tabIndex={-1}>
        {title}
      </h1>
      {children}
    </div>
  );
}

function patchUi(setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>, key: string, value: unknown) {
  setUi((current) => ({ ...current, [key]: value }));
}

export function AcademyDeck({ module }: { module: AcademyModule }) {
  const notesKey = `lp7-${module.id}-notes`;
  const uiKey = `lp7-${module.id}-ui`;
  const screens = module.screens;
  const [index, setIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>(() => readJson(notesKey, {}));
  const [ui, setUi] = useState<Record<string, unknown>>(() => readJson(uiKey, {}));
  const [quiz, setQuiz] = useState<QuizState>({ answers: [], done: false, score: 0, passed: false, wrong: [] });
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const seenPosted = useRef(new Set<string>());
  const toastTimer = useRef(0);

  useEffect(() => {
    const seen: Record<string, boolean> = {};
    for (const screen of screens) seen[screen.id] = screen.seen;
    setVisited(seen);
    const last = module.lastSlideId;
    const start = last ? Math.max(0, screens.findIndex((screen) => screen.id === last)) : 0;
    setIndex(start);
    if (module.quiz.last) {
      setQuiz({
        answers: module.quiz.last.answers,
        done: true,
        score: module.quiz.last.score,
        passed: module.quiz.passed || module.quiz.last.passed,
        wrong: module.quiz.last.wrong,
      });
    } else if (module.quiz.passed) {
      setQuiz((current) => ({ ...current, passed: true, score: module.quiz.best ?? 0 }));
    }
    if (start > 0) {
      setToast("Welcome back — resuming where you left off");
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(""), 2200);
    }
    // Resume once when this module opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module.id]);

  const screen = screens[index];
  const nextScreen = screens[index + 1];
  const narration = useCourseNarration(screen?.id ?? "", screen?.audio ?? null, screen?.transcript ?? "", nextScreen?.audio ?? null);

  useEffect(() => {
    if (!screen) return;
    setVisited((current) => ({ ...current, [screen.id]: true }));
    if (seenPosted.current.has(screen.id)) return;
    seenPosted.current.add(screen.id);
    api(`/api/course/slides/${screen.id}/seen`, { method: "POST", body: "{}" }).catch(() => undefined);
  }, [screen]);

  useEffect(() => {
    try {
      localStorage.setItem(notesKey, JSON.stringify(notes));
      localStorage.setItem(uiKey, JSON.stringify(ui));
    } catch {
      /* ignore */
    }
  }, [notes, ui, notesKey, uiKey]);

  const sectionName = module.sections.find((section) => section.id === screen?.sec)?.name ?? "";
  const seenCount = screens.filter((item) => visited[item.id]).length;
  const last = index === screens.length - 1;
  const gated = Boolean(screen?.id.endsWith("-result") && !quiz.passed);
  const answered = quiz.answers.filter((value) => value !== undefined).length;
  const moduleNumber = module.id === "tfp-m2" ? 2 : module.id === "coaches-m3" ? 3 : module.id === "hris-m5" ? 5 : 4;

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
    if (answered < module.quiz.questions.length || quiz.done) return;
    try {
      const grade = await api<{ score: number; total: number; passed: boolean; wrong: number[] }>(`/api/course/modules/${module.id}/quiz`, {
        method: "POST",
        body: JSON.stringify({ answers: quiz.answers }),
      });
      setQuiz((current) => ({ ...current, done: true, score: grade.score, passed: grade.passed || current.passed, wrong: grade.wrong }));
      goId(`${module.id === "tfp-m2" ? "m2" : module.id === "coaches-m3" ? "m3" : module.id === "hris-m5" ? "m5" : "m4"}-result`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not score the assessment.");
    }
  }

  if (!screen) return <Loading label="Opening the course…" />;
  const progress = screens.length ? Math.round((seenCount / screens.length) * 100) : 0;
  const prefix = module.id === "tfp-m2" ? "m2" : module.id === "coaches-m3" ? "m3" : module.id === "hris-m5" ? "m5" : "m4";

  return (
    <div className="lp7-course course-deck">
      <header className="deck-top">
        <img className="logo" src={img("logo")} alt="LP7" />
        <div className="ttl">
          LP7 SALES ACADEMY · MODULE {moduleNumber}
          <b>{sectionName}</b>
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
        <AcademyScreen
          screen={screen}
          screens={screens}
          view={ACADEMY_VIEWS[screen.id]}
          ui={ui}
          setUi={setUi}
          notes={notes}
          setNotes={setNotes}
          quiz={quiz}
          setQuiz={setQuiz}
          questions={module.quiz.questions}
          answered={answered}
          prefix={prefix}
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
            <button className="btn small deck-auto" type="button" aria-pressed={narration.auto} title="When on, narration starts automatically on each screen after you press Listen once" onClick={narration.toggleAuto}>
              <span className="lbl">{narration.auto ? "Auto-play on" : "Auto-play off"}</span>
            </button>
            <select className="deck-speed" aria-label="Narration speed" value={narration.rate} onChange={(event) => narration.setRate(Number(event.target.value) as CourseRate)}>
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
            {module.sections.map((section) => (
              <div key={section.id}>
                <div className="sec">{section.name}</div>
                {screens.map((item, itemIndex) =>
                  item.sec === section.id ? (
                    <button key={item.id} type="button" className={`it${itemIndex === index ? " cur" : ""}${visited[item.id] ? " vis" : ""}`} onClick={() => go(itemIndex)}>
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

function AcademyScreen({
  screen,
  screens,
  view,
  ui,
  setUi,
  notes,
  setNotes,
  quiz,
  setQuiz,
  questions,
  answered,
  prefix,
  onNext,
  onGoId,
  onSubmit,
}: {
  screen: Screen;
  screens: Screen[];
  view: AcademyView | undefined;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  notes: Record<string, string>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  quiz: QuizState;
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  questions: QuizQuestion[];
  answered: number;
  prefix: string;
  onNext: () => void;
  onGoId: (id: string) => void;
  onSubmit: () => void;
}) {
  if (!view) {
    return (
      <Page title={screen.title}>
        <p>{screen.transcript}</p>
      </Page>
    );
  }
  if (view.kind === "title") {
    return (
      <div className="screen dk tscr">
        <img className="t-logo" src={img("logo")} alt="LP7" />
        <div className="inner">
          <div className="t-kicker">{String(view.kicker ?? "")}</div>
          <h1 className="t-h1" data-focus="" tabIndex={-1}>
            {view.title}
          </h1>
          <p className="t-sub">{String(view.subtitle ?? "")}</p>
          <p className="t-based">{String(view.based ?? "")}</p>
          <button className="btn gold" type="button" onClick={onNext}>
            {String(view.start ?? "Start module  →")}
          </button>
          <div className="t-tag">{String(view.tagline ?? "")}</div>
        </div>
      </div>
    );
  }
  if (view.kind === "section" || view.kind === "assess") {
    return (
      <div className="screen dk">
        <div className="inner">
          <div className="sec-row">
            <div className="sec-num">{view.kind === "assess" ? "✓" : String(view.num ?? "")}</div>
            <div>
              <h1 className="sec-h" data-focus="" tabIndex={-1}>
                {view.title}
              </h1>
              <p className="sec-s">{String(view.subtitle ?? "")}</p>
              {view.kind === "assess" ? (
                <p style={{ marginTop: 22 }}>
                  <button className="btn gold" type="button" onClick={onNext}>
                    {String(view.begin ?? "Begin the assessment  →")}
                  </button>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (view.kind === "objective") {
    const items = (view.items as { icon?: string; title: string; body: string }[]) ?? [];
    return (
      <Page kicker={String(view.kicker ?? "")} title={view.title}>
        <div className="card dark obj">
          <Icon name={String(view.icon ?? "")} />
          <p style={{ fontSize: "inherit" }}>{String(view.statement ?? "")}</p>
        </div>
        <div className="subh">{String(view.heading ?? "")}</div>
        <div className="grid g4">
          {items.map((item) => (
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
  if (view.kind === "agenda") {
    const texts = (view.texts as string[]) ?? [];
    const items: { n: string; title: string; detail: string; section: string }[] = [];
    for (let i = 0; i < texts.length; i++) {
      if (/^\d$/.test(texts[i] ?? "")) {
        const title = texts[i + 1] ?? "";
        const detail = texts[i + 2] ?? "";
        items.push({ n: texts[i]!, title, detail, section: `p${texts[i]}` === "p6" ? "assess" : `p${texts[i]}` });
        i += 2;
      }
    }
    return (
      <Page kicker={String(view.kicker ?? "")} title={view.title}>
        <div className="agenda">
          {items.map((item) => (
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
              <span className="num">{item.n}</span>
              <span>
                <b>{item.title}</b>
                <span>{item.detail}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="hint">Tip: select a part to jump to it, or use Next to go in order.</p>
      </Page>
    );
  }
  if (view.kind === "qc") return <QuickCheck view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "reflect") return <Reflect view={view} notes={notes} setNotes={setNotes} />;
  if (view.kind === "sample") return <Sample view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "table") return <TableView view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "flow") return <FlowView view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "practice") return <PracticeView view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "shot") return <ShotView view={view} />;
  if (view.kind === "pipeline") return <PipelineView view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "checklist") return <ChecklistView view={view} ui={ui} setUi={setUi} storeKey={screen.id} />;
  if (view.kind === "quiz") {
    return <QuizPage title={view.title} indexes={(view.indexes as number[]) ?? []} questions={questions} quiz={quiz} setQuiz={setQuiz} answered={answered} onSubmit={onSubmit} onGoId={onGoId} prefix={prefix} />;
  }
  if (view.kind === "result") return <ResultScreen quiz={quiz} questions={questions} setQuiz={setQuiz} onNext={onNext} onGoId={onGoId} prefix={prefix} />;
  if (view.kind === "takeaways") return <Takeaways view={view} quiz={quiz} onGoId={onGoId} prefix={prefix} />;
  return <CopyScreen view={view} />;
}

function CopyScreen({ view }: { view: AcademyView }) {
  const cards = (view.cards as { icon?: string; title: string; body: string }[] | undefined) ?? [];
  const texts = (view.texts as string[] | undefined) ?? [];
  const icons = (view.icons as string[] | undefined) ?? [];
  const lines = cards.length ? [] : texts;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      {cards.length ? (
        <div className={`grid g${Math.min(3, Number(view.cols) || 3)}`}>
          {cards.map((card) => (
            <div key={card.title} className="card">
              <Icon name={card.icon} />
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid g2">
          {lines.map((line, index) => (
            <div key={`${line}-${index}`} className="card">
              <Icon name={icons[index]} />
              <p>{line}</p>
            </div>
          ))}
        </div>
      )}
    </Page>
  );
}

function QuickCheck({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const items = (view.items as { prompt: string; answer: number; options?: string[] }[]) ?? [];
  const shared = (view.options as string[] | undefined) ?? [];
  const picks = (ui[storeKey] as Record<number, number> | undefined) ?? {};
  const answered = items.filter((_, index) => picks[index] !== undefined).length;
  const right = items.filter((item, index) => picks[index] === item.answer).length;
  const summary =
    answered < items.length
      ? `${answered} of ${items.length} answered`
      : `${right === items.length ? `All ${items.length} correct. ` : `${right} of ${items.length} correct. `}${right < items.length ? "Review the slides again for any you missed." : ""}`;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <p className="lead">{String(view.lead ?? "")}</p>
      <div className="qc">
        {items.map((item, index) => {
          const options = item.options ?? shared;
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
                  <button key={option} className="opt" type="button" aria-pressed={pick === optionIndex} onClick={() => patchUi(setUi, storeKey, { ...picks, [index]: optionIndex })}>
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

function Reflect({
  view,
  notes,
  setNotes,
}: {
  view: AcademyView;
  notes: Record<string, string>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  const prompts = (view.prompts as string[]) ?? [];
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <div className="card dark reflect">
        <Icon name={String(view.icon ?? "")} />
        <div>
          <h2>{String(view.heading ?? "Pause and reflect")}</h2>
          <p style={{ fontSize: 15.5 }}>{String(view.intro ?? "")}</p>
        </div>
      </div>
      <div className="prompts">
        {prompts.map((prompt, index) => {
          const key = `${view.title}-${index}`;
          return (
            <div key={prompt} className="prompt">
              <div className="q">
                <span className="num">{index + 1}</span>
                <span>{prompt}</span>
              </div>
              <textarea aria-label={`Your notes for question ${index + 1}`} placeholder={NOTES_PLACEHOLDER} value={notes[key] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [key]: event.target.value }))} />
            </div>
          );
        })}
      </div>
    </Page>
  );
}

function FlowView({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const texts = (view.texts as string[]) ?? [];
  const steps: { name: string; detail: string }[] = [];
  for (let i = 0; i < texts.length; i++) {
    if (/^\d$/.test(texts[i] ?? "") && texts[i + 1] && !/^\d$/.test(texts[i + 1] ?? "")) {
      steps.push({ name: texts[i + 1]!, detail: texts[i + 2] && !/^\d$/.test(texts[i + 2] ?? "") ? texts[i + 2]! : "" });
    }
  }
  const open = typeof ui[storeKey] === "number" ? (ui[storeKey] as number) : null;
  const rule = texts.find((text) => text.length > 80) ?? "";
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <div className="flow">
        {steps.map((step, index) => (
          <button key={step.name} className="st" type="button" aria-expanded={open === index} onClick={() => patchUi(setUi, storeKey, open === index ? null : index)}>
            <span className="chev">{index + 1}</span>
            <span>
              <b>{step.name}</b>
              <span>{step.detail}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="hint">Select a step to open its detail.</p>
      {open !== null && steps[open] ? (
        <div className="card flow-open">
          <h3>{steps[open]?.name}</h3>
          <p>{steps[open]?.detail}</p>
        </div>
      ) : null}
      {rule ? (
        <div className="rule">
          <b>Remember: </b>
          {rule}
        </div>
      ) : null}
    </Page>
  );
}

function TableView({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  if (view.flips) {
    const flipped = (ui[storeKey] as Record<number, boolean> | undefined) ?? {};
    function all(value: boolean) {
      const next: Record<number, boolean> = {};
      OBJECTION_FLIPS.forEach((_, index) => {
        next[index] = value;
      });
      patchUi(setUi, storeKey, next);
    }
    return (
      <Page kicker={String(view.kicker ?? "")} title={view.title}>
        <div className="grid g2">
          {OBJECTION_FLIPS.map((card, index) => (
            <button key={card.say} className="flip" type="button" aria-pressed={Boolean(flipped[index])} aria-label="Objection card. Select to flip and see what you ask." onClick={() => patchUi(setUi, storeKey, { ...flipped, [index]: !flipped[index] })}>
              <div className="in">
                <div className="face f">
                  <span className="lbl">When they say…</span>
                  <q>{card.say}</q>
                  <span className="tap">Tap to flip and see what you ask  ↻</span>
                </div>
                <div className="face b">
                  <span className="lbl">You ask…</span>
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
            Flip all
          </button>
          <button className="btn small" type="button" onClick={() => all(false)}>
            Reset
          </button>
        </div>
      </Page>
    );
  }
  const headers = (view.headers as string[]) ?? [];
  const rows = (view.rows as string[][]) ?? [];
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      {view.lead ? <p className="lead">{String(view.lead)}</p> : null}
      <div className="table-wrap">
        <table className="deck-table">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header || "row"}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((cell, index) => (
                  <td key={`${cell}-${index}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}

function Sample({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const lines = SAMPLE_CALLS[String(view.sample) as keyof typeof SAMPLE_CALLS] ?? [];
  const shown = typeof ui[storeKey] === "number" ? (ui[storeKey] as number) : 1;
  const done = shown >= lines.length;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <div className="call" aria-live="polite">
        {lines.slice(0, shown).map((line, index) => (
          <div key={`${line.speaker}-${index}`} className={`msg ${line.speaker === "Agent" ? "agent" : "reg"}`}>
            <b>{line.speaker}: </b>
            {line.text}
            {"tag" in line && line.tag ? <span className="tag">{line.tag}</span> : null}
          </div>
        ))}
      </div>
      <div className="call-bar">
        <button className="btn primary" type="button" disabled={done} onClick={() => patchUi(setUi, storeKey, Math.min(lines.length, shown + 1))}>
          {done ? "End of call" : "Next line  ▸"}
        </button>
        <button className="btn" type="button" onClick={() => patchUi(setUi, storeKey, done ? 1 : lines.length)}>
          {done ? "Replay from start" : "Show whole call"}
        </button>
        <span className="cnt">
          {shown} of {lines.length} lines
        </span>
      </div>
    </Page>
  );
}

function PracticeView({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const module = String(view.module ?? "");
  const steps =
    module === "m2"
      ? ["Confirm your coach", "Build the cheat sheet", "Map the funnel", "Plan your week"]
      : module === "m3"
        ? ["Open all three plans", "Build the comparison sheet", "Write your lines", "Plan the next events"]
        : ["Write two scripts", "Record two calls", "Self-score", "Submit"];
  const items =
    module === "m2"
      ? [
          "Coach name, brand and target audience",
          "Current or next event, with dates",
          "Free, low-ticket and high-ticket offers",
          "Prices, tiers and payment plans",
          "Registration and checkout links",
          "Approved intro line for this coach",
          "Who to ask when something isn't listed",
          "Events in Manila time, plus calling windows",
        ]
      : module === "m3"
        ? [
            "Brand and audience for each coach",
            "Main front-end events",
            "Ticket tiers and prices (from the plan)",
            "Upgrade paths and any upgrade rules",
            "High-ticket offer, price and deposit",
            "Where to find sales and checkout links",
            "Next three events, in Manila time",
            "An intro line and an offer line for each coach",
          ]
        : [
            "Lead talked more than I did",
            "Transition used the lead's own words",
            "Presented only what solved their problems",
            'Asked a committing question + "why?"',
            "Quoted prices accurately from the plan",
            "Handled the objection with the 6 steps",
            "Got payment or a next step with a time",
            "Scripts, recordings and word tracks ready for the trainer",
          ];
  const checked = (ui[storeKey] as Record<number, boolean> | undefined) ?? {};
  const count = items.filter((_, index) => checked[index]).length;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <div className="prac">
        <div className="card dark" style={{ padding: 22 }}>
          <h2 style={{ fontFamily: "var(--serif)", color: "var(--gold)", margin: "0 0 16px", fontSize: 24 }}>Your steps</h2>
          {steps.map((step, index) => (
            <div key={step} className="pstep">
              <span className="num">{index + 1}</span>
              <div>
                <b>{step}</b>
              </div>
            </div>
          ))}
        </div>
        <div>
          <h2 style={{ fontFamily: "var(--serif)", margin: "0 0 4px", fontSize: 24 }}>Checklist</h2>
          <div className="prog-s" aria-live="polite">
            {count} of {items.length} items checked
          </div>
          {items.map((item, index) => (
            <button key={item} className="chk" type="button" aria-pressed={Boolean(checked[index])} onClick={() => patchUi(setUi, storeKey, { ...checked, [index]: !checked[index] })}>
              <span className="box">✓</span>
              <span>{item}</span>
            </button>
          ))}
        </div>
      </div>
      {module === "m4" ? (
        <p className="practice-link">
          <Link className="btn gold" to="/practice/nepq-close-low-ticket">
            Practice low-ticket close
          </Link>
          <Link className="btn gold" to="/practice/nepq-close-high-ticket">
            Practice high-ticket close
          </Link>
        </p>
      ) : null}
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
  prefix,
}: {
  title: string;
  indexes: number[];
  questions: QuizQuestion[];
  quiz: QuizState;
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  answered: number;
  onSubmit: () => void;
  onGoId: (id: string) => void;
  prefix: string;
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
          <button className="btn" type="button" onClick={() => onGoId(`${prefix}-result`)}>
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
  prefix,
}: {
  quiz: QuizState;
  questions: QuizQuestion[];
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>;
  onNext: () => void;
  onGoId: (id: string) => void;
  prefix: string;
}) {
  if (!quiz.done) {
    return (
      <Page kicker={RESULT_COPY.kicker} title="Your result">
        <div className={`result${quiz.passed ? " pass" : ""}`} style={quiz.passed ? undefined : { background: "var(--sand)" }}>
          <h2>{quiz.passed ? `You passed this assessment earlier${quiz.score ? ` (${quiz.score}/10)` : ""}.` : RESULT_COPY.notSubmitted}</h2>
          <p style={{ margin: "10px 0 0" }}>{RESULT_COPY.notSubmittedHint}</p>
          <p style={{ margin: "16px 0 0" }}>
            <button className="btn primary" type="button" onClick={() => onGoId(`${prefix}-quiz1`)}>
              {RESULT_COPY.goToQ1}
            </button>
          </p>
        </div>
      </Page>
    );
  }
  return (
    <Page kicker={RESULT_COPY.kicker} title="Your result">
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
                onGoId(`${prefix}-quiz1`);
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

function ShotView({ view }: { view: AcademyView }) {
  const notes = (view.notes as string[] | undefined) ?? [];
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      <figure className="hris-shot">
        <img src={String(view.src ?? "")} alt={String(view.alt ?? view.title)} />
        {view.caption ? <figcaption>{String(view.caption)}</figcaption> : null}
      </figure>
      {notes.length ? (
        <div className="grid g2" style={{ marginTop: 16 }}>
          {notes.map((note) => (
            <div key={note} className="card">
              <p>{note}</p>
            </div>
          ))}
        </div>
      ) : null}
    </Page>
  );
}

function PipelineView({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const stages = (view.stages as { name: string; detail: string }[]) ?? [];
  const open = typeof ui[storeKey] === "number" ? (ui[storeKey] as number) : 0;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      {view.lead ? <p className="lead">{String(view.lead)}</p> : null}
      <div className="hris-pipeline" role="tablist" aria-label="Invoice stages">
        {stages.map((stage, index) => (
          <button key={stage.name} className={`hris-stage${open === index ? " on" : ""}`} type="button" role="tab" aria-selected={open === index} onClick={() => patchUi(setUi, storeKey, index)}>
            <span className="num">{index + 1}</span>
            <b>{stage.name}</b>
          </button>
        ))}
      </div>
      {stages[open] ? (
        <div className="card flow-open">
          <h3>{stages[open]?.name}</h3>
          <p>{stages[open]?.detail}</p>
        </div>
      ) : null}
    </Page>
  );
}

function ChecklistView({
  view,
  ui,
  setUi,
  storeKey,
}: {
  view: AcademyView;
  ui: Record<string, unknown>;
  setUi: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  storeKey: string;
}) {
  const items = (view.items as { title: string; owner?: string; body: string }[]) ?? [];
  const checked = (ui[storeKey] as Record<number, boolean> | undefined) ?? {};
  const count = items.filter((_, index) => checked[index]).length;
  return (
    <Page kicker={String(view.kicker ?? "")} title={view.title}>
      {view.lead ? <p className="lead">{String(view.lead)}</p> : null}
      <div className="prog-s" aria-live="polite">
        {count} of {items.length} items checked
      </div>
      {items.map((item, index) => (
        <button key={item.title} className="chk hris-check" type="button" aria-pressed={Boolean(checked[index])} onClick={() => patchUi(setUi, storeKey, { ...checked, [index]: !checked[index] })}>
          <span className="box">✓</span>
          <span>
            <b>{item.title}</b>
            {item.owner ? <small>{item.owner}</small> : null}
            <span>{item.body}</span>
          </span>
        </button>
      ))}
    </Page>
  );
}

function Takeaways({ view, quiz, onGoId, prefix }: { view: AcademyView; quiz: QuizState; onGoId: (id: string) => void; prefix: string }) {
  const items = (view.items as { title: string; body: string }[]) ?? [];
  const ok = quiz.passed;
  return (
    <div className="screen dk">
      <div className="inner">
        <h1 className="sec-h" style={{ textAlign: "center", marginBottom: 22 }} data-focus="" tabIndex={-1}>
          {view.title}
        </h1>
        <div className="tk">
          {items.map((item, index) => (
            <div key={item.title} className="card">
              <span className="num">{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
        <p className="next">{String(view.next ?? "")}</p>
        <div className={`banner ${ok ? "ok" : "warn"}`}>{ok ? TAKEAWAYS_COPY.passed : TAKEAWAYS_COPY.needPass}</div>
        <div className="toolbar">
          {ok ? null : (
            <button className="btn gold" type="button" onClick={() => onGoId(quiz.done ? `${prefix}-result` : `${prefix}-quiz1`)}>
              {TAKEAWAYS_COPY.goAssess}
            </button>
          )}
          <button className="btn" type="button" style={{ color: "#fff", borderColor: "var(--gold)" }} onClick={() => onGoId(`${prefix}-title`)}>
            {TAKEAWAYS_COPY.review}
          </button>
        </div>
      </div>
    </div>
  );
}
