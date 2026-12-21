import { useEffect, useRef, useState } from "react";

export const COURSE_RATES = [0.85, 1, 1.25] as const;
export type CourseRate = (typeof COURSE_RATES)[number];

export type NarrationStatus = "idle" | "playing" | "paused" | "ended";

function tune(audio: HTMLAudioElement, rate: number) {
  audio.preservesPitch = true;
  audio.playbackRate = rate;
}

const clipCache = new Map<string, string>();

async function resolveClip(src: string): Promise<string> {
  if (!src.startsWith("/api/")) return src;
  const cached = clipCache.get(src);
  if (cached) return cached;
  const response = await fetch(src, { method: "POST", credentials: "same-origin" });
  if (!response.ok) throw new Error("tts");
  const blob = await response.blob();
  if (blob.size < 32) throw new Error("tts");
  const url = URL.createObjectURL(blob);
  clipCache.set(src, url);
  return url;
}

export function useCourseNarration(screenId: string, audioSrc: string | null, transcript: string, prefetchSrc: string | null = null) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const armedRef = useRef(false);
  const autoRef = useRef(true);
  const rateRef = useRef<CourseRate>(1);
  const modeRef = useRef<"audio" | "tts">("audio");
  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [auto, setAuto] = useState(true);
  const [rate, setRateState] = useState<CourseRate>(1);
  const [armed, setArmed] = useState(false);

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function halt() {
    tokenRef.current += 1;
    audioRef.current?.pause();
    stopSpeech();
  }

  function speak(text: string, token: number) {
    if (!("speechSynthesis" in window) || tokenRef.current !== token) {
      setStatus("idle");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rateRef.current;
    utterance.lang = "en-US";
    utterance.onend = () => {
      if (tokenRef.current === token) setStatus("ended");
    };
    utterance.onerror = () => {
      if (tokenRef.current === token) setStatus("idle");
    };
    window.speechSynthesis.speak(utterance);
    setStatus("playing");
  }

  async function playFile(src: string, token: number, fromStart: boolean) {
    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    let playable = src;
    try {
      playable = await resolveClip(src);
    } catch {
      if (tokenRef.current !== token) return;
      modeRef.current = "tts";
      speak(transcript, token);
      return;
    }
    if (tokenRef.current !== token) return;
    if (audio.src !== new URL(playable, window.location.origin).href) {
      audio.src = playable;
    }
    if (fromStart) audio.currentTime = 0;
    tune(audio, rateRef.current);
    audio.onended = () => {
      if (tokenRef.current === token) setStatus("ended");
    };
    audio.onerror = () => {
      if (tokenRef.current !== token) return;
      modeRef.current = "tts";
      speak(transcript, token);
    };
    try {
      await audio.play();
      if (tokenRef.current === token) setStatus("playing");
    } catch (error) {
      if (tokenRef.current !== token) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setStatus("idle");
        return;
      }
      modeRef.current = "tts";
      speak(transcript, token);
    }
  }

  async function start(fromStart: boolean) {
    const token = ++tokenRef.current;
    stopSpeech();
    if (audioSrc && modeRef.current === "audio") {
      await playFile(audioSrc, token, fromStart);
      return;
    }
    if (transcript) speak(transcript, token);
  }

  useEffect(() => {
    halt();
    modeRef.current = audioSrc ? "audio" : "tts";
    setStatus("idle");
    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    if (audioSrc && !audioSrc.startsWith("/api/")) {
      audio.src = audioSrc;
      audio.load();
      tune(audio, rateRef.current);
    } else {
      audio.removeAttribute("src");
    }
    if (prefetchSrc) void resolveClip(prefetchSrc).catch(() => undefined);
    if (armedRef.current && autoRef.current && (audioSrc || transcript)) {
      void start(true);
    }
    return () => halt();
    // Restart narration when the screen changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenId]);

  function toggle() {
    armedRef.current = true;
    setArmed(true);
    if (status === "playing") {
      audioRef.current?.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused") {
      if (modeRef.current === "audio" && audioRef.current) {
        void audioRef.current.play().then(() => setStatus("playing")).catch(() => undefined);
      } else if ("speechSynthesis" in window) {
        window.speechSynthesis.resume();
        setStatus("playing");
      }
      return;
    }
    void start(status === "ended" || status === "idle");
  }

  function toggleAuto() {
    autoRef.current = !autoRef.current;
    setAuto(autoRef.current);
  }

  function setRate(next: CourseRate) {
    rateRef.current = next;
    setRateState(next);
    if (audioRef.current) tune(audioRef.current, next);
  }

  const label = status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "ended" ? "Replay" : "Listen";
  const glyph = status === "playing" ? "❚❚" : status === "ended" ? "↻" : "▶";

  return { status, auto, rate, armed, label, glyph, toggle, toggleAuto, setRate, halt };
}
