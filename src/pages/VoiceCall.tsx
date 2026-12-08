import { useEffect, useRef, useState } from "react";
import { api, initials, type Simulation } from "../api.ts";
import { micErrorMessage, permissionMessage } from "../mic-errors.ts";
import { BARGE_RMS, SPEECH_RMS, vadStep, type VadState } from "../../shared/voice.ts";

type Phase = "ready" | "listening" | "you" | "thinking" | "prospect";

function recorderMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) return "audio/webm;codecs=opus";
  if (MediaRecorder.isTypeSupported("audio/mp4")) return "audio/mp4";
  return "";
}

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export function VoiceCall({
  simulation,
  onSimulation,
  onHangup,
  ending,
}: {
  simulation: Simulation;
  onSimulation: (next: Simulation) => void;
  onHangup: () => void;
  ending: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [muted, setMuted] = useState(false);
  const [micError, setMicError] = useState("");
  const [sendError, setSendError] = useState("");
  const [notice, setNotice] = useState("");
  const [slow, setSlow] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draft, setDraft] = useState("");
  const [partial, setPartial] = useState("");
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const vadRef = useRef<VadState>({ speaking: false, quietSince: 0 });
  const phaseRef = useRef<Phase>("ready");
  const mutedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<{ text: string; audio: HTMLAudioElement }[]>([]);
  const playingRef = useRef(false);
  const stopSpeakRef = useRef(false);
  const startedRef = useRef(0);
  const prospect = simulation.scenario.persona;
  const first = prospect.name.split(" ")[0] ?? prospect.name;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (phase !== "thinking") {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), 3000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "ready") return;
    startedRef.current = startedRef.current || Date.now();
    const tick = () => setElapsed(Math.floor((Date.now() - startedRef.current) / 1000));
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      audioRef.current?.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function stopProspect() {
    stopSpeakRef.current = true;
    audioRef.current?.pause();
    for (const clip of queueRef.current) {
      clip.audio.pause();
      clip.audio.src = "";
    }
    queueRef.current = [];
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    playingRef.current = false;
  }

  function beginCapture() {
    const stream = streamRef.current;
    if (!stream || typeof MediaRecorder === "undefined") return;
    if (recorderRef.current && recorderRef.current.state !== "inactive") return;
    const mime = recorderMime();
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    chunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mime || "audio/webm" });
      chunksRef.current = [];
      if (phaseRef.current === "you") void finishTurn(blob);
    };
    recorder.start();
    recorderRef.current = recorder;
    setPhase("you");
    phaseRef.current = "you";
  }

  async function finishTurn(blob: Blob) {
    setPhase("thinking");
    phaseRef.current = "thinking";
    setPartial("");
    if (blob.size < 400) {
      setMicError(micErrorMessage("no-speech"));
      setPhase("listening");
      phaseRef.current = "listening";
      return;
    }
    try {
      const heard = await api<{ text: string }>(`/api/simulations/${simulation.id}/transcribe`, {
        method: "POST",
        body: await blob.arrayBuffer(),
        headers: { "content-type": blob.type || "application/octet-stream" },
      });
      const text = heard.text.trim();
      if (!text) {
        setMicError(micErrorMessage("no-speech"));
        setPhase("listening");
        phaseRef.current = "listening";
        return;
      }
      setMicError("");
      await speakReply(text);
    } catch (caught) {
      setSendError(caught instanceof Error ? caught.message : "The line didn’t send.");
      setPhase("listening");
      phaseRef.current = "listening";
    }
  }

  async function speakReply(text: string) {
    setSendError("");
    setNotice("");
    stopSpeakRef.current = false;
    queueRef.current = [];
    const response = await fetch(`/api/simulations/${simulation.id}/messages`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json", accept: "text/event-stream" },
      body: JSON.stringify({ text, stream: true }),
    });
    if (!response.ok || !response.body) {
      const failed = await response.json().catch(() => ({}));
      const message = failed && typeof failed === "object" && "error" in failed && typeof failed.error === "string" ? failed.error : "The prospect didn't answer.";
      setSendError(message);
      setPhase("listening");
      phaseRef.current = "listening";
      return;
    }
    setPhase("prospect");
    phaseRef.current = "prospect";
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    while (true) {
      const step = await reader.read();
      if (step.done) break;
      pending += decoder.decode(step.value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        try {
          const event = JSON.parse(trimmed.slice(5).trim()) as {
            type?: string;
            text?: string;
            error?: string;
            notice?: string;
            aiFallback?: string | null;
            simulation?: Simulation;
          };
          if (event.type === "sentence" && event.text && !stopSpeakRef.current) {
            queueRef.current.push(preloadClip(event.text));
            void drainQueue();
          }
          if (event.type === "notice" && event.text) setNotice(event.text);
          if (event.type === "error") setSendError(event.error ?? "The turn didn’t save.");
          if (event.type === "done" && event.simulation) {
            onSimulation(event.simulation);
            if (event.aiFallback) setNotice(event.aiFallback);
          }
        } catch {
          // A split SSE line is completed on the next chunk.
        }
      }
    }
    if (phaseRef.current === "prospect" && !playingRef.current && queueRef.current.length === 0) {
      setPhase("listening");
      phaseRef.current = "listening";
    }
  }

  function preloadClip(text: string): { text: string; audio: HTMLAudioElement } {
    const audio = new Audio(`/api/voice/speak?text=${encodeURIComponent(text)}`);
    audio.preload = "auto";
    return { text, audio };
  }

  function playClip(clip: { text: string; audio: HTMLAudioElement }): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = clip.audio;
      audioRef.current = audio;
      audio.onended = () => resolve();
      audio.onpause = () => {
        if (stopSpeakRef.current) resolve();
      };
      audio.onerror = () => reject(new Error("tts"));
      void audio.play().catch(() => reject(new Error("tts")));
    });
  }

  function speakInBrowser(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window) || stopSpeakRef.current) {
        resolve();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }

  async function drainQueue() {
    if (playingRef.current || stopSpeakRef.current) return;
    const next = queueRef.current.shift();
    if (!next) {
      if (phaseRef.current === "prospect") {
        setPhase("listening");
        phaseRef.current = "listening";
      }
      return;
    }
    playingRef.current = true;
    setPhase("prospect");
    phaseRef.current = "prospect";
    try {
      await playClip(next);
    } catch {
      await speakInBrowser(next.text);
    } finally {
      playingRef.current = false;
      if (!stopSpeakRef.current) void drainQueue();
      else if (phaseRef.current === "prospect") {
        setPhase("listening");
        phaseRef.current = "listening";
      }
    }
  }

  useEffect(() => {
    if (phase === "ready" || muted) return;
    const stream = streamRef.current;
    if (!stream) return;
    const audio = new AudioContext();
    const source = audio.createMediaStreamSource(stream);
    const analyser = audio.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const timer = window.setInterval(() => {
      if (mutedRef.current || phaseRef.current === "thinking") return;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) {
        const value = (sample - 128) / 128;
        sum += value * value;
      }
      const rms = Math.sqrt(sum / samples.length);
      const threshold = phaseRef.current === "prospect" ? BARGE_RMS : SPEECH_RMS;
      const step = vadStep(vadRef.current, rms, Date.now(), threshold);
      vadRef.current = step.state;
      if (step.event === "start") {
        if (phaseRef.current === "prospect") stopProspect();
        if (phaseRef.current === "listening" || phaseRef.current === "prospect") beginCapture();
      }
      if (step.event === "end" && phaseRef.current === "you") {
        const recorder = recorderRef.current;
        if (recorder && recorder.state !== "inactive") recorder.stop();
      }
    }, 80);
    return () => {
      window.clearInterval(timer);
      source.disconnect();
      void audio.close();
    };
    // The loop reads refs so it can stay up for the whole call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === "ready", muted]);

  async function startCall() {
    setMicError("");
    setSendError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicError(micErrorMessage("unsupported"));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      vadRef.current = { speaking: false, quietSince: 0 };
      startedRef.current = Date.now();
      setElapsed(0);
      setPhase("listening");
      phaseRef.current = "listening";
    } catch (caught) {
      const name = caught instanceof DOMException ? caught.name : "";
      setMicError(permissionMessage(name));
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    if (next) {
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      if (phaseRef.current === "you") {
        setPhase("listening");
        phaseRef.current = "listening";
      }
    }
  }

  const who =
    phase === "you" ? "You" : phase === "prospect" ? first : phase === "thinking" ? `${first} is thinking…` : phase === "listening" ? "Listening" : "Ready";

  return (
    <div className="phone">
      <p className="phone-timer" data-testid="call-timer">
        {clock(elapsed)}
      </p>
      <p className="phone-who" data-testid="call-who">
        {who}
        {slow && phase === "thinking" ? " This is taking longer than usual." : ""}
      </p>
      <div className="call-controls">
        {phase === "ready" ? (
          <button className="btn" type="button" data-testid="start-voice" onClick={() => void startCall()}>
            Start call
          </button>
        ) : null}
        <button className="btn secondary" type="button" data-testid="mute-call" onClick={toggleMute} disabled={phase === "ready"} aria-pressed={muted}>
          {muted ? "Unmute" : "Mute"}
        </button>
        <button className="btn copper" type="button" data-testid="end-call" onClick={onHangup} disabled={ending || simulation.messages.every((message) => message.role !== "trainee")}>
          {ending ? "Scoring…" : "Hang up"}
        </button>
      </div>
      {micError ? (
        <p className="banner" data-testid="mic-error">
          {micError}
        </p>
      ) : null}
      {notice ? <p className="banner">{notice}</p> : null}
      {sendError ? <p className="banner">{sendError}</p> : null}
      <section className="transcript" aria-live="polite">
        {simulation.messages.map((message) => (
          <article key={message.id} className={`bubble ${message.role}`}>
            <span className="avatar" aria-hidden="true">
              {message.role === "prospect" ? initials(prospect.name) : "You"}
            </span>
            <div>
              <p>{message.content}</p>
            </div>
          </article>
        ))}
        {partial ? <p className="quiet">{partial}</p> : null}
        {phase === "thinking" ? (
          <p className="quiet typing" data-testid="prospect-thinking">
            {first} is thinking…
          </p>
        ) : null}
      </section>
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text || phase === "thinking") return;
          setDraft("");
          stopProspect();
          void speakReply(text);
        }}
      >
        <label className="sr" htmlFor="turn">
          Type a line instead
        </label>
        <textarea
          id="turn"
          data-testid="composer"
          rows={2}
          value={draft}
          placeholder="Or type a line"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="btn secondary" type="submit" data-testid="send-turn" disabled={!draft.trim() || phase === "thinking"}>
          Send
        </button>
      </form>
    </div>
  );
}
