import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../api.ts";
import {
  missionSpeechParts,
  parseSpeechRate,
  SPEECH_RATE_KEY,
  SPEECH_RATES,
  speechRateLabel,
  shouldRetryMissionAudio,
  type SpeechPart,
} from "../../shared/live/speech.ts";
import { ErrorNote, Loading } from "../ui.tsx";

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
          Missions open LP7 Demo. You do the work there. The simulator only reads back what you created with your own marker.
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

  useEffect(() => {
    if (!missionId) return;
    Promise.all([
      api<{ enabled: boolean }>("/api/live/status"),
      api<{ mission: LiveMission }>(`/api/live/missions/${missionId}`),
    ])
      .then(([status, payload]) => {
        setEnabled(status.enabled);
        setMission(payload.mission);
      })
      .catch((caught: unknown) => {
        if (caught instanceof ApiError && caught.status === 403) {
          setAdminOnly(true);
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not open that mission.");
      });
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

  return (
    <div className="stack">
      <p className="eyebrow">
        <Link to="/live">Live GHL</Link> · {mission.area}
      </p>
      <header className="hero">
        <span className={mission.mode === "api" ? "pill level-core" : "pill"}>{mission.mode === "api" ? "API check" : "Self-check"}</span>
        <h1>{mission.title}</h1>
        <p className="lede">{mission.summary}</p>
        <NarrationControls narration={narration} />
      </header>
      <aside className={`live-warn${narration.active === "warning" ? " speaking" : ""}`} id="live-step-warning">
        {mission.warning}
      </aside>
      {enabled ? null : (
        <aside className="note">
          <strong>Checking is disabled here.</strong>
          <p>No private integration token is configured, so this attempt cannot be read back from HighLevel.</p>
        </aside>
      )}
      <ol className="timeline">
        {mission.steps.map((step, index) => {
          const shots = (mission.images ?? []).filter((image) => image.steps[0] === index + 1);
          return (
            <li key={step} id={`live-step-${index + 1}`} className={narration.active === String(index + 1) ? "speaking" : undefined}>
              <span>{index + 1}</span>
              <div>
                <p>
                  {step}{" "}
                  <button
                    type="button"
                    className="text-button step-speak"
                    aria-label={`Play step ${index + 1}`}
                    onClick={() => narration.playOne(String(index + 1))}
                  >
                    Play step
                  </button>
                </p>
                {shots.map((image) => (
                  <figure key={image.url} className="guide-shot">
                    <button type="button" onClick={() => setZoom(image)}>
                      <img src={image.url} alt={image.caption} loading="lazy" />
                    </button>
                    <figcaption>
                      {image.caption}
                      {image.partial ? (
                        <span className="quiet"> Screenshot shows where to start; the rest of this screen isn't available in LP7 Demo yet.</span>
                      ) : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </li>
          );
        })}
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

function NarrationControls({ narration }: { narration: Narration }) {
  const playing = narration.status === "playing";
  return (
    <div className="listen-controls" role="group" aria-label="Mission instructions">
      <button className="btn" type="button" data-testid="listen-instructions" aria-label="Listen to instructions" onClick={() => narration.listen()}>
        Listen to instructions
      </button>
      <button className="btn secondary" type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => narration.playPause()}>
        {playing ? "Pause" : "Play"}
      </button>
      <button className="btn secondary" type="button" aria-label="Stop" onClick={() => narration.stop()}>
        Stop
      </button>
      <button className="btn secondary" type="button" aria-label="Replay" onClick={() => narration.replay()}>
        Replay
      </button>
      <div className="speed-picker" role="group" aria-label="Speaking speed" data-testid="speech-rate">
        {SPEECH_RATES.map((rate) => (
          <button
            key={rate}
            type="button"
            className="text-button"
            aria-pressed={narration.rate === rate}
            aria-label={rate === 1.15 ? "Normal plus, 1.15 times speed" : `${rate} times speed`}
            onClick={() => narration.setRate(rate)}
          >
            {speechRateLabel(rate)}
          </button>
        ))}
      </div>
    </div>
  );
}

type Narration = ReturnType<typeof useMissionNarration>;

type ReadyClip = { kind: "audio"; blob: Blob } | { kind: "speech" };

function readStoredRate(): number {
  try {
    return parseSpeechRate(localStorage.getItem(SPEECH_RATE_KEY));
  } catch {
    return parseSpeechRate(null);
  }
}

function applyPlaybackRate(audio: HTMLAudioElement, rate: number) {
  audio.preservesPitch = true;
  if ("webkitPreservesPitch" in audio) (audio as HTMLAudioElement & { webkitPreservesPitch: boolean }).webkitPreservesPitch = true;
  audio.playbackRate = rate;
}

function useMissionNarration(missionId: string, parts: SpeechPart[]) {
  const partsRef = useRef(parts);
  partsRef.current = parts;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const tokenRef = useRef(0);
  const aheadRef = useRef<{ step: string; token: number; promise: Promise<ReadyClip> } | null>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [active, setActive] = useState<string | null>(null);
  const [rate, setRateState] = useState(readStoredRate);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  function halt() {
    aheadRef.current = null;
    releaseRef.current?.();
    releaseRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      halt();
    };
  }, [missionId]);

  useEffect(() => {
    if (!active || active === "0" || active === "summary") return;
    document.getElementById(`live-step-${active}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [active]);

  function setRate(next: number) {
    const parsed = parseSpeechRate(String(next));
    rateRef.current = parsed;
    setRateState(parsed);
    try {
      localStorage.setItem(SPEECH_RATE_KEY, String(parsed));
    } catch {
      /* private mode can refuse storage */
    }
    if (audioRef.current) applyPlaybackRate(audioRef.current, parsed);
  }

  async function loadClip(part: SpeechPart, token: number): Promise<ReadyClip> {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (tokenRef.current !== token) return { kind: "speech" };
      let status = 0;
      try {
        const response = await fetch(`/api/live/missions/${missionId}/audio?step=${encodeURIComponent(part.step)}`, {
          method: "POST",
          credentials: "same-origin",
        });
        status = response.status;
        if (tokenRef.current !== token) return { kind: "speech" };
        if (response.ok) {
          const blob = await response.blob();
          if (blob.size >= 32) return { kind: "audio", blob };
          status = 502;
        }
      } catch {
        status = 0;
      }
      if (attempt === 0 && shouldRetryMissionAudio(status)) {
        await new Promise((resolve) => setTimeout(resolve, 250));
        continue;
      }
      break;
    }
    return { kind: "speech" };
  }

  function queueNext(index: number, token: number, single: boolean) {
    if (single) return;
    const next = partsRef.current[index + 1];
    if (!next) return;
    if (aheadRef.current?.step === next.step && aheadRef.current.token === token) return;
    aheadRef.current = { step: next.step, token, promise: loadClip(next, token) };
  }

  async function takeClip(part: SpeechPart, token: number): Promise<ReadyClip> {
    const ahead = aheadRef.current;
    if (ahead && ahead.step === part.step && ahead.token === token) {
      aheadRef.current = null;
      return ahead.promise;
    }
    return loadClip(part, token);
  }

  function speak(text: string, token: number) {
    if (tokenRef.current !== token || !("speechSynthesis" in window)) return Promise.resolve();
    window.speechSynthesis.cancel();
    if (tokenRef.current !== token) return Promise.resolve();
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
      const tune = () => applyPlaybackRate(audio, rateRef.current);
      tune();
      audio.onplay = tune;
      void audio.play().catch(() => reject(new Error("voice")));
    });
  }

  async function playPart(part: SpeechPart, token: number, index: number, single: boolean) {
    if (tokenRef.current !== token) return;
    setActive(part.step);
    const pending = takeClip(part, token);
    queueNext(index, token, single);
    const clip = await pending;
    if (tokenRef.current !== token) return;
    if (clip.kind === "audio") {
      try {
        await playBlob(clip.blob, token);
        return;
      } catch {
        if (tokenRef.current !== token) return;
      }
    }
    await speak(part.text, token);
  }

  async function run(from: number, single: boolean) {
    const token = ++tokenRef.current;
    halt();
    setStatus("playing");
    const list = partsRef.current;
    const last = single ? from : list.length - 1;
    for (let index = from; index <= last; index += 1) {
      const part = list[index];
      if (!part || tokenRef.current !== token) return;
      await playPart(part, token, index, single);
      if (tokenRef.current !== token) return;
    }
    if (tokenRef.current === token) {
      setStatus("idle");
      setActive(null);
    }
  }

  return {
    status,
    active,
    rate,
    setRate,
    listen() {
      void run(0, false);
    },
    playPause() {
      if (status === "playing") {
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
      void run(0, false);
    },
    stop() {
      tokenRef.current += 1;
      halt();
      setStatus("idle");
      setActive(null);
    },
    replay() {
      void run(0, false);
    },
    playOne(step: string) {
      const index = partsRef.current.findIndex((part) => part.step === step);
      if (index >= 0) void run(index, true);
    },
  };
}
