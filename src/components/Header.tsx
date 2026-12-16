import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { NotificationBell } from "./NotificationBell";
import { ProfileMenu } from "./ProfileMenu";
import { SearchBar } from "./SearchBar";
import { NAV, isCurrent } from "./nav";
import { useTrackerData } from "../hooks/useTrackerData";
import { computeNotifications } from "../lib/notifications";

export function Header() {
  const { pathname } = useLocation();
  const { habits, goals, activeGoals, today } = useTrackerData();
  const notifications = useMemo(() => computeNotifications(habits, activeGoals, today), [habits, activeGoals, today]);

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-paper pt-[env(safe-area-inset-top)]">
      <div className="relative flex h-14 items-center justify-between pr-1 pl-4 md:h-18 md:px-6">
        <Link
          to="/dashboard"
          className="flex min-h-11 items-center font-serif text-2xl tracking-tight text-ink md:text-3xl"
        >
          Momentum
        </Link>
        <nav aria-label="Main" className="hidden h-full gap-8 text-sm md:flex">
          {NAV.map((item) => {
            const current = isCurrent(item, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={current ? "page" : undefined}
                className={`flex items-center border-b-2 transition-colors ${
                  current ? "border-accent font-medium text-ink" : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center">
          <SearchBar habits={habits} goals={goals} />
          <NotificationBell notifications={notifications} />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
