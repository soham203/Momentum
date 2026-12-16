import { Bell } from "lucide-react";
import { Popover } from "./Popover";
import { playSound } from "../lib/sound";
import type { AppNotification } from "../lib/notifications";

const toneClass: Record<AppNotification["tone"], string> = {
  good: "text-good",
  accent: "text-accent",
  ink: "text-ink",
};

export function NotificationBell({ notifications }: { notifications: AppNotification[] }) {
  return (
    <Popover
      label={`Notifications (${notifications.length})`}
      onOpen={() => playSound("bell")}
      icon={
        <span className="relative">
          <Bell size={20} />
          {notifications.length > 0 && <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-accent" />}
        </span>
      }
    >
      {() => (
        <>
          <p className="border-b border-hairline px-4 py-3 text-xs font-semibold tracking-wider text-ink-soft uppercase">
            Notifications
          </p>
          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-soft">Nothing to report — you're all caught up.</p>
          ) : (
            <ul className="divide-y divide-hairline">
              {notifications.map((n) => (
                <li key={n.id} className={`px-4 py-3 text-sm break-words ${toneClass[n.tone]}`}>
                  {n.message}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Popover>
  );
}
