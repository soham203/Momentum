import { format } from "date-fns";
import { Check } from "lucide-react";
import { iconMap } from "./icons";
import { toISODate } from "../lib/dateUtils";
import type { LogIndex } from "../lib/stats";
import type { HabitRow } from "../data/types";

interface DayDetailPanelProps {
  date: Date;
  today: Date;
  habits: HabitRow[];
  logIndex: LogIndex;
  onToggle: (habit: HabitRow, date: string, nextCompleted: boolean) => void;
}

export function DayDetailPanel({ date, today, habits, logIndex, onToggle }: DayDetailPanelProps) {
  const iso = toISODate(date);
  const isFuture = iso > toISODate(today);

  return (
    <section>
      <div className="border-b border-hairline px-4 py-3 md:px-6">
        <h2 className="font-serif text-xl text-ink">{format(date, "EEEE, MMMM d")}</h2>
        {!isFuture && habits.length > 0 && (
          <p className="text-xs text-ink-soft">Tap a habit to check it off or undo it for this day.</p>
        )}
      </div>
      {isFuture ? (
        <p className="px-4 py-6 text-sm text-ink-soft md:px-6">This day hasn't happened yet.</p>
      ) : habits.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-soft md:px-6">No habits to show.</p>
      ) : (
        <ul className="divide-y divide-hairline border-b border-hairline">
          {habits.map((h) => {
            const Icon = iconMap[h.icon];
            const done = logIndex.get(h.id)?.has(iso) ?? false;
            return (
              <li key={h.id}>
                <button
                  onClick={() => onToggle(h, iso, !done)}
                  aria-pressed={done}
                  className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-accent-soft/40 md:px-6"
                >
                  {Icon && <Icon size={18} className="shrink-0 text-ink-soft" />}
                  <span className="min-w-0 flex-1 break-words text-ink">{h.name}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                      done ? "border-good bg-good text-paper" : "border-ink-soft/60 text-transparent"
                    }`}
                  >
                    <Check size={14} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
