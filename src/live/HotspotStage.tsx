import { useState } from "react";
import {
  hitHotspot,
  hotspotKey,
  missNudge,
  shotHotspotKeys,
  type ShotPractice,
} from "../../shared/live/practice.ts";

type GuideImage = { url: string; caption: string; steps: number[]; partial?: boolean };

export function HotspotStage({
  image,
  shot,
  mode,
  completed,
  hintOn,
  flash,
  onHit,
  onMiss,
}: {
  image: GuideImage;
  shot: ShotPractice;
  mode: "practice" | "reference";
  completed: string[];
  hintOn: boolean;
  flash: boolean;
  onHit: (key: string) => void;
  onMiss: (message: string) => void;
}) {
  const [nudge, setNudge] = useState("");
  const remaining = shot.hotspots.filter((hotspot) => !completed.includes(hotspotKey(shot.url, hotspot)));
  const target = remaining[0] ?? shot.hotspots[shot.hotspots.length - 1];
  const done = shotHotspotKeys(shot).every((key) => completed.includes(key));

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    if (mode !== "practice" || done) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const hit = hitHotspot(x, y, remaining);
    if (hit) {
      setNudge("");
      onHit(hotspotKey(shot.url, hit));
      return;
    }
    const message = target ? missNudge({ x, y }, target) : "Close! Look at the highlighted control.";
    setNudge(message);
    onMiss(message);
  }

  return (
    <figure className={`guide-shot practice-stage${flash ? " hit-flash" : ""}`} data-testid="practice-stage">
      <div className="practice-toolbar">
        <span className="pill">{mode === "practice" ? "Try it here" : "Reference view"}</span>
        <span className="quiet">
          {done ? "Practice targets on this shot are done." : `Click: ${target?.label ?? "the highlighted control"}`}
        </span>
      </div>
      <button
        type="button"
        className={`hotspot-canvas${mode === "practice" && !done ? " practice" : ""}`}
        onClick={handleClick}
        aria-label={mode === "practice" ? `Practice click on ${image.caption}` : image.caption}
      >
        <img src={image.url} alt={image.caption} />
        {shot.hotspots.map((hotspot) => {
          const key = hotspotKey(shot.url, hotspot);
          const isDone = completed.includes(key);
          const isTarget = !isDone && target && hotspotKey(shot.url, target) === key;
          const show = mode === "reference" || isDone || (hintOn && isTarget);
          if (!show) return null;
          return (
            <span
              key={hotspot.id}
              className={`hotspot-box${isDone ? " done" : ""}${hintOn && isTarget ? " pulse" : ""}${mode === "reference" ? " reference" : ""}`}
              style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, width: `${hotspot.width}%`, height: `${hotspot.height}%` }}
              data-testid={`hotspot-${hotspot.id}`}
            />
          );
        })}
      </button>
      {nudge ? (
        <p className="practice-nudge" role="status" data-testid="practice-nudge">
          {nudge}
        </p>
      ) : null}
      {flash ? (
        <p className="practice-hit" role="status">
          Nice. That is the control.
        </p>
      ) : null}
      <figcaption>
        {image.caption}
        {image.partial ? <span className="quiet"> Screenshot shows where to start; the rest of this screen isn't available in LP7 Demo yet.</span> : null}
      </figcaption>
    </figure>
  );
}
