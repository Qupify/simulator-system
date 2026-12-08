import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatWhen, type TeamResponse, type TraineeDetail } from "../api.ts";
import { useAuth } from "../auth.tsx";
import { ErrorNote, Loading } from "../ui.tsx";

export function TeamPage() {
  const auth = useAuth();
  const [data, setData] = useState<TeamResponse | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<TeamResponse>("/api/team")
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load the team."));
  }, []);
  if (error) return <ErrorNote message={error} />;
  if (!data || auth.status !== "ready") return <Loading label="Loading the board…" />;
  return (
    <div className="stack">
      <header className="hero">
        <p className="eyebrow">Team</p>
        <h1>Who is putting the work in.</h1>
        <p className="lede">Lesson progress, quiz average, and call scores. Same name, same profile.</p>
      </header>
      <div className="people">
        {data.trainees.map((person) => {
          const lessonPct = data.lessonsTotal ? Math.round((100 * person.lessonsDone) / data.lessonsTotal) : 0;
          const mine = person.id === auth.trainee.id;
          return (
            <Link key={person.id} to={`/team/${person.id}`} className="person">
              <div className="person-top">
                <strong>
                  {person.name}
                  {mine ? " · you" : ""}
                </strong>
                <small>Last on {formatWhen(person.lastSeenAt)}</small>
              </div>
              <div className="meter">
                <div className="meter-label">
                  <span>Lessons</span>
                  <strong>
                    {person.lessonsDone}/{data.lessonsTotal}
                  </strong>
                </div>
                <div className="meter-track" aria-hidden="true">
                  <span className="meter-fill good" style={{ width: `${lessonPct}%` }} />
                </div>
              </div>
              <dl>
                <div>
                  <dt>Quiz</dt>
                  <dd>{person.quizAverage === null ? "—" : `${person.quizAverage}%`}</dd>
                </div>
                <div>
                  <dt>Calls</dt>
                  <dd>{person.simulationsCompleted}</dd>
                </div>
                <div>
                  <dt>Call avg</dt>
                  <dd>{person.simulationAverage === null ? "—" : person.simulationAverage}</dd>
                </div>
                <div>
                  <dt>Missions</dt>
                  <dd>{person.missionsCompleted}</dd>
                </div>
                <div>
                  <dt>Mission avg</dt>
                  <dd>{person.missionAverage === null ? "—" : person.missionAverage}</dd>
                </div>
              </dl>
              <p className="quiet">
                Live GHL {person.livePassed} passed{person.liveAverage === null ? "" : ` · avg ${person.liveAverage}`}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function TraineePage() {
  const { traineeId } = useParams();
  const [data, setData] = useState<TraineeDetail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!traineeId) return;
    api<TraineeDetail>(`/api/team/${traineeId}`)
      .then(setData)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load that profile."));
  }, [traineeId]);
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Loading />;
  const scores = data.simulations.map((sim) => sim.overall).filter((score): score is number => score !== null);
  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/team">Team</Link>
      </p>
      <header className="hero">
        <h1>{data.trainee.name}</h1>
        <p className="lede">
          {data.lessonsDone}/{data.lessonsTotal} lessons · {data.simulations.length} scored calls · on the floor since{" "}
          {formatWhen(data.trainee.createdAt)}
        </p>
      </header>
      {scores.length > 0 ? <Trend scores={scores} /> : <p className="quiet">No scored calls yet.</p>}
      <section>
        <h2>Modules</h2>
          <ul className="plain-list">
            {data.modules.map((module) => (
              <li key={module.id}>
                <Link to={`/learn/${module.id}`}>
                  <strong>{module.title}</strong>
                  <small>
                    {module.lessonsDone}/{module.lessonCount} lessons
                    {module.quizBest !== null ? ` · quiz ${module.quizBest}%` : ""}
                  </small>
                </Link>
              </li>
            ))}
          </ul>
      </section>
      <section>
        <h2>Sandbox missions</h2>
        {data.missions.length === 0 ? (
          <p className="quiet">No missions finished yet.</p>
        ) : (
          <ul className="plain-list">
            {data.missions.map((mission) => (
              <li key={mission.id}>
                <span>
                  <strong>{mission.title}</strong>
                  <small>
                    {formatWhen(mission.completedAt)} · {mission.score} · {mission.hints} hints · {mission.mistakes} early checks
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Live GHL</h2>
        {data.liveMissions.length === 0 ? (
          <p className="quiet">No live attempts yet.</p>
        ) : (
          <ul className="plain-list">
            {data.liveMissions.map((mission) => (
              <li key={mission.id}>
                <span>
                  <strong>{mission.title}</strong>
                  <small>
                    Live GHL · {mission.mode === "self" ? "Self-check" : "API check"} · {mission.status}
                    {mission.score === null ? "" : ` · ${mission.score}`} · {mission.marker}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Calls over time</h2>
        {data.simulations.length === 0 ? (
          <p className="quiet">Nothing scored.</p>
        ) : (
          <ul className="plain-list">
            {data.simulations.map((sim) => (
              <li key={sim.id}>
                <Link to={`/calls/${sim.id}/score`}>
                  <strong>{sim.title}</strong>
                  <small>
                    {formatWhen(sim.startedAt)} · {sim.overall ?? "—"}
                    {sim.source === "rules" ? " · rubric" : sim.source === "ai" ? " · model" : ""}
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

function Trend({ scores }: { scores: number[] }) {
  const width = 320;
  const height = 88;
  const step = scores.length === 1 ? 0 : width / (scores.length - 1);
  const points = scores
    .map((score, index) => {
      const x = index * step;
      const y = height - 8 - (score / 100) * (height - 16);
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg className="trend" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Call scores: ${scores.join(", ")}`}>
      <polyline points={points} />
    </svg>
  );
}
