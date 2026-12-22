import { useEffect, useRef, useState } from "react";
import {
  parseSpeechRate,
  SPEECH_RATE_KEY,
  SPEECH_RATES,
  speechRateLabel,
  shouldRetryMissionAudio,
  type SpeechPart,
} from "../../shared/live/speech.ts";

export type Narration = ReturnType<typeof useMissionNarration>;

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

export function useMissionNarration(missionId: string, parts: SpeechPart[]) {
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
      let statusCode = 0;
      try {
        const response = await fetch(`/api/live/missions/${missionId}/audio?step=${encodeURIComponent(part.step)}`, {
          method: "POST",
          credentials: "same-origin",
        });
        statusCode = response.status;
        if (tokenRef.current !== token) return { kind: "speech" };
        if (response.ok) {
          const blob = await response.blob();
          if (blob.size >= 32) return { kind: "audio", blob };
          statusCode = 502;
        }
      } catch {
        statusCode = 0;
      }
      if (attempt === 0 && shouldRetryMissionAudio(statusCode)) {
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

export function NarrationControls({ narration, compact = false }: { narration: Narration; compact?: boolean }) {
  const playing = narration.status === "playing";
  return (
    <div className={`listen-controls${compact ? " compact" : ""}`} role="group" aria-label="Mission instructions">
      <button className="btn" type="button" data-testid="listen-instructions" aria-label="Listen to instructions" onClick={() => narration.listen()}>
        {compact ? "Listen" : "Listen to instructions"}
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
