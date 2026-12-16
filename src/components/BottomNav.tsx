import { Link, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import { NAV, isCurrent, type NavItem } from "./nav";
import { useModal } from "../context/ModalContext";

export function BottomNav() {
  const { pathname } = useLocation();
  const { openAddHabitModal, openAddGoalModal } = useModal();
  const onGoals = pathname === "/goals";

  const renderItem = (item: NavItem) => {
    const current = isCurrent(item, pathname);
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-current={current ? "page" : undefined}
        className={`flex flex-col items-center justify-center gap-1 border-t-2 text-[11px] ${
          current ? "border-accent font-semibold text-ink" : "border-transparent text-ink-soft"
        }`}
      >
        <Icon size={20} className={current ? "text-accent" : ""} />
        {item.label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {NAV.slice(0, 2).map(renderItem)}
        <button
          onClick={onGoals ? openAddGoalModal : openAddHabitModal}
          aria-label={onGoals ? "Add goal" : "Add habit"}
          className="flex items-center justify-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-paper">
            <Plus size={24} />
          </span>
        </button>
        {NAV.slice(2).map(renderItem)}
      </div>
    </nav>
  );
}
