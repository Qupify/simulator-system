import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, type LessonDetail, type ModuleDetail, type QuizResult } from "../api.ts";
import { ErrorNote, LevelPill, Loading } from "../ui.tsx";

type Catalog = {
  modules: { id: string; title: string; level: ModuleDetail["module"]["level"]; summary: string; lessonCount: number; minutes: number }[];
};

export function TutorialsPage() {
  const [data, setData] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Catalog>("/api/modules")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading label="Opening the library…" />;
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">GoHighLevel</p>
        <h1>Learn the tool you sell from.</h1>
        <p className="lede">Eight modules. Each one ends in a short quiz. Mark a lesson done when you could do it in a live sub-account.</p>
      </header>
      <div className="card-grid">
        {data.modules.map((module, index) => (
          <Link key={module.id} to={`/learn/${module.id}`} className="feature-card">
            <span className="index">{String(index + 1).padStart(2, "0")}</span>
            <LevelPill level={module.level} />
            <h2>{module.title}</h2>
            <p>{module.summary}</p>
            <small>
              {module.lessonCount} lessons · {module.minutes} min
            </small>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ModulePage() {
  const { moduleId } = useParams();
  const [data, setData] = useState<ModuleDetail | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!moduleId) return;
    setResult(null);
    setAnswers({});
    api<ModuleDetail>(`/api/modules/${moduleId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, [moduleId]);

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;
  const module = data.module;
  const done = module.lessons.filter((lesson) => lesson.completed).length;

  async function submitQuiz(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const quiz = await api<QuizResult>("/api/quizzes", {
        method: "POST",
        body: JSON.stringify({ moduleId: module.id, answers }),
      });
      setResult(quiz);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not grade the quiz.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/learn">Learn</Link>
      </p>
      <header className="hero">
        <LevelPill level={module.level} />
        <h1>{module.title}</h1>
        <p className="lede">{module.summary}</p>
        <p>
          {done}/{module.lessons.length} lessons complete
          {module.quizBest ? ` · best quiz ${module.quizBest.score}/${module.quizBest.total}` : ""}
        </p>
      </header>
      <aside className="note">
        <strong>On a live call</strong>
        <p>{module.practice}</p>
      </aside>
      {module.liveMissions.length > 0 ? (
        <section>
          <h2>Do this in LP7 Demo</h2>
          <div className="card-grid">
            {module.liveMissions.map((mission) => (
              <Link key={mission.id} className="feature-card" to={`/live/${mission.id}`}>
                <span className="eyebrow">Live GHL · {mission.mode === "self" ? "Self-check" : "API check"}</span>
                <h2>{mission.title}</h2>
                <p>{mission.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {module.practiceMissions.length > 0 ? (
        <section>
          <h2>Practice this in the sandbox</h2>
          <div className="card-grid">
            {module.practiceMissions.map((mission) => (
              <Link key={mission.id} className="feature-card" to={`/sandbox/${mission.area}?mission=${mission.id}`}>
                <span className="eyebrow">{mission.areaLabel}</span>
                <h2>{mission.title}</h2>
                <p>{mission.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <ol className="lesson-index">
        {module.lessons.map((lesson, index) => (
          <li key={lesson.id}>
            <Link to={`/learn/${module.id}/lessons/${lesson.id}`}>
              <span className={lesson.completed ? "check done" : "check"} aria-hidden="true">
                {lesson.completed ? "✓" : index + 1}
              </span>
              <span>
                <strong>{lesson.title}</strong>
                <small>
                  {lesson.minutes} min · {lesson.objective}
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <form id="quiz" className="quiz" onSubmit={(event) => void submitQuiz(event)}>
        <h2>Quiz</h2>
        <p className="quiet">Answer from the lessons, not from a guess you would not say out loud.</p>
        {module.quiz.map((question, index) => (
          <fieldset key={question.id}>
            <legend>
              {index + 1}. {question.prompt}
            </legend>
            {question.choices.map((choice, choiceIndex) => {
              const picked = answers[question.id] === choiceIndex;
              const graded = result?.results.find((item) => item.id === question.id);
              const mark = graded ? (choiceIndex === graded.correctIndex ? "right" : picked ? "wrong" : "") : "";
              return (
                <label key={choice} className={`choice ${picked ? "picked" : ""} ${mark}`}>
                  <input
                    type="radio"
                    name={question.id}
                    checked={picked}
                    onChange={() => setAnswers((current) => ({ ...current, [question.id]: choiceIndex }))}
                    required
                  />
                  <span>{choice}</span>
                </label>
              );
            })}
            {result?.results.find((item) => item.id === question.id) ? (
              <p className="explain">{result.results.find((item) => item.id === question.id)?.explanation}</p>
            ) : null}
          </fieldset>
        ))}
        {error ? <ErrorNote message={error} /> : null}
        {result ? (
          <p className="score-line" data-testid="quiz-score">
            {result.score}/{result.total} · {result.percent}%
          </p>
        ) : null}
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Grading…" : result ? "Submit again" : "Submit quiz"}
        </button>
      </form>
    </div>
  );
}

export function LessonPage() {
  const { lessonId } = useParams();
  const [data, setData] = useState<LessonDetail | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!lessonId) return;
    api<LessonDetail>(`/api/lessons/${lessonId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, [lessonId]);

  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;
  const { lesson, module, next, quizId } = data;

  async function complete() {
    setPending(true);
    try {
      await api("/api/progress/lessons", {
        method: "POST",
        body: JSON.stringify({ lessonId: lesson.id }),
      });
      setData({ ...data!, lesson: { ...lesson, completed: true } });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save progress.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="stack lesson">
      <p className="eyebrow">
        <Link to={`/learn/${module.id}`}>{module.title}</Link>
      </p>
      <header className="hero">
        <h1>{lesson.title}</h1>
        <p className="lede">{lesson.objective}</p>
        <p className="quiet">{lesson.minutes} minutes</p>
      </header>
      <ol className="timeline">
        {lesson.steps.map((step, index) => (
          <li key={step.title}>
            <span>{index + 1}</span>
            <div>
              <h2>{step.title}</h2>
              <p>{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <aside className="note">
        <strong>Tips</strong>
        <ul>
          {lesson.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </aside>
      {data.missions.length > 0 ? (
        <aside className="note">
          <strong>Try it in the practice workspace</strong>
          <ul>
            {data.missions.map((mission) => (
              <li key={mission.id}>
                <Link to={`/sandbox/${mission.area}?mission=${mission.id}`}>
                  {mission.areaLabel}: {mission.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
      <div className="actions">
        {lesson.completed ? <p className="quiet">Lesson marked complete.</p> : null}
        <button className="btn" type="button" data-testid="complete-lesson" onClick={() => void complete()} disabled={pending || lesson.completed}>
          {lesson.completed ? "Completed" : pending ? "Saving…" : "Mark lesson complete"}
        </button>
        {next ? (
          <Link className="btn secondary" to={`/learn/${module.id}/lessons/${next.id}`}>
            Next: {next.title}
          </Link>
        ) : (
          <Link className="btn secondary" to={`/learn/${quizId ?? module.id}#quiz`}>
            Take the quiz
          </Link>
        )}
      </div>
    </article>
  );
}
