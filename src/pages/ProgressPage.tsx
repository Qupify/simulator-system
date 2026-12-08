import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatWhen } from "../api.ts";
import { ErrorNote, Loading } from "../ui.tsx";

type Status = "not_started" | "in_progress" | "completed";

type Report = {
  definition: string;
  overall: { done: number; total: number; percent: number; badge: string };
  areas: { id: string; label: string; done: number; total: number; percent: number }[];
  modules: {
    id: string;
    title: string;
    status: Status;
    lessonsDone: number;
    lessonCount: number;
    quizStatus: Status;
    quizBest: number | null;
  }[];
  items: {
    area: string;
    id: string;
    title: string;
    kind: string;
    status: Status;
    bestScore: number | null;
    attempts: number;
    lastAt: string | null;
    history: { at: string; score: number | null; label: string }[];
  }[];
};

const labels: Record<Status, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export function ProgressPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Report>("/api/progress")
      .then(setReport)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load progress."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!report) return <Loading label="Loading your record…" />;
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">My progress</p>
        <h1>{report.overall.badge}</h1>
        <p className="lede">
          {report.overall.done} of {report.overall.total} required pieces · {report.overall.percent}%
        </p>
        <p>{report.definition}</p>
      </header>
      <section className="stat-row">
        {report.areas.map((area) => (
          <article key={area.id} className="stat">
            <span>{area.label}</span>
            <strong>
              {area.done}
              <small>/{area.total}</small>
            </strong>
            <small className="quiet">{area.percent}%</small>
          </article>
        ))}
      </section>
      <section>
        <h2>Tutorial modules</h2>
        <ul className="plain-list">
          {report.modules.map((module) => (
            <li key={module.id}>
              <Link to={`/learn/${module.id}`}>
                <strong>{module.title}</strong>
                <small>
                  <StatusPill status={module.status} /> · {module.lessonsDone}/{module.lessonCount} lessons · quiz{" "}
                  {module.quizBest === null ? "not taken" : `${module.quizBest}%`}
                </small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {report.areas.map((area) => (
        <section key={area.id}>
          <h2>{area.label}</h2>
          <ul className="plain-list">
            {report.items
              .filter((item) => item.area === area.id)
              .map((item) => (
                <li key={item.id}>
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {item.kind} · <StatusPill status={item.status} />
                      {item.bestScore === null ? "" : ` · best ${item.bestScore}`}
                      {item.attempts ? ` · ${item.attempts} attempt${item.attempts === 1 ? "" : "s"}` : ""}
                      {item.lastAt ? ` · ${formatWhen(item.lastAt)}` : ""}
                    </small>
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`pill status-${status}`}>{labels[status]}</span>;
}
