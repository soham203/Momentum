import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { playSound } from "../lib/sound";
import type { AppNotification } from "../lib/notifications";

const toneClass: Record<AppNotification["tone"], string> = {
  good: "text-good",
  accent: "text-accent",
  ink: "text-ink",
};

export function NotificationBell({ notifications }: { notifications: AppNotification[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function handleToggle() {
    if (!open) playSound("bell");
    setOpen((o) => !o);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleToggle}
        aria-label="Notifications"
        className="relative text-ink-soft transition-colors hover:text-ink"
      >
        <Bell size={18} />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent" />
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-3 w-80 border border-hairline bg-paper text-left">
          <div className="border-b border-hairline px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Notifications</span>
          </div>
          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-soft">Nothing to report — you're all caught up.</p>
          ) : (
            <ul className="divide-y divide-hairline">
              {notifications.map((n) => (
                <li key={n.id} className="px-4 py-3 text-sm">
                  <span className={toneClass[n.tone]}>{n.message}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
