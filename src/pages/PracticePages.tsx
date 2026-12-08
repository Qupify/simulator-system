import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, type PublicScenario, type Simulation } from "../api.ts";
import { ErrorNote, LevelPill, Loading } from "../ui.tsx";

export function PracticePage() {
  const [scenarios, setScenarios] = useState<PublicScenario[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ scenarios: PublicScenario[] }>("/api/scenarios")
      .then((data) => setScenarios(data.scenarios))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!scenarios) return <Loading label="Setting the scenarios…" />;
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Role-play</p>
        <h1>Call someone who will push back.</h1>
        <p className="lede">
          Each scenario has a person, a difficulty, and a job. Chat by typing, or place a hands-free call. When Workers AI is unavailable, the prospect follows a practice script and the scorecard uses the built-in rubric.
        </p>
      </header>
      <div className="card-grid">
        {scenarios.map((scenario) => (
          <Link key={scenario.id} to={`/practice/${scenario.id}`} className="feature-card">
            <LevelPill level={scenario.difficulty} />
            <h2>{scenario.title}</h2>
            <p>{scenario.summary}</p>
            <small>
              {scenario.persona.name} · {scenario.persona.business} · {scenario.minutes} min
            </small>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BriefingPage() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();
  const [scenario, setScenario] = useState<PublicScenario | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!scenarioId) return;
    api<{ scenario: PublicScenario }>(`/api/scenarios/${scenarioId}`)
      .then((data) => setScenario(data.scenario))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, [scenarioId]);

  if (error) return <ErrorNote message={error} />;
  if (!scenario) return <Loading />;

  async function start(mode: "chat" | "call") {
    setPending(true);
    try {
      const result = await api<{ simulation: Simulation }>("/api/simulations", {
        method: "POST",
        body: JSON.stringify({ scenarioId: scenario!.id }),
      });
      navigate(`/calls/${result.simulation.id}?mode=${mode}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start.");
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/practice">Practice</Link>
      </p>
      <header className="hero">
        <LevelPill level={scenario.difficulty} />
        <h1>{scenario.title}</h1>
        <p className="lede">{scenario.summary}</p>
      </header>
      <section className="brief">
        <div>
          <h2>{scenario.persona.name}</h2>
          <p>
            {scenario.persona.role}, {scenario.persona.business}
          </p>
          <p>{scenario.persona.temperament}</p>
          <p>{scenario.persona.context}</p>
          <p className="quiet">{scenario.setting}</p>
        </div>
        <div>
          <h2>Your job</h2>
          <ul>
            {scenario.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
          <p>
            <strong>They will push on:</strong> {scenario.objectionFocus}
          </p>
        </div>
      </section>
      <div className="call-controls">
        <button className="btn" type="button" data-testid="start-chat" onClick={() => void start("chat")} disabled={pending}>
          {pending ? "Starting…" : "Chat"}
        </button>
        <button className="btn secondary" type="button" data-testid="start-call" onClick={() => void start("call")} disabled={pending}>
          {pending ? "Starting…" : "Call"}
        </button>
      </div>
      <p className="quiet">Chat is typed. Call keeps the microphone open and the prospect answers out loud.</p>
    </div>
  );
}
