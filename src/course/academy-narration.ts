import { useEffect, useRef, useState } from "react";
import { COURSE_RATES, type CourseRate, type NarrationStatus } from "./narration.ts";

function tune(audio: HTMLAudioElement, rate: number) {
  audio.preservesPitch = true;
  audio.playbackRate = rate;
}

const clipCache = new Map<string, string>();

async function resolveClip(src: string): Promise<string> {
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

export function useAcademyNarration(lessonId: string, audioChunks: string[], transcript: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const rateRef = useRef<CourseRate>(1);
  const modeRef = useRef<"audio" | "tts">("audio");
  const chunkRef = useRef(0);
  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [rate, setRateState] = useState<CourseRate>(1);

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

  async function playChunk(index: number, token: number) {
    const src = audioChunks[index];
    if (!src) {
      setStatus("ended");
      return;
    }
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
    audio.src = playable;
    audio.currentTime = 0;
    tune(audio, rateRef.current);
    audio.onended = () => {
      if (tokenRef.current !== token) return;
      const next = index + 1;
      chunkRef.current = next;
      if (next < audioChunks.length) void playChunk(next, token);
      else setStatus("ended");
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

  async function start() {
    const token = ++tokenRef.current;
    stopSpeech();
    chunkRef.current = 0;
    if (audioChunks.length > 0 && modeRef.current === "audio") {
      await playChunk(0, token);
      return;
    }
    if (transcript) speak(transcript, token);
  }

  useEffect(() => {
    halt();
    modeRef.current = audioChunks.length > 0 ? "audio" : "tts";
    setStatus("idle");
    return () => halt();
    // Restart narration when the lesson changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  function toggle() {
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
    void start();
  }

  function setRate(next: CourseRate) {
    rateRef.current = next;
    setRateState(next);
    if (audioRef.current) tune(audioRef.current, next);
  }

  const label = status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "ended" ? "Replay" : "Listen";
  const glyph = status === "playing" ? "❚❚" : status === "ended" ? "↻" : "▶";

  return { status, rate, label, glyph, toggle, setRate, rates: COURSE_RATES };
}
