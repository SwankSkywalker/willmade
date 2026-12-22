"use client";


import { useCallback, useSyncExternalStore } from "react";
import { useTheme } from "@/components/theme-provider";
import { COLOR_SCHEME_QUERY, type ResolvedTheme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(COLOR_SCHEME_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function readSystem(): ResolvedTheme | undefined {
  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light";
}

// The server can't know vistor's sys, gate starts closed. simp.
const serverSystem = (): ResolvedTheme | undefined => undefined;

/** Open while vis has chosen opp of sys ;) */
export function useGardenGate() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const system = useSyncExternalStore(subscribe, readSystem, serverSystem);

  const open =
    theme !== "system" &&
    system !== undefined &&
    resolvedTheme !== undefined &&
    resolvedTheme !== system;

  // Far side is always home: go back to sys.
  const goHome = useCallback(() => setTheme("system"), [setTheme]);

  return { open, goHome };
}
