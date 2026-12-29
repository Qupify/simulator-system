import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { NEPQ_DRILL_SCENARIO_ID, isNepqObjectionId } from "../../shared/nepq-objections.ts";
import { api, type PublicScenario, type Simulation } from "../api.ts";
import { NepqDrillPicker, type DrillChoice } from "../NepqDrillPicker.tsx";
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
  const drill = scenarios.find((scenario) => scenario.id === NEPQ_DRILL_SCENARIO_ID);
  const rest = scenarios.filter((scenario) => scenario.id !== NEPQ_DRILL_SCENARIO_ID);
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Role-play</p>
        <h1>Call someone who will push back.</h1>
        <p className="lede">
          Each scenario has a person, a difficulty, and a job. Chat by typing, or place a hands-free call. When Workers AI is unavailable, the prospect follows a practice script and the scorecard uses the built-in rubric.
        </p>
      </header>
      {drill ? (
        <Link key={drill.id} to={`/practice/${drill.id}`} className="feature-card nepq-drill-card" data-testid="nepq-drill-card">
          <LevelPill level={drill.difficulty} />
          <h2>{drill.title}</h2>
          <p>{drill.summary}</p>
          <small>
            {drill.persona.name} · {drill.persona.business} · {drill.minutes} min · Chat and Call
          </small>
        </Link>
      ) : null}
      <div className="card-grid">
        {rest.map((scenario) => (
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

function choiceFromSearch(params: URLSearchParams): DrillChoice {
  const mode = params.get("mode");
  const objection = params.get("objection") ?? "01";
  return {
    mode: mode === "random" || mode === "multi" ? mode : "single",
    objection: isNepqObjectionId(objection) ? objection : "01",
  };
}

export function BriefingPage() {
  const { scenarioId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [scenario, setScenario] = useState<PublicScenario | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [drill, setDrill] = useState<DrillChoice>(() => choiceFromSearch(params));

  useEffect(() => {
    if (!scenarioId) return;
    api<{ scenario: PublicScenario }>(`/api/scenarios/${scenarioId}`)
      .then((data) => setScenario(data.scenario))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load."));
  }, [scenarioId]);

  if (error) return <ErrorNote message={error} />;
  if (!scenario) return <Loading />;
  const isDrill = scenario.id === NEPQ_DRILL_SCENARIO_ID;

  async function start(mode: "chat" | "call") {
    setPending(true);
    try {
      const result = await api<{ simulation: Simulation }>("/api/simulations", {
        method: "POST",
        body: JSON.stringify(
          isDrill
            ? { scenarioId: scenario!.id, drillMode: drill.mode, objection: drill.objection }
            : { scenarioId: scenario!.id },
        ),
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
      {isDrill ? <NepqDrillPicker value={drill} onChange={setDrill} /> : null}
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
