import { format } from "date-fns";
import { Check, X } from "lucide-react";
import { iconMap } from "./icons";
import { toISODate } from "../lib/dateUtils";
import type { HabitLogRow, HabitRow } from "../data/types";

interface DayDetailPanelProps {
  date: Date;
  habits: HabitRow[];
  logs: HabitLogRow[];
}

export function DayDetailPanel({ date, habits, logs }: DayDetailPanelProps) {
  const iso = toISODate(date);
  const completedIds = new Set(logs.filter((l) => l.completed && l.date === iso).map((l) => l.habit_id));

  return (
    <div className="flex flex-col">
      <div className="px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
          {format(date, "EEEE, MMMM d")}
        </span>
      </div>
      {habits.length === 0 ? (
        <p className="px-6 pb-6 text-sm text-ink-soft">No habits to show.</p>
      ) : (
        <ul className="divide-y divide-hairline">
          {habits.map((h) => {
            const Icon = iconMap[h.icon];
            const done = completedIds.has(h.id);
            return (
              <li key={h.id} className="flex items-center gap-3 px-6 py-3">
                {Icon && <Icon size={15} className="text-ink-soft" />}
                <span className="flex-1 text-sm text-ink">{h.name}</span>
                {done ? (
                  <Check size={15} className="text-good" />
                ) : (
                  <X size={15} className="text-ink-soft/50" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
