import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api.ts";
import {
  DEFAULT_SPEECH_RATE,
  parseSpeechRate,
  SPEECH_RATE_KEY,
  SPEECH_RATES,
  speechRateLabel,
  shouldRetryMissionAudio,
} from "../../shared/live/speech.ts";
import { ErrorNote, Loading } from "../ui.tsx";

type Block =
  | { kind: "text"; text: string }
  | { kind: "callout"; text: string }
  | { kind: "cards"; items: { title: string; body: string; image?: string }[] }
  | { kind: "compare"; left: string; right: string; leftImage?: string; rightImage?: string; rows: [string, string][] }
  | { kind: "stages"; items: { title: string; detail: string; questions?: string[] }[] }
  | { kind: "dialogue"; lines: { speaker: string; text: string; tag?: string }[] }
  | { kind: "checks"; prompt: string; options: string[]; items: { prompt: string; answer: number }[] }
  | { kind: "prompts"; items: string[] }
  | { kind: "steps"; items: { title: string; body: string }[] }
  | { kind: "split"; leftTitle: string; rightTitle: string; leftImage?: string; rightImage?: string; left: string[]; right: string[] };

type Slide = {
  id: string;
  title: string;
  transcript: string;
  audio: string | null;
  blocks: Block[];
  seen: boolean;
};

type Lesson = {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  scenarioId: string | null;
  status: string;
  slides: Slide[];
};

type QuizQuestion = { id: string; prompt: string; choices: string[]; reviewSlideId: string };

type CourseModule = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  minutes: number;
  passCorrect: number;
  quizIntro: string;
  quizNarration: { id: string; transcript: string; audio: string | null }[];
  quiz: { questions: QuizQuestion[]; best: number | null; passed: boolean; attempts: number };
  lessons: Lesson[];
};

type CoursePayload = { modules: CourseModule[] };

export function CourseHome() {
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
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">LP7 Sales Academy</p>
        <h1>Course</h1>
        <p className="lede">NEPQ Selling Foundations, taught as slides you can read and hear. Finish every lesson, then pass the assessment.</p>
      </header>
      {data.modules.map((module) => (
        <section key={module.id} className="stack">
          <header>
            <p className="eyebrow">{module.subtitle}</p>
            <h2>{module.title}</h2>
            <p>{module.summary}</p>
            <p className="quiet">{module.minutes} minutes · pass the assessment with {module.passCorrect} correct</p>
          </header>
          <div className="card-grid">
            {module.lessons.map((lesson) => {
              const seen = lesson.slides.filter((slide) => slide.seen).length;
              return (
                <Link key={lesson.id} to={`/course/${module.id}/${lesson.id}`} className="feature-card">
                  <p className="eyebrow">{lesson.status === "completed" ? "Complete" : lesson.status === "in_progress" ? "In progress" : "Not started"}</p>
                  <h2>{lesson.title}</h2>
                  <p>{lesson.summary}</p>
                  <small>
                    {seen}/{lesson.slides.length} slides · {lesson.minutes} min
                  </small>
                </Link>
              );
            })}
            <Link to={`/course/${module.id}/quiz`} className="feature-card">
              <p className="eyebrow">{module.quiz.passed ? "Passed" : module.quiz.attempts ? "In progress" : "Not started"}</p>
              <h2>Assessment</h2>
              <p>{module.quiz.questions.length} questions. {module.passCorrect} correct to pass.</p>
              <small>{module.quiz.best === null ? "Not taken" : `Best ${module.quiz.best}/${module.quiz.questions.length}`}</small>
            </Link>
          </div>
        </section>
      ))}
    </div>
  );
}

export function CourseLessonPage() {
  const { moduleId, lessonId } = useParams();
  const [params] = useSearchParams();
  const [data, setData] = useState<CoursePayload | null>(null);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api<CoursePayload>("/api/course")
      .then((payload) => {
        setData(payload);
        const lesson = payload.modules.find((item) => item.id === moduleId)?.lessons.find((item) => item.id === lessonId);
        const requested = params.get("slide");
        const requestedIndex = lesson?.slides.findIndex((slide) => slide.id === requested) ?? -1;
        const firstUnseen = lesson?.slides.findIndex((slide) => !slide.seen) ?? 0;
        setIndex(requestedIndex >= 0 ? requestedIndex : Math.max(0, firstUnseen));
        setReady(true);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the lesson."));
  }, [moduleId, lessonId, params]);

  const module = data?.modules.find((item) => item.id === moduleId);
  const lesson = module?.lessons.find((item) => item.id === lessonId);
  const slide = lesson?.slides[index];

  useEffect(() => {
    if (!slide || slide.seen) return;
    api(`/api/course/slides/${slide.id}/seen`, { method: "POST", body: "{}" }).catch(() => undefined);
  }, [slide]);

  if (error) return <ErrorNote message={error} />;
  if (!ready || !data) return <Loading label="Opening the lesson…" />;
  if (!module || !lesson || !slide) return <ErrorNote message="That lesson is not in the course." />;

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/course">Course</Link> · {module.title}
      </p>
      <header className="hero">
        <h1>{lesson.title}</h1>
        <p className="lede">{lesson.summary}</p>
        <p className="quiet">
          Slide {index + 1} of {lesson.slides.length}
        </p>
        <NarrationBar clips={[{ id: slide.id, audio: slide.audio, transcript: slide.transcript }]} />
      </header>
      <article className="sheet course-slide" aria-live="polite">
        <h2>{slide.title}</h2>
        {slide.blocks.map((block, blockIndex) => (
          <BlockView key={`${slide.id}-${blockIndex}`} block={block} />
        ))}
        <h3>Transcript</h3>
        <p>{slide.transcript}</p>
      </article>
      {lesson.scenarioId ? (
        <p>
          <Link className="btn" to={`/practice/${lesson.scenarioId}`}>
            Practice this call
          </Link>
        </p>
      ) : null}
      <div className="actions">
        <button className="btn secondary" type="button" disabled={index === 0} onClick={() => setIndex((current) => current - 1)}>
          Previous slide
        </button>
        <button className="btn" type="button" disabled={index >= lesson.slides.length - 1} onClick={() => setIndex((current) => current + 1)}>
          Next slide
        </button>
      </div>
      <ol className="course-slide-list">
        {lesson.slides.map((item, itemIndex) => (
          <li key={item.id}>
            <button type="button" className={itemIndex === index ? "on" : undefined} aria-current={itemIndex === index ? "true" : undefined} onClick={() => setIndex(itemIndex)}>
              {item.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CourseQuizPage() {
  const { moduleId } = useParams();
  const [data, setData] = useState<CoursePayload | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean; wrong: number[] } | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    api<CoursePayload>("/api/course")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the assessment."));
  }, [moduleId]);

  const module = data?.modules.find((item) => item.id === moduleId);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the assessment…" />;
  if (!module) return <ErrorNote message="That assessment is not in the course." />;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!module) return;
    setPending(true);
    setError("");
    try {
      const grade = await api<{ score: number; total: number; passed: boolean; wrong: number[] }>(`/api/course/modules/${module.id}/quiz`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setResult(grade);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not score the assessment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/course">Course</Link> · {module.title}
      </p>
      <header className="hero">
        <h1>Assessment</h1>
        <p className="lede">{module.quizIntro}</p>
        <p className="quiet">
          {module.quiz.passed ? "You have already passed. " : ""}
          {module.quiz.best === null ? "Not taken yet." : `Best score ${module.quiz.best}/${module.quiz.questions.length}.`} Need {module.passCorrect} correct.
        </p>
        <NarrationBar clips={module.quizNarration} />
      </header>
      <form className="stack" onSubmit={(event) => void submit(event)}>
        {module.quiz.questions.map((question, index) => (
          <fieldset key={question.id} className="sheet">
            <legend>
              {index + 1}. {question.prompt}
            </legend>
            {question.choices.map((choice, choiceIndex) => (
              <label key={choice}>
                <input
                  type="radio"
                  name={question.id}
                  checked={answers[index] === choiceIndex}
                  onChange={() =>
                    setAnswers((current) => {
                      const next = current.slice();
                      next[index] = choiceIndex;
                      return next;
                    })
                  }
                />
                {choice}
              </label>
            ))}
            {result?.wrong.includes(index) ? (
              <p>
                Not correct.{" "}
                <ReviewLink module={module} slideId={question.reviewSlideId} />
              </p>
            ) : null}
          </fieldset>
        ))}
        <button className="btn" type="submit" disabled={pending || answers.filter((value) => value !== undefined).length < module.quiz.questions.length}>
          {pending ? "Scoring…" : "Submit assessment"}
        </button>
      </form>
      {result ? (
        <section className="mission-done" data-testid="course-quiz-result">
          <h2>
            {result.score}/{result.total}
          </h2>
          <p>{result.passed ? "Passed. This module is complete." : `Not passed yet. You need ${module.passCorrect} correct.`}</p>
        </section>
      ) : null}
      {error ? <ErrorNote message={error} /> : null}
    </div>
  );
}

function ReviewLink({ module, slideId }: { module: CourseModule; slideId: string }) {
  const lesson = module.lessons.find((item) => item.slides.some((slide) => slide.id === slideId));
  if (!lesson) return null;
  return <Link to={`/course/${module.id}/${lesson.id}?slide=${slideId}`}>Review this topic</Link>;
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === "text") return <p>{block.text}</p>;
  if (block.kind === "callout") return <aside className="live-warn">{block.text}</aside>;
  if (block.kind === "cards") {
    return (
      <div className="card-grid">
        {block.items.map((item) => (
          <article key={item.title} className="card">
            {item.image ? <img src={item.image} alt="" /> : null}
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    );
  }
  if (block.kind === "compare") {
    return (
      <div className="course-compare">
        <div>
          <h3>{block.leftImage ? <img src={block.leftImage} alt="" /> : null}{block.left}</h3>
          <ul>{block.rows.map((row) => <li key={row[0]}>{row[0]}</li>)}</ul>
        </div>
        <div>
          <h3>{block.rightImage ? <img src={block.rightImage} alt="" /> : null}{block.right}</h3>
          <ul>{block.rows.map((row) => <li key={row[1]}>{row[1]}</li>)}</ul>
        </div>
      </div>
    );
  }
  if (block.kind === "stages") {
    return (
      <div className="stack">
        {block.items.map((item) => (
          <article key={item.title} className="card">
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
            {item.questions ? (
              <ul>
                {item.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    );
  }
  if (block.kind === "dialogue") {
    return (
      <div className="stack">
        {block.lines.map((line, index) => (
          <p key={`${line.speaker}-${index}`}>
            <strong>{line.speaker}:</strong> {line.text} {line.tag ? <small>· {line.tag}</small> : null}
          </p>
        ))}
      </div>
    );
  }
  if (block.kind === "checks") return <QuickCheck block={block} />;
  if (block.kind === "prompts") {
    return (
      <ol>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  if (block.kind === "steps") {
    return (
      <ol>
        {block.items.map((item) => (
          <li key={item.title}>
            <strong>{item.title}.</strong> {item.body}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <div className="course-compare">
      <div>
        <h3>{block.leftImage ? <img src={block.leftImage} alt="" /> : null}{block.leftTitle}</h3>
        <ul>{block.left.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      {block.right.length > 0 ? (
        <div>
          <h3>{block.rightImage ? <img src={block.rightImage} alt="" /> : null}{block.rightTitle}</h3>
          <ul>{block.right.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : null}
    </div>
  );
}

function QuickCheck({ block }: { block: Extract<Block, { kind: "checks" }> }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  return (
    <div className="stack">
      <p>{block.prompt}</p>
      {block.items.map((item, index) => {
        const pick = picks[index];
        const verdict = pick === undefined ? "" : pick === item.answer ? "Correct." : "Not quite. Try another answer.";
        return (
          <fieldset key={item.prompt} className="sheet">
            <legend>
              {index + 1}. {item.prompt}
            </legend>
            <div className="actions">
              {block.options.map((option, optionIndex) => (
                <button
                  key={option}
                  type="button"
                  className="btn secondary"
                  aria-pressed={pick === optionIndex}
                  onClick={() => setPicks((current) => ({ ...current, [index]: optionIndex }))}
                >
                  {option}
                </button>
              ))}
            </div>
            {verdict ? <p role="status">{verdict}</p> : null}
          </fieldset>
        );
      })}
    </div>
  );
}

type Clip = { id: string; audio: string | null; transcript: string };

function readRate(): number {
  try {
    return parseSpeechRate(localStorage.getItem(SPEECH_RATE_KEY));
  } catch {
    return DEFAULT_SPEECH_RATE;
  }
}

function tune(audio: HTMLAudioElement, rate: number) {
  audio.preservesPitch = true;
  if ("webkitPreservesPitch" in audio) (audio as HTMLAudioElement & { webkitPreservesPitch: boolean }).webkitPreservesPitch = true;
  audio.playbackRate = rate;
}

function NarrationBar({ clips }: { clips: Clip[] }) {
  const clipsRef = useRef(clips);
  clipsRef.current = clips;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const tokenRef = useRef(0);
  const rateRef = useRef(readRate());
  const [rate, setRateState] = useState(rateRef.current);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");

  function halt() {
    releaseRef.current?.();
    releaseRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  useEffect(() => () => {
    tokenRef.current += 1;
    halt();
  }, [clips[0]?.id]);

  function setRate(next: number) {
    const parsed = parseSpeechRate(String(next));
    rateRef.current = parsed;
    setRateState(parsed);
    try {
      localStorage.setItem(SPEECH_RATE_KEY, String(parsed));
    } catch {
      /* ignore */
    }
    if (audioRef.current) tune(audioRef.current, parsed);
  }

  async function loadAura(clip: Clip, token: number): Promise<Blob | null> {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (tokenRef.current !== token) return null;
      let code = 0;
      try {
        const response = await fetch(`/api/course/audio?clip=${encodeURIComponent(clip.id)}`, { method: "POST", credentials: "same-origin" });
        code = response.status;
        if (response.ok) {
          const blob = await response.blob();
          if (blob.size >= 32) return blob;
          code = 502;
        }
      } catch {
        code = 0;
      }
      if (attempt === 0 && shouldRetryMissionAudio(code)) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      break;
    }
    return null;
  }

  function speak(text: string, token: number) {
    if (tokenRef.current !== token || !("speechSynthesis" in window)) return Promise.resolve();
    window.speechSynthesis.cancel();
    return new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rateRef.current;
      const finish = () => {
        releaseRef.current = null;
        resolve();
      };
      releaseRef.current = finish;
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    });
  }

  function playBlob(blob: Blob, token: number) {
    if (tokenRef.current !== token) return Promise.resolve();
    const url = URL.createObjectURL(blob);
    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(url);
      audioRef.current = audio;
      const finish = () => {
        releaseRef.current = null;
        URL.revokeObjectURL(url);
        resolve();
      };
      releaseRef.current = finish;
      audio.onended = finish;
      audio.onerror = () => {
        releaseRef.current = null;
        URL.revokeObjectURL(url);
        reject(new Error("voice"));
      };
      tune(audio, rateRef.current);
      void audio.play().catch(() => reject(new Error("voice")));
    });
  }

  function playFile(src: string, token: number) {
    if (tokenRef.current !== token) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(src);
      audioRef.current = audio;
      const finish = () => {
        releaseRef.current = null;
        resolve();
      };
      releaseRef.current = finish;
      audio.onended = finish;
      audio.onerror = () => {
        releaseRef.current = null;
        reject(new Error("file"));
      };
      tune(audio, rateRef.current);
      audio.onplay = () => tune(audio, rateRef.current);
      void audio.play().catch(() => reject(new Error("file")));
    });
  }

  async function run() {
    const token = ++tokenRef.current;
    halt();
    setStatus("playing");
    const list = clipsRef.current;
    for (let index = 0; index < list.length; index += 1) {
      const clip = list[index];
      if (!clip || tokenRef.current !== token) return;
      const next = list[index + 1];
      if (next?.audio) {
        const preload = new Audio(next.audio);
        preload.preload = "auto";
      }
      let played = false;
      if (clip.audio) {
        try {
          await playFile(clip.audio, token);
          played = true;
        } catch {
          played = false;
        }
      }
      if (!played && tokenRef.current === token) {
        const blob = await loadAura(clip, token);
        if (tokenRef.current !== token) return;
        if (blob) {
          try {
            await playBlob(blob, token);
            played = true;
          } catch {
            played = false;
          }
        }
      }
      if (!played) await speak(clip.transcript, token);
      if (tokenRef.current !== token) return;
    }
    if (tokenRef.current === token) setStatus("idle");
  }

  const playing = status === "playing";
  return (
    <div className="listen-controls" role="group" aria-label="Lesson narration">
      <button className="btn" type="button" aria-label="Listen to instructions" onClick={() => void run()}>
        Listen
      </button>
      <button
        className="btn secondary"
        type="button"
        aria-label={playing ? "Pause" : "Play"}
        onClick={() => {
          if (playing) {
            audioRef.current?.pause();
            if ("speechSynthesis" in window) window.speechSynthesis.pause();
            setStatus("paused");
            return;
          }
          if (status === "paused") {
            if (audioRef.current) void audioRef.current.play();
            else if ("speechSynthesis" in window) window.speechSynthesis.resume();
            setStatus("playing");
            return;
          }
          void run();
        }}
      >
        {playing ? "Pause" : "Play"}
      </button>
      <button
        className="btn secondary"
        type="button"
        aria-label="Stop"
        onClick={() => {
          tokenRef.current += 1;
          halt();
          setStatus("idle");
        }}
      >
        Stop
      </button>
      <div className="speed-picker" role="group" aria-label="Speaking speed">
        {SPEECH_RATES.map((value) => (
          <button key={value} type="button" className="text-button" aria-pressed={rate === value} aria-label={value === 1.15 ? "Normal plus, 1.15 times speed" : `${value} times speed`} onClick={() => setRate(value)}>
            {speechRateLabel(value)}
          </button>
        ))}
      </div>
    </div>
  );
}
