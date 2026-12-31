import { useCallback, useEffect, useRef, useState } from "react";
import type { ThemeCheck } from "./theme-support";

/**
 * Does the card know the published theme's cart drawer, and is that drawer switched
 * on? Checked again whenever the merchant comes back to this tab, e.g. from the theme
 * editor. Null until there is an answer; a check that fails keeps the last one.
 *
 * A plain fetch (App Bridge adds the session token), not a React Router fetcher: that
 * loads the route's code on first use, and if the connection is down or a deploy is
 * under way then, it replaces the Setup form with an error page or reloads it.
 */
export function useThemeCheck(enabled: boolean) {
  const [theme, setTheme] = useState<ThemeCheck | null>(null);
  // The drawer was off and a later check found it on: said aloud, once.
  const [turnedOn, setTurnedOn] = useState(false);
  const wasOff = useRef(false);

  const check = useCallback(async (signal: AbortSignal) => {
    try {
      const res = await fetch("/app/theme-check", { signal });
      const next = res.ok ? ((await res.json()) as ThemeCheck | null) : null;
      if (!next || signal.aborted) return;
      setTurnedOn(wasOff.current && !next.drawerOff);
      wasOff.current = next.drawerOff;
      setTheme(next);
    } catch {
      // Offline, replaced by a newer check, or our server is down (which reports its
      // own errors). The message is only a hint, so the last answer stays.
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let current = new AbortController();
    const run = () => {
      current.abort();
      current = new AbortController();
      void check(current.signal);
    };
    run();
    window.addEventListener("focus", run);
    return () => {
      current.abort();
      window.removeEventListener("focus", run);
    };
  }, [enabled, check]);

  return { theme, turnedOn };
}
