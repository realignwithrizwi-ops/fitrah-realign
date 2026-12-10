import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type TimeTheme = "morning" | "afternoon" | "evening" | "night";

const VALID_THEMES: ReadonlySet<string> = new Set([
  "morning",
  "afternoon",
  "evening",
  "night",
]);

/**
 * Local device time boundaries:
 * - Morning:   05:00 - 10:59
 * - Afternoon: 11:00 - 15:59
 * - Evening:   16:00 - 18:59
 * - Night:     19:00 - 04:59
 */
export function getThemeForDate(date = new Date()): TimeTheme {
  const h = date.getHours();
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 16) return "afternoon";
  if (h >= 16 && h < 19) return "evening";
  return "night";
}

/**
 * Computes milliseconds until the next theme boundary (05:00, 11:00, 16:00, or 19:00)
 * in local device time, with a small 500ms buffer so the boundary has cleanly crossed.
 */
export function getMsUntilNextBoundary(now = new Date()): number {
  const boundaries = [5, 11, 16, 19];
  const currentHour = now.getHours();
  const nextHour = boundaries.find((b) => b > currentHour);

  const next = new Date(now);
  if (nextHour !== undefined) {
    next.setHours(nextHour, 0, 0, 500);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(5, 0, 0, 500);
  }
  return Math.max(1000, next.getTime() - now.getTime());
}

/**
 * Dev-only URL override: ?theme=morning|afternoon|evening|night
 */
export function getDevThemeOverride(): TimeTheme | null {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search)
    .get("theme")
    ?.toLowerCase();
  if (raw && VALID_THEMES.has(raw)) {
    return raw as TimeTheme;
  }
  return null;
}

export function resolveInitialTheme(): TimeTheme {
  return getDevThemeOverride() ?? getThemeForDate();
}

/**
 * Call synchronously before React mounts to prevent any flash of the wrong theme.
 */
export function applyInitialTheme(): TimeTheme {
  const theme = resolveInitialTheme();
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
  }
  return theme;
}

interface ThemeContextValue {
  theme: TimeTheme;
  isDark: boolean;
  isOverride: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "morning",
  isDark: false,
  isOverride: false,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<TimeTheme | null>(() =>
    getDevThemeOverride(),
  );
  const [theme, setTheme] = useState<TimeTheme>(
    () => override ?? getThemeForDate(),
  );

  // Keep dev override in sync if URL query string changes
  useEffect(() => {
    const syncOverride = () => {
      const nextOverride = getDevThemeOverride();
      setOverride(nextOverride);
      setTheme(nextOverride ?? getThemeForDate());
    };
    window.addEventListener("popstate", syncOverride);
    return () => window.removeEventListener("popstate", syncOverride);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    // Enable smooth 1.5s transitions only after the first paint so initial load never flashes
    const raf = requestAnimationFrame(() => {
      root.classList.add("theme-transitions-ready");
    });
    return () => cancelAnimationFrame(raf);
  }, [theme]);

  useEffect(() => {
    if (override) {
      setTheme(override);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;

    const syncAndSchedule = () => {
      const now = new Date();
      const next = getThemeForDate(now);
      setTheme((prev) => (prev === next ? prev : next));
      if (timer) clearTimeout(timer);
      timer = setTimeout(syncAndSchedule, getMsUntilNextBoundary(now));
    };

    syncAndSchedule();

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        syncAndSchedule();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
    };
  }, [override]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "night",
        isOverride: override !== null,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTimeTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
