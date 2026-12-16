import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "../components/Header";
import { BottomNav } from "../components/BottomNav";
import { useReminderTimezoneSync } from "../hooks/useReminders";
import { playSound } from "../lib/sound";

export function AppLayout() {
  const { pathname } = useLocation();
  useReminderTimezoneSync();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    playSound("pageTurn");
  }, [pathname]);

  return (
    <div className="mx-auto min-h-dvh max-w-7xl pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <main>
        <Suspense fallback={<p className="p-6 text-sm text-ink-soft">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="hidden px-6 py-6 text-xs text-ink-soft md:block">
        Momentum &middot; a personal habit tracker
      </footer>
      <BottomNav />
    </div>
  );
}
