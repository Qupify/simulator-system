import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatWhen } from "../api.ts";
import { ErrorNote, Loading } from "../ui.tsx";

type Overall = { done: number; total: number; percent: number; badge: string };
type Area = { id: string; label: string; done: number; total: number; percent: number };

type Overview = {
  definition: string;
  trainees: {
    id: string;
    name: string;
    role: "sales_agent" | "admin";
    roleLabel: string;
    lastSeenAt: string;
    overall: Overall;
    areas: Area[];
  }[];
};

type Drill = {
  trainee: { id: string; name: string; lastSeenAt: string; role: "sales_agent" | "admin"; roleLabel: string };
  definition: string;
  overall: Overall;
  modules: { id: string; title: string; status: string; lessonsDone: number; lessonCount: number; quizBest: number | null }[];
  items: { area?: string; id: string; title: string; kind: string; status: string; bestScore: number | null; attempts: number; lastAt: string | null }[];
  calls: { id: string; title: string; status: string; score: number | null; startedAt: string; transcript: { role: string; content: string; at: string }[] }[];
  liveChecks: {
    id: string;
    title: string;
    marker: string;
    mode: string;
    status: string;
    score: number | null;
    detail: string | null;
    checks: { id: string; label: string; pass: boolean; detail: string }[];
    startedAt: string;
  }[];
};

export function ManagerPage() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [overview, setOverview] = useState<Overview | null>(null);

  async function load() {
    const status = await api<{ configured: boolean }>("/api/manager/status");
    setConfigured(status.configured);
    if (!status.configured) return;
    try {
      setOverview(await api<Overview>("/api/manager/overview"));
      setOpen(true);
    } catch {
      setOpen(false);
    }
  }

  useEffect(() => {
    load().catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open the manager view."));
  }, []);

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await api("/api/manager/unlock", { method: "POST", body: JSON.stringify({ code }) });
      setCode("");
      setOverview(await api<Overview>("/api/manager/overview"));
      setOpen(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not unlock.");
    }
  }

  if (configured === null && !error) return <Loading label="Checking the manager view…" />;
  if (configured === false) {
    return (
      <div className="stack">
        <header className="hero">
          <p className="eyebrow">Manager</p>
          <h1>Locked</h1>
          <p className="lede">The manager view stays closed until MANAGER_CODE is set on the Worker. Trainees cannot open these records.</p>
        </header>
      </div>
    );
  }
  if (!open || !overview) {
    return (
      <form className="join-card" onSubmit={(event) => void unlock(event)}>
        <p className="eyebrow">Manager</p>
        <h1>Open the record book</h1>
        <label>
          Manager code
          <input data-testid="manager-code" type="password" value={code} onChange={(event) => setCode(event.target.value)} required />
        </label>
        {error ? <ErrorNote message={error} /> : null}
        <button className="btn" type="submit">
          Unlock
        </button>
      </form>
    );
  }
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Manager</p>
        <h1>Who finished</h1>
        <p>{overview.definition}</p>
      </header>
      <div className="actions">
        <a className="btn" href="/api/manager/export.csv">
          Download CSV
        </a>
      </div>
      <div className="people">
        {overview.trainees.map((person) => (
          <article key={person.id} className="person" data-testid="manager-row">
            <div className="person-top">
              <Link to={`/manage/${person.id}`}>
                <strong>{person.name}</strong>
              </Link>
              <small>{person.overall.badge}</small>
            </div>
            <label className="role-switch">
              Role
              <select
                data-testid="role-select"
                value={person.role}
                onChange={(event) => {
                  const role = event.target.value === "admin" ? "admin" : "sales_agent";
                  void api(`/api/manager/trainees/${person.id}/role`, { method: "POST", body: JSON.stringify({ role }) })
                    .then(() => load())
                    .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not change the role."));
                }}
              >
                <option value="sales_agent">Sales Agent</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <p className="quiet">Last active {person.lastSeenAt ? formatWhen(person.lastSeenAt) : "—"}</p>
            <p>
              {person.overall.done}/{person.overall.total} · {person.overall.percent}%
            </p>
            <ul className="quiet">
              {person.areas.map((area) => (
                <li key={area.id}>
                  {area.label}: {area.done}/{area.total} ({area.percent}%)
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ManagerTraineePage() {
  const { traineeId } = useParams();
  const [data, setData] = useState<Drill | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!traineeId) return;
    api<Drill>(`/api/manager/trainees/${traineeId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open that record."));
  }, [traineeId]);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;
  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/manage">Manager</Link>
      </p>
      <header className="hero">
        <h1>{data.trainee.name}</h1>
        <p className="quiet">{data.trainee.roleLabel}</p>
        <p className="lede">
          {data.overall.badge} · {data.overall.done}/{data.overall.total} · {data.overall.percent}%
        </p>
        <p className="quiet">Last active {data.trainee.lastSeenAt ? formatWhen(data.trainee.lastSeenAt) : "—"}</p>
      </header>
      <section>
        <h2>Course</h2>
        <ul className="plain-list">
          {data.items
            .filter((item) => item.area === "course")
            .map((item) => (
              <li key={item.id}>
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.kind} · {item.status}
                    {item.bestScore === null ? "" : ` · best ${item.bestScore}`}
                  </small>
                </span>
              </li>
            ))}
        </ul>
      </section>
      <section>
        <h2>Call transcripts</h2>
        {data.calls.length === 0 ? <p className="quiet">No calls saved.</p> : null}
        {data.calls.map((call) => (
          <article key={call.id} className="sheet">
            <h3>
              {call.title} · {call.status}
              {call.status === "completed" && call.score !== null ? ` · ${call.score}` : ""}
            </h3>
            <p className="quiet">{formatWhen(call.startedAt)}</p>
            {call.transcript.map((line, index) => (
              <p key={`${call.id}-${index}`}>
                <strong>{line.role === "trainee" ? "Trainee" : "Prospect"}:</strong> {line.content}
              </p>
            ))}
          </article>
        ))}
      </section>
      <section>
        <h2>Live GHL checks</h2>
        {data.liveChecks.length === 0 ? <p className="quiet">No live attempts saved.</p> : null}
        {data.liveChecks.map((attempt) => (
          <article key={attempt.id} className="sheet">
            <h3>
              {attempt.title} · {attempt.mode === "self" ? "Self-check" : "API check"} · {attempt.status}
              {attempt.score === null ? "" : ` · ${attempt.score}`}
            </h3>
            <p className="quiet">
              {attempt.marker} · {formatWhen(attempt.startedAt)}
            </p>
            {attempt.checks.length === 0 && attempt.detail ? <p>{attempt.detail}</p> : null}
            <ul>
              {attempt.checks.map((check) => (
                <li key={check.id}>
                  {check.pass ? "Pass" : "Not yet"} · {check.label.replace(/\.$/, "")}. {check.detail}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <section>
        <h2>Everything saved</h2>
        <ul className="plain-list">
          {data.items.map((item) => (
            <li key={item.id}>
              <span>
                <strong>{item.title}</strong>
                <small>
                  {item.kind} · {item.status}
                  {item.bestScore === null ? "" : ` · best ${item.bestScore}`}
                  {item.attempts ? ` · ${item.attempts} saved` : ""}
                  {item.lastAt ? ` · ${formatWhen(item.lastAt)}` : ""}
                </small>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
