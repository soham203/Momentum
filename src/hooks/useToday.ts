import { useEffect, useMemo, useState } from "react";
import { fromISODate, todayISO } from "../lib/dateUtils";

/** The current local day. Re-renders when it changes, so a tab left open overnight stays correct. */
export function useToday(): Date {
  const [iso, setIso] = useState(todayISO);

  useEffect(() => {
    const check = () => setIso(todayISO());
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  return useMemo(() => fromISODate(iso), [iso]);
}
