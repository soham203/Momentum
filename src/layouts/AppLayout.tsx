import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "../components/Header";
import { FloatingAddButton } from "../components/FloatingAddButton";
import { useModal } from "../context/ModalContext";
import { playSound } from "../lib/sound";

export function AppLayout() {
  const { openAddHabitModal } = useModal();
  const location = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    playSound("pageTurn");
  }, [location.pathname]);

  return (
    <div className="mx-auto min-h-screen max-w-7xl">
      <Header />
      <Suspense fallback={<p className="p-8 text-sm text-ink-soft">Loading…</p>}>
        <Outlet />
      </Suspense>
      <footer className="flex items-center justify-between px-6 py-6 text-xs text-ink-soft">
        <span>Momentum &middot; a personal habit tracker</span>
      </footer>
      <FloatingAddButton onClick={openAddHabitModal} />
    </div>
  );
}
