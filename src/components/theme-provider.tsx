"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  COLOR_SCHEME_QUERY,
  DARK_CLASS,
  THEME_STORAGE_KEY,
  isTheme,
  type ResolvedTheme,
  type Theme,
} from "@/lib/theme";

interface ThemeContextValue {
  /** What the user chose: "light", "dark", or "system". */
  theme: Theme;
  /** What is actually on screen. `undefined` until after hydration. */
  resolvedTheme: ResolvedTheme | undefined;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Suppress transitions and animations for one frame so switching themes is an
 * instant cut rather than every transitioned property racing at once. This is
 * the equivalent of next-themes' `disableTransitionOnChange`.
 */
function withoutTransitions(mutate: () => void) {
  const style = document.createElement("style");
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{transition:none!important;animation:none!important}"
    )
  );
  document.head.appendChild(style);

  mutate();

  // Force a reflow so the class change is committed while transitions are
  // still suppressed. Reading a layout property is what flushes the style.
  void window.getComputedStyle(document.body).opacity;

  document.head.removeChild(style);
}

function resolve(theme: Theme): ResolvedTheme {
  if (theme === "system") {
    return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light";
  }
  return theme;
}

function paint(theme: Theme, animate: boolean): ResolvedTheme {
  const resolved = resolve(theme);

  const mutate = () => {
    const root = document.documentElement;
    root.classList.toggle(DARK_CLASS, resolved === "dark");
    // Keeps native UI — scrollbars, form controls, the URL bar — in step.
    root.style.colorScheme = resolved;
  };

  if (animate) {
    mutate();
  } else {
    withoutTransitions(mutate);
  }

  return resolved;
}

// ------------- external storage: localStorage + the class on <html> ---------------
// The theme already lives outside React (ThemeScript writes it before
// hydration), so React subs to it instead of copying it into state.

const listeners = new Set<() => void>();
let memoryTheme: Theme | null = null; // fallback when storage is blocked

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab for changed theme: repaint this tab, then re-load
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    paint(readTheme(), false);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    // Private mode, or storage blocked.
  }
  return memoryTheme ?? "system";
}

function readResolvedTheme(): ResolvedTheme {
  return document.documentElement.classList.contains(DARK_CLASS) ? "dark" : "light";
}

// What the server (and hydration) sees - same defs as before.
const serverTheme = (): Theme => "system";
const serverResolveTheme = (): ResolvedTheme | undefined =>  undefined;

export function ThemeProvider ({ children }: { children: ReactNode }) {
  // Server + hydration render use the server snapshots ("system", undefined),
  // then React re-reads the real values on the client. No effect, no flash.
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
  const resolvedTheme = useSyncExternalStore(
    subscribe,
    readResolvedTheme,
    serverResolveTheme
  );

  // Follow the OS for as long as the user is on "system".
  useEffect(() => {
    if (theme !== "system") return;
    
    const media = window.matchMedia(COLOR_SCHEME_QUERY);
    const onChange = () => {
      paint("system", false);
      notify();
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change",onChange);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    memoryTheme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Won't survive reload, but memoryTheme keeps this page correct.
    }
    paint(next, false);
    notify();
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be called inside <ThemeProvider>");
  }
  return context;
}
