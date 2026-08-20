import { Flame, Check, Pencil, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { iconMap } from "./icons";
import { dayIndexMonFirst } from "../lib/dateUtils";
import type { HabitWithStats } from "../data/types";

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

const colorClasses: Record<string, { bg: string; text: string }> = {
  accent: { bg: "bg-accent-soft", text: "text-accent" },
  good: { bg: "bg-good-soft", text: "text-good" },
  ink: { bg: "bg-hairline", text: "text-ink" },
};

interface HabitCardProps {
  habit: HabitWithStats;
  onToggleToday: (habit: HabitWithStats, nextCompleted: boolean) => void;
  onEdit?: (habit: HabitWithStats) => void;
  onArchive?: (habit: HabitWithStats) => void;
  onDelete?: (habit: HabitWithStats) => void;
}

export function HabitCard({ habit, onToggleToday, onEdit, onArchive, onDelete }: HabitCardProps) {
  const Icon = iconMap[habit.icon];
  const colors = colorClasses[habit.color] ?? colorClasses.ink;
  const doneCount = habit.week.filter(Boolean).length;
  const todayIndex = dayIndexMonFirst(new Date());
  const doneToday = habit.week[todayIndex];

  return (
    <div className="flex flex-col gap-4 p-6 border-b border-r border-hairline">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${colors.bg} ${colors.text}`}>
            {Icon && <Icon size={18} />}
          </div>
          <div>
            <h3 className="font-serif text-lg text-ink">{habit.name}</h3>
            <p className="text-xs uppercase tracking-wide text-ink-soft">{habit.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {onEdit && (
            <button
              onClick={() => onEdit(habit)}
              aria-label={`Edit ${habit.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink"
            >
              <Pencil size={15} />
            </button>
          )}
          {onArchive && (
            <button
              onClick={() => onArchive(habit)}
              aria-label={`${habit.archived ? "Restore" : "Archive"} ${habit.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-accent"
            >
              {habit.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(habit)}
              aria-label={`Delete ${habit.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-accent"
            >
              <Trash2 size={15} />
            </button>
          )}
          <button
            onClick={() => onToggleToday(habit, !doneToday)}
            aria-pressed={doneToday}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              doneToday ? "bg-good border-good text-paper" : "border-hairline text-ink-soft hover:border-ink"
            }`}
          >
            <Check size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-ink-soft">
          <Flame size={14} className={habit.streak > 0 ? "text-accent" : "text-ink-soft"} />
          <span className={habit.streak > 0 ? "font-medium text-ink" : ""}>{habit.streak} day streak</span>
        </div>
        <span className="text-xs text-ink-soft">
          {doneCount}/{habit.target_per_week} this week
        </span>
      </div>

      <div className="flex gap-1.5">
        {habit.week.map((done, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`h-6 w-full rounded-sm ${
                done ? colors.bg : "bg-transparent border border-hairline"
              }`}
            />
            <span className="text-[10px] text-ink-soft">{DAY_LETTERS[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
