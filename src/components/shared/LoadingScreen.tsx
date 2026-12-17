"use client";

import type { CSSProperties } from "react";

interface Props {
  screen?: "home" | "game";
  progress?: number;
  error?: boolean;
  onRetry?: () => void;
}

export function LoadingScreen({ screen = "home", progress = 0, error = false, onRetry }: Props) {
  const artwork = error ? 3 : screen === "home" ? 1 : 2;
  return (
    <div className="rescue-loading" aria-busy={!error}>
      <div className={`rescue-loading-art rescue-loading-${screen}`}>
        <div className="rescue-loading-fallback" aria-hidden="true">
          <strong>Rescue Ducks</strong>
          <p>{error ? "Some resources couldn’t load. Please try again." : screen === "home" ? "Lighting the lighthouse…" : "Getting your rescue ready…"}</p>
        </div>
        <img src={`/loading/loading-${artwork}.webp`} alt="" fetchPriority="high" draggable={false} onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
        {error ? (
          <button className="rescue-loading-retry" onClick={onRetry} aria-label="Try Again">Try Again</button>
        ) : (
          <div className="rescue-loading-track" role="progressbar"
            aria-label={screen === "home" ? "Lighting the lighthouse" : "Getting your rescue ready"}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}
            style={{ "--loading-progress": Math.min(1, Math.max(0, progress)) } as CSSProperties}
          ><div className="rescue-loading-fill" /></div>
        )}
        {!error && <span className="rescue-loading-percent" aria-hidden="true">{Math.round(progress * 100)}%</span>}
      </div>
      <span className="sr-only" role={error ? "alert" : "status"}>
        {error ? "Some resources couldn’t load. Please try again." : `${screen === "home" ? "Lighting the lighthouse" : "Getting your rescue ready"}… ${Math.round(progress * 100)}%`}
      </span>
    </div>
  );
}
