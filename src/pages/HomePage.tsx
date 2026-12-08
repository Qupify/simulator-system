import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatWhen, type Dashboard } from "../api.ts";
import { useAuth } from "../auth.tsx";
import { ErrorNote, LevelPill, Loading } from "../ui.tsx";

export function HomePage() {
  const auth = useAuth();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Dashboard>("/api/dashboard")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, []);

  if (error) return <ErrorNote message={error} />;
  if (!data || auth.status !== "ready") return <Loading label="Setting the floor…" />;

  const first = data.trainee.name.split(" ")[0];
  const lessonPct = data.lessonsTotal ? Math.round((100 * data.lessonsCompleted) / data.lessonsTotal) : 0;

  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Today on the floor</p>
        <h1>{first}, pick up where you left off.</h1>
        <p className="lede">
          {data.lessonsCompleted} of {data.lessonsTotal} lessons · {data.simulationsCompleted} scored{" "}
          {data.simulationsCompleted === 1 ? "call" : "calls"}
          {data.simulationAverage !== null ? ` · ${data.simulationAverage} average` : ""}
        </p>
      </header>

      <section className="stat-row">
        <article className="stat">
          <span>Lessons</span>
          <strong>
            {data.lessonsCompleted}
            <small>/{data.lessonsTotal}</small>
          </strong>
          <div className="meter-track" aria-hidden="true">
            <span className="meter-fill good" style={{ width: `${lessonPct}%` }} />
          </div>
        </article>
        <article className="stat">
          <span>Quiz average</span>
          <strong>{data.quizAverage === null ? "—" : `${data.quizAverage}%`}</strong>
          <small className="quiet">{data.quizzesTaken} attempt{data.quizzesTaken === 1 ? "" : "s"}</small>
        </article>
        <article className="stat">
          <span>Call average</span>
          <strong>{data.simulationAverage === null ? "—" : data.simulationAverage}</strong>
          <small className="quiet">out of 100</small>
        </article>
      </section>

      {data.next?.kind === "lesson" ? (
        <Link className="continue" to={`/learn/${data.next.moduleId}/lessons/${data.next.lessonId}`}>
          <span>Continue</span>
          <strong>{data.next.lessonTitle}</strong>
          <small>{data.next.moduleTitle}</small>
        </Link>
      ) : null}
      {data.next?.kind === "quiz" ? (
        <Link className="continue" to={`/learn/${data.next.moduleId}#quiz`}>
          <span>Quiz open</span>
          <strong>{data.next.moduleTitle}</strong>
          <small>Lessons are done. Take the check.</small>
        </Link>
      ) : null}
      {data.next === null ? (
        <Link className="continue" to="/practice">
          <span>Lessons complete</span>
          <strong>Run another call</strong>
          <small>The library is still there when you want a refresher.</small>
        </Link>
      ) : null}
      <Link className="continue" to="/live">
        <span>Live GHL</span>
        <strong>Practice in LP7 Demo</strong>
        <small>Missions open the real sub-account. Checks only read records that carry your marker.</small>
      </Link>
      <Link className="continue" to="/sandbox">
        <span>Practice workspace</span>
        <strong>Use Harbor Studio</strong>
        <small>Guided missions for the inbox, pipeline, workflows, and the rest of the account.</small>
      </Link>

      <section>
        <div className="section-head">
          <h2>Modules</h2>
          <Link to="/learn">All lessons</Link>
        </div>
        <div className="module-list">
          {data.modules.map((module) => (
            <Link key={module.id} to={`/learn/${module.id}`} className="row-card">
              <LevelPill level={module.level} />
              <span>
                <strong>{module.title}</strong>
                <small>
                  {module.lessonsDone}/{module.lessonCount} lessons
                  {module.quizBest !== null ? ` · quiz ${module.quizBest}%` : ""}
                </small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Recent calls</h2>
          <Link to="/practice">Practice</Link>
        </div>
        {data.recentSimulations.length === 0 ? (
          <p className="quiet">No calls yet. A short inbound scenario is the easiest first rep.</p>
        ) : (
          <ul className="plain-list">
            {data.recentSimulations.map((sim) => (
              <li key={sim.id}>
                <Link to={sim.status === "completed" ? `/calls/${sim.id}/score` : `/calls/${sim.id}`}>
                  <strong>{sim.title}</strong>
                  <small>
                    {formatWhen(sim.startedAt)}
                    {sim.overall !== null ? ` · ${sim.overall}` : " · in progress"}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
