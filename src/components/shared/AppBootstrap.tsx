"use client";

import { createContext, useEffect, useState, type ReactNode } from "react";
import { AccessCodeModal } from "@/components/home/AccessCodeModal";
import { getStoredAudience, type AudienceProfile } from "@/lib/audience";
import { prepareApplication, type PreparedScreens } from "@/lib/loading";
import { LoadingScreen } from "./LoadingScreen";
import { AccessCodeBackdrop } from "./AccessCodeBackdrop";

export const PreparedScreensContext = createContext<PreparedScreens | null>(null);

export function AppBootstrap({ children }: { children: ReactNode }) {
  const [checkedAccess, setCheckedAccess] = useState(false);
  const [audience, setAudience] = useState<AudienceProfile | null>(null);
  const [screens, setScreens] = useState<PreparedScreens | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAudience(getStoredAudience());
    setCheckedAccess(true);
  }, []);

  useEffect(() => {
    if (!checkedAccess || !audience) return;
    let active = true;
    let failed = false;
    let frame = 0;
    setProgress(0);
    setError(false);
    const timeout = window.setTimeout(() => {
      failed = true;
      if (active) setError(true);
    }, 45000);

    void prepareApplication((value) => {
      if (active && !failed) setProgress(value);
    }).then((prepared) => {
      window.clearTimeout(timeout);
      if (!active || failed) return;
      // Paint the real 100% state before allowing any game component to mount.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => { if (active) setScreens(prepared); });
      });
    }).catch(() => {
      window.clearTimeout(timeout);
      failed = true;
      if (active) setError(true);
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [audience, checkedAccess, attempt]);

  if (!checkedAccess || !audience) {
    return (
      <div className="rescue-access-screen">
        <AccessCodeBackdrop />
        {checkedAccess && <AccessCodeModal onVerified={setAudience} />}
      </div>
    );
  }

  if (!screens) {
    return <LoadingScreen progress={progress} error={error} onRetry={() => setAttempt((value) => value + 1)} />;
  }

  return <PreparedScreensContext.Provider value={screens}>{children}</PreparedScreensContext.Provider>;
}
