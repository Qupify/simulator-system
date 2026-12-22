import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../api.ts";
import { missionSpeechParts } from "../../shared/live/speech.ts";
import {
  applyCopy,
  applyHotspotHit,
  applyHotspotMiss,
  applyMicro,
  applyReadiness,
  getMissionPractice,
  missionHotspotKeys,
  practiceAccuracy,
  practicePercent,
  shotHotspotKeys,
  type CopyChip,
} from "../../shared/live/practice.ts";
import { LIVE_AUTO_CHECK_MS, allRadarVerified, nextLiveMissionId, radarItemsForMission } from "../../shared/live/radar.ts";
import { ErrorNote, Loading } from "../ui.tsx";
import { CopyChips } from "../live/CopyChips.tsx";
import { HotspotStage } from "../live/HotspotStage.tsx";
import { LiveRadar } from "../live/LiveRadar.tsx";
import { MissionHud, StepStepper } from "../live/MissionHud.tsx";
import { NarrationControls, useMissionNarration } from "../live/narration.tsx";
import { formatElapsed, readPracticeProgress, writePracticeProgress } from "../live/practiceStore.ts";
import { MicroPromptCard, ReadinessCheck } from "../live/ReadinessCheck.tsx";

type GuideImage = { url: string; caption: string; steps: number[]; partial?: boolean };

type LiveMission = {
  id: string;
  area: string;
  title: string;
  summary: string;
  mode: "api" | "self";
  steps: string[];
  warning: string;
  checklist: { id: string; label: string }[];
  images?: GuideImage[];
  url: string;
};

type Status = { enabled: boolean; locationId: string | null; accountName: string };
type Catalog = { enabled: boolean; roleLabel?: string; missions: LiveMission[] };
type Check = { id: string; label: string; pass: boolean; detail: string };
type Result = { status: string; score: number; mode: string; checks: Check[] };

export function LiveHome() {
  const [status, setStatus] = useState<Status | null>(null);
  const [roleLabel, setRoleLabel] = useState("");
  const [missions, setMissions] = useState<LiveMission[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api<Status>("/api/live/status"), api<Catalog>("/api/live/missions")])
      .then(([nextStatus, catalog]) => {
        setStatus(nextStatus);
        setRoleLabel(catalog.roleLabel ?? "");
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
        <p className="eyebrow">Live GHL · {status.accountName}{roleLabel ? ` · ${roleLabel}` : ""}</p>
        <h1>Practice in the real sub-account.</h1>
        <p className="lede">
          Click through each screenshot here, then do the same move in LP7 Demo. The simulator only reads back what you created with your own marker.
        </p>
      </header>
      <aside className="live-warn">
        Do not text, email, invoice, or request a review from anyone. Do not edit contacts that were already in the account. Put your marker on everything you create.
      </aside>
      {roleLabel === "Sales Agent" ? (
        <aside className="note">
          <strong>Sales Agent</strong>
          <p>You can open Contacts, Conversations, Calendars, Opportunities, Payments, and Calling. Automation, Marketing, Sites, Memberships, Reputation, Settings, Reporting, and Dashboard are Admin only.</p>
        </aside>
      ) : null}
      {roleLabel === "Admin" ? (
        <aside className="note">
          <strong>Admin</strong>
          <p>Every Live GHL area is open, including the Sales Agent areas and Calling.</p>
        </aside>
      ) : null}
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
  const [catalogIds, setCatalogIds] = useState<string[]>([]);
  const [adminOnly, setAdminOnly] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [attemptId, setAttemptId] = useState("");
  const [marker, setMarker] = useState("");
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [zoom, setZoom] = useState<GuideImage | null>(null);
  const narration = useMissionNarration(missionId ?? "", mission ? missionSpeechParts(mission) : []);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [viewMode, setViewMode] = useState<"practice" | "reference">("practice");
  const [hintOn, setHintOn] = useState(false);
  const [flash, setFlash] = useState(false);
  const [microPick, setMicroPick] = useState<number | null>(null);
  const [autoOn, setAutoOn] = useState(true);
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [progress, setProgress] = useState(() => readPracticeProgress(missionId ?? ""));
  const [advanceAfterHit, setAdvanceAfterHit] = useState(false);
  const checkLock = useRef(false);
  const checkRef = useRef<(silent?: boolean) => Promise<void>>(async () => undefined);
  const practice = mission ? getMissionPractice(mission.id) : undefined;

  useEffect(() => {
    if (!missionId) return;
    setProgress(readPracticeProgress(missionId));
    setActiveStep(0);
    setViewMode("practice");
    setHintOn(false);
    setMicroPick(null);
    Promise.all([
      api<{ enabled: boolean }>("/api/live/status"),
      api<{ mission: LiveMission }>(`/api/live/missions/${missionId}`),
      api<Catalog>("/api/live/missions"),
    ])
      .then(([status, payload, catalog]) => {
        setEnabled(status.enabled);
        setMission(payload.mission);
        setCatalogIds(catalog.missions.map((item) => item.id));
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.status === 403) {
          setAdminOnly(true);
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not open that mission.");
      });
  }, [missionId]);

  useEffect(() => {
    if (!missionId) return;
    writePracticeProgress(missionId, progress);
  }, [missionId, progress]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const shotsForStep = useMemo(() => {
    if (!mission) return [];
    const images = mission.images ?? [];
    for (let index = activeStep; index >= 0; index -= 1) {
      const matched = images.filter((image) => image.steps.includes(index + 1));
      if (matched.length > 0) return matched;
    }
    return images.slice(0, 1);
  }, [mission, activeStep]);

  const stepPracticeDone = useMemo(() => {
    if (!mission || !practice) return mission?.steps.map(() => true) ?? [];
    return mission.steps.map((_, index) => {
      const images = (mission.images ?? []).filter((image) => image.steps.includes(index + 1));
      if (images.length === 0) return true;
      return images.every((image) => {
        const shot = practice.shots.find((item) => item.url === image.url);
        if (!shot) return true;
        return shotHotspotKeys(shot).every((key) => progress.completed.includes(key));
      });
    });
  }, [mission, practice, progress.completed]);

  const stepDone = useMemo(() => {
    if (!mission) return [];
    return mission.steps.map((_, index) => {
      const images = (mission.images ?? []).filter((image) => image.steps.includes(index + 1));
      if (images.length === 0) return index < activeStep;
      return stepPracticeDone[index] === true;
    });
  }, [mission, stepPracticeDone, activeStep]);

  const unlocked = useMemo(() => {
    let last = 0;
    for (let index = 0; index < stepPracticeDone.length; index += 1) {
      if (!stepPracticeDone[index]) break;
      last = Math.min(index + 1, stepPracticeDone.length - 1);
    }
    return last;
  }, [stepPracticeDone]);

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

  async function check(silent = false) {
    if (!mission || !attemptId || checkLock.current) return;
    checkLock.current = true;
    if (!silent) setPending(true);
    setChecking(true);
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
      checkLock.current = false;
      setChecking(false);
      if (!silent) setPending(false);
    }
  }

  checkRef.current = check;

  useEffect(() => {
    if (!mission || mission.mode !== "api" || !attemptId || !enabled || !autoOn || paused) return;
    if (result && allRadarVerified(radarItemsForMission(mission), result.checks)) return;
    const timer = window.setInterval(() => {
      void checkRef.current(true);
    }, LIVE_AUTO_CHECK_MS);
    return () => window.clearInterval(timer);
  }, [mission, attemptId, enabled, autoOn, paused, result]);

  function handleHit(key: string) {
    setProgress((current) => applyHotspotHit(current, key));
    setHintOn(false);
    setFlash(true);
    setAdvanceAfterHit(true);
    window.setTimeout(() => setFlash(false), 700);
  }

  useEffect(() => {
    if (!advanceAfterHit || !mission || !stepPracticeDone[activeStep]) return;
    if (activeStep >= mission.steps.length - 1) {
      setAdvanceAfterHit(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setAdvanceAfterHit(false);
      setActiveStep((step) => step + 1);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [advanceAfterHit, mission, stepPracticeDone, activeStep]);

  function handleCopy(chip: CopyChip, value: string) {
    void navigator.clipboard?.writeText(value);
    setProgress((current) => applyCopy(current, chip.id));
  }

  if (adminOnly) {
    return (
      <div className="stack">
        <p className="eyebrow">
          <Link to="/live">Live GHL</Link>
        </p>
        <header className="hero">
          <h1>Admin only</h1>
          <p className="lede">
            This mission is for Admins. Sales Agents can open Contacts, Conversations, Calendars, Opportunities, Payments, and Calling.
          </p>
        </header>
      </div>
    );
  }
  if (error && !mission) return <ErrorNote message={error} />;
  if (!mission) return <Loading />;

  const radarItems = radarItemsForMission(mission);
  const passed = result?.status === "passed";
  const nextId = nextLiveMissionId(mission.id, catalogIds);
  const elapsedMs = now - progress.startedAt;
  const accuracy = practiceAccuracy(progress.hits, progress.misses);
  const percent = practice ? practicePercent(practice, progress) : 0;
  const currentImages = shotsForStep;

  return (
    <div className="stack live-mission">
      <p className="eyebrow">
        <Link to="/live">Live GHL</Link> · {mission.area}
      </p>
      <header className="hero live-hero">
        <span className={mission.mode === "api" ? "pill level-core" : "pill"}>{mission.mode === "api" ? "API check" : "Self-check"}</span>
        <h1>{mission.title}</h1>
        <p className="lede">{mission.summary}</p>
      </header>
      <MissionHud practicePercent={percent} xp={progress.xp} streak={progress.streak} elapsedMs={elapsedMs} url={mission.url} />
      <StepStepper steps={mission.steps} active={activeStep} unlocked={Math.max(unlocked, activeStep)} done={stepDone} onSelect={setActiveStep} />
      <aside className={`live-warn${narration.active === "warning" ? " speaking" : ""}`} id="live-step-warning">
        {mission.warning}
      </aside>
      {enabled ? null : (
        <aside className="note">
          <strong>Checking is disabled here.</strong>
          <p>No private integration token is configured, so this attempt cannot be read back from HighLevel.</p>
        </aside>
      )}
      <section className="sheet active-step" id={`live-step-${activeStep + 1}`}>
        <div className="active-step-head">
          <div>
            <p className="eyebrow">Step {activeStep + 1} of {mission.steps.length}</p>
            <h2>{mission.steps[activeStep]}</h2>
          </div>
          <button
            type="button"
            className="text-button step-speak"
            aria-label={`Play step ${activeStep + 1}`}
            onClick={() => narration.playOne(String(activeStep + 1))}
          >
            Play step
          </button>
        </div>
        <NarrationControls narration={narration} compact />
        <div className="practice-modes" role="group" aria-label="Screenshot mode">
          <button type="button" className={viewMode === "practice" ? "btn" : "btn secondary"} onClick={() => setViewMode("practice")}>
            Try it here
          </button>
          <button type="button" className={viewMode === "reference" ? "btn" : "btn secondary"} onClick={() => setViewMode("reference")}>
            Reference view
          </button>
          {viewMode === "practice" ? (
            <button type="button" className="btn secondary" data-testid="show-hint" onClick={() => setHintOn(true)}>
              Show hint
            </button>
          ) : null}
        </div>
        {currentImages.map((image) => {
          const shot = practice?.shots.find((item) => item.url === image.url);
          if (!shot) {
            return (
              <figure key={image.url} className="guide-shot">
                <button type="button" onClick={() => setZoom(image)}>
                  <img src={image.url} alt={image.caption} loading="lazy" />
                </button>
                <figcaption>{image.caption}</figcaption>
              </figure>
            );
          }
          return (
            <HotspotStage
              key={image.url}
              image={image}
              shot={shot}
              mode={viewMode}
              completed={progress.completed}
              hintOn={hintOn}
              flash={flash}
              onHit={handleHit}
              onMiss={() => setProgress((current) => applyHotspotMiss(current))}
            />
          );
        })}
        {practice ? <CopyChips chips={practice.chips} marker={marker} copied={progress.copied} onCopy={handleCopy} /> : null}
        {activeStep < mission.steps.length - 1 && stepPracticeDone[activeStep] ? (
          <button type="button" className="btn secondary" data-testid="continue-step" onClick={() => setActiveStep((step) => step + 1)}>
            Continue to step {activeStep + 2}
          </button>
        ) : null}
        {practice?.micro ? (
          <MicroPromptCard
            prompt={practice.micro}
            passed={progress.microPassed}
            picked={microPick}
            onPick={(index) => {
              setMicroPick(index);
              setProgress((current) => applyMicro(current, index === practice.micro!.answer));
            }}
          />
        ) : null}
      </section>
      <ol className="sr">
        {mission.steps.map((step, index) => (
          <li key={step} id={index === activeStep ? undefined : `live-step-${index + 1}`}>
            {step}
          </li>
        ))}
      </ol>
      {zoom ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={zoom.caption} onClick={() => setZoom(null)}>
          <img src={zoom.url} alt={zoom.caption} />
        </div>
      ) : null}
      {marker ? (
        <section className="sheet marker-box" data-testid="live-marker">
          <p className="eyebrow">Your marker for this attempt</p>
          <strong>{marker}</strong>
          <p>Put this on the record you create. The check ignores everything else in the account.</p>
          <button type="button" className="btn secondary" onClick={() => void navigator.clipboard?.writeText(marker)}>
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
      {practice ? (
        <ReadinessCheck
          check={practice.readiness}
          selected={progress.readinessChoice}
          onPick={(index) => setProgress((current) => applyReadiness(current, index, index === practice.readiness.answer))}
        />
      ) : null}
      <LiveRadar
        items={radarItems}
        checks={result?.checks}
        checking={checking}
        started={Boolean(attemptId)}
        autoOn={autoOn}
        paused={paused}
        apiMode={mission.mode === "api"}
        enabled={enabled}
        onToggleAuto={() => setAutoOn((value) => !value)}
        onPause={() => setPaused((value) => !value)}
        onCheckNow={() => void check()}
        pending={pending}
      />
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
          <button className="btn" type="button" data-testid="check-live" onClick={() => void check()} disabled={pending}>
            {pending ? "Checking…" : "Confirm self-check"}
          </button>
        </fieldset>
      ) : null}
      {error ? <ErrorNote message={error} /> : null}
      {result ? (
        <section className={`mission-done${passed ? " celebrate" : ""}`} data-testid="live-result">
          <p className="eyebrow">{result.mode === "self" ? "Self-check recorded" : "Read from HighLevel"}</p>
          <h2 data-testid="live-score">{result.score}</h2>
          {passed ? (
            <div className="celebrate-grid">
              <p>Badge unlocked · {mission.title}</p>
              <p>Time {formatElapsed(elapsedMs)}</p>
              <p>Practice accuracy {accuracy}%</p>
              <p>{progress.xp} XP · best streak {progress.bestStreak}</p>
            </div>
          ) : null}
          <ul>
            {result.checks.map((checkItem) => (
              <li key={checkItem.id}>
                {checkItem.pass ? "Pass" : "Not yet"} · {checkItem.label}. {checkItem.detail}
              </li>
            ))}
          </ul>
          <div className="actions">
            {passed && nextId ? (
              <Link className="btn" to={`/live/${nextId}`} data-testid="next-mission">
                Next mission
              </Link>
            ) : null}
            <Link className="btn secondary" to="/team">
              Team board
            </Link>
          </div>
        </section>
      ) : null}
      {practice ? (
        <p className="quiet">
          Practice targets {progress.completed.filter((key) => missionHotspotKeys(practice).includes(key)).length} of {missionHotspotKeys(practice).length}
        </p>
      ) : null}
    </div>
  );
}
