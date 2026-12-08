import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.ts";
import { ErrorNote, Loading } from "../ui.tsx";

type LiveMission = {
  id: string;
  area: string;
  title: string;
  summary: string;
  mode: "api" | "self";
  steps: string[];
  warning: string;
  checklist: { id: string; label: string }[];
  url: string;
};

type Status = { enabled: boolean; locationId: string | null; accountName: string };
type Check = { id: string; label: string; pass: boolean; detail: string };
type Result = { status: string; score: number; mode: string; checks: Check[] };

export function LiveHome() {
  const [status, setStatus] = useState<Status | null>(null);
  const [missions, setMissions] = useState<LiveMission[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api<Status>("/api/live/status"), api<{ missions: LiveMission[] }>("/api/live/missions")])
      .then(([nextStatus, catalog]) => {
        setStatus(nextStatus);
        setMissions(catalog.missions);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open live missions."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!status || !missions) return <Loading label="Opening live missions…" />;
  const areas = [...new Set(missions.map((mission) => mission.area))];
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Live GHL · {status.accountName}</p>
        <h1>Practice in the real sub-account.</h1>
        <p className="lede">
          Missions open LP7 Demo. You do the work there. The simulator only reads back what you created with your own marker.
        </p>
      </header>
      <aside className="live-warn">
        Do not text, email, invoice, or request a review from anyone. Do not edit contacts that were already in the account. Put your marker on everything you create.
      </aside>
      {status.enabled ? null : (
        <aside className="note">
          <strong>Live checks are off in this environment.</strong>
          <p>The private integration token is not set, so the simulator cannot read LP7 Demo. You can still open a mission and read the steps.</p>
        </aside>
      )}
      {areas.map((area) => (
        <section key={area}>
          <h2>{area}</h2>
          <div className="card-grid">
            {missions
              .filter((mission) => mission.area === area)
              .map((mission) => (
                <Link key={mission.id} className="feature-card" to={`/live/${mission.id}`}>
                  <span className={mission.mode === "api" ? "pill level-core" : "pill"}>{mission.mode === "api" ? "API check" : "Self-check"}</span>
                  <h2>{mission.title}</h2>
                  <p>{mission.summary}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function LiveMissionPage() {
  const { missionId } = useParams();
  const [mission, setMission] = useState<LiveMission | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [attemptId, setAttemptId] = useState("");
  const [marker, setMarker] = useState("");
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!missionId) return;
    Promise.all([api<{ enabled: boolean }>("/api/live/status"), api<{ missions: LiveMission[] }>("/api/live/missions")])
      .then(([status, catalog]) => {
        setEnabled(status.enabled);
        setMission(catalog.missions.find((item) => item.id === missionId) ?? null);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open that mission."));
  }, [missionId]);

  async function start() {
    setPending(true);
    setError("");
    setResult(null);
    try {
      const started = await api<{ attemptId: string; marker: string }>("/api/live/attempts", {
        method: "POST",
        body: JSON.stringify({ missionId }),
      });
      setAttemptId(started.attemptId);
      setMarker(started.marker);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start.");
    } finally {
      setPending(false);
    }
  }

  async function check() {
    if (!mission || !attemptId) return;
    setPending(true);
    setError("");
    try {
      const path =
        mission.mode === "self" ? `/api/live/attempts/${attemptId}/self-check` : `/api/live/attempts/${attemptId}/check`;
      const body = mission.mode === "self" ? { answers } : {};
      const next = await api<Result>(path, { method: "POST", body: JSON.stringify(body) });
      setResult(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check.");
    } finally {
      setPending(false);
    }
  }

  if (error && !mission) return <ErrorNote message={error} />;
  if (!mission) return <Loading />;

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/live">Live GHL</Link> · {mission.area}
      </p>
      <header className="hero">
        <span className={mission.mode === "api" ? "pill level-core" : "pill"}>{mission.mode === "api" ? "API check" : "Self-check"}</span>
        <h1>{mission.title}</h1>
        <p className="lede">{mission.summary}</p>
      </header>
      <aside className="live-warn">{mission.warning}</aside>
      {enabled ? null : (
        <aside className="note">
          <strong>Checking is disabled here.</strong>
          <p>No private integration token is configured, so this attempt cannot be read back from HighLevel.</p>
        </aside>
      )}
      <ol className="timeline">
        {mission.steps.map((step, index) => (
          <li key={step}>
            <span>{index + 1}</span>
            <div>
              <p>{step}</p>
            </div>
          </li>
        ))}
      </ol>
      {marker ? (
        <section className="sheet marker-box" data-testid="live-marker">
          <p className="eyebrow">Your marker for this attempt</p>
          <strong>{marker}</strong>
          <p>Put this on the record you create. The check ignores everything else in the account.</p>
          <button
            type="button"
            className="btn secondary"
            onClick={() => void navigator.clipboard?.writeText(marker)}
          >
            Copy marker
          </button>
        </section>
      ) : null}
      <div className="actions">
        <a className="btn" href={mission.url} target="_blank" rel="noreferrer">
          Open LP7 Demo
        </a>
        {attemptId ? null : (
          <button className="btn secondary" type="button" data-testid="start-live" onClick={() => void start()} disabled={pending}>
            {pending ? "Starting…" : "Start attempt"}
          </button>
        )}
      </div>
      {mission.mode === "self" && attemptId ? (
        <fieldset className="sheet">
          <legend>Confirm these yourself. HighLevel is not read for this mission.</legend>
          {mission.checklist.map((item) => (
            <label key={item.id}>
              <input
                type="checkbox"
                checked={answers[item.id] === true}
                onChange={(event) => setAnswers((current) => ({ ...current, [item.id]: event.target.checked }))}
              />
              {item.label}
            </label>
          ))}
        </fieldset>
      ) : null}
      {attemptId ? (
        <button className="btn" type="button" data-testid="check-live" onClick={() => void check()} disabled={pending}>
          {pending ? "Checking…" : mission.mode === "api" ? "Check in HighLevel" : "Confirm self-check"}
        </button>
      ) : null}
      {error ? <ErrorNote message={error} /> : null}
      {result ? (
        <section className="mission-done" data-testid="live-result">
          <p className="eyebrow">{result.mode === "self" ? "Self-check recorded" : "Read from HighLevel"}</p>
          <h2 data-testid="live-score">{result.score}</h2>
          <ul>
            {result.checks.map((check) => (
              <li key={check.id}>
                {check.pass ? "Pass" : "Not yet"} · {check.label}. {check.detail}
              </li>
            ))}
          </ul>
          <Link className="btn secondary" to="/team">
            Team board
          </Link>
        </section>
      ) : null}
    </div>
  );
}
