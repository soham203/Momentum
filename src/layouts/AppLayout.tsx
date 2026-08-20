import { Outlet } from "react-router-dom";
import { Header } from "../components/Header";
import { FloatingAddButton } from "../components/FloatingAddButton";
import { useModal } from "../context/ModalContext";

export function AppLayout() {
  const { openAddHabitModal } = useModal();

  return (
    <div className="mx-auto min-h-screen max-w-7xl">
      <Header />
      <Outlet />
      <footer className="flex items-center justify-between px-6 py-6 text-xs text-ink-soft">
        <span>Momentum &middot; a personal habit tracker</span>
      </footer>
      <FloatingAddButton onClick={openAddHabitModal} />
    </div>
  );
}
