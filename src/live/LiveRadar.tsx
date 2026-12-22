import { useState } from "react";
import { radarLabel, radarStatusForItem, type RadarItem } from "../../shared/live/radar.ts";
import type { LiveCheck } from "../../shared/live/types.ts";

export function LiveRadar({
  items,
  checks,
  checking,
  started,
  autoOn,
  paused,
  apiMode,
  enabled,
  onToggleAuto,
  onPause,
  onCheckNow,
  pending,
}: {
  items: RadarItem[];
  checks: LiveCheck[] | undefined;
  checking: boolean;
  started: boolean;
  autoOn: boolean;
  paused: boolean;
  apiMode: boolean;
  enabled: boolean;
  onToggleAuto: () => void;
  onPause: () => void;
  onCheckNow: () => void;
  pending: boolean;
}) {
  const [openHint, setOpenHint] = useState<string | null>(null);
  return (
    <section className="live-radar sheet" data-testid="live-radar">
      <div className="radar-head">
        <div>
          <p className="eyebrow">Live Radar</p>
          <h2>Mission checklist</h2>
        </div>
        {apiMode ? (
          <div className="radar-controls">
            <label className="radar-toggle">
              <input type="checkbox" checked={autoOn} onChange={onToggleAuto} data-testid="auto-check-toggle" />
              Live Auto-Check
            </label>
            {autoOn ? (
              <button type="button" className="btn secondary" onClick={onPause} data-testid="auto-check-pause">
                {paused ? "Resume" : "Pause"}
              </button>
            ) : null}
            <span className={`live-dot${autoOn && !paused && started ? " on" : ""}`} data-testid="live-indicator">
              {autoOn && !paused && started ? "Live" : "Idle"}
            </span>
          </div>
        ) : (
          <p className="quiet">Self-check. HighLevel is not read for this mission.</p>
        )}
      </div>
      <ul className="radar-list">
        {items.map((item) => {
          const check = checks?.find((entry) => entry.id === item.id);
          const status = radarStatusForItem({ checking, check, started });
          const unverified = status !== "verified";
          return (
            <li key={item.id} className={`radar-item status-${status}`}>
              <div className="radar-row">
                <strong>{item.label}</strong>
                <span className={`pill radar-pill ${status}`} data-testid={`radar-${item.id}`}>
                  {radarLabel(status)}
                </span>
              </div>
              {check?.detail ? <p className="quiet">{check.detail}</p> : null}
              {unverified ? (
                <button type="button" className="text-button" onClick={() => setOpenHint((current) => (current === item.id ? null : item.id))}>
                  {openHint === item.id ? "Hide hint" : "Smart hint"}
                </button>
              ) : null}
              {openHint === item.id ? <p className="hint-copy">{item.hint}</p> : null}
            </li>
          );
        })}
      </ul>
      {apiMode ? (
        <button className="btn" type="button" data-testid="check-live" onClick={onCheckNow} disabled={pending || !started || !enabled}>
          {pending ? "Checking…" : "Check Now"}
        </button>
      ) : null}
    </section>
  );
}
