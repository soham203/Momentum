import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, Volume2, VolumeX } from "lucide-react";
import { useAuth } from "../context/AuthProvider";
import { useProfile } from "../hooks/useProfile";
import { useHabits } from "../hooks/useHabits";
import { useHabitLogs } from "../hooks/useHabitLogs";
import { useGoals } from "../hooks/useGoals";
import { isSoundEnabled, setSoundEnabled } from "../lib/sound";
import { computeNotifications } from "../lib/notifications";
import { NotificationBell } from "./NotificationBell";
import { SearchBar } from "./SearchBar";

const NAV = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Habits", to: "/habits" },
  { label: "Goals", to: "/goals" },
  { label: "Insights", to: "/insights" },
  { label: "Calendar", to: "/calendar" },
];

export function Header() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const displayName = profile?.display_name ?? user?.email?.split("@")[0] ?? "";
  const [soundOn, setSoundOn] = useState(isSoundEnabled());

  const { data: habits } = useHabits();
  const { data: logs } = useHabitLogs();
  const { data: goals } = useGoals();
  const notifications = useMemo(
    () => computeNotifications(habits ?? [], logs ?? [], goals ?? [], new Date()),
    [habits, logs, goals]
  );

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
  }

  return (
    <header className="border-b border-hairline">
      <div className="flex items-center justify-between px-6 py-3 text-xs text-ink-soft border-b border-hairline">
        <span>{today}</span>
        <div className="flex items-center gap-4">
          <span>Welcome back, {displayName}</span>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1 text-ink-soft transition-colors hover:text-ink"
          >
            <LogOut size={13} />
            Sign out
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between px-6 py-5">
        <SearchBar habits={habits ?? []} goals={goals ?? []} />
        <h1 className="font-serif text-3xl tracking-tight text-ink">Momentum</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            aria-label={soundOn ? "Mute sound effects" : "Unmute sound effects"}
            className="text-ink-soft transition-colors hover:text-ink"
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <NotificationBell notifications={notifications} />
        </div>
      </div>
      <nav className="flex items-center justify-center gap-8 border-t border-hairline py-3 text-sm">
        {NAV.map(({ label, to }) => (
          <NavLink
            key={label}
            to={to}
            className={({ isActive }) =>
              isActive
                ? "font-medium text-ink border-b-2 border-accent pb-1"
                : "text-ink-soft hover:text-ink transition-colors"
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
