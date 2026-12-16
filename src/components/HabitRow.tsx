import { useState } from "react";
import { Link } from "react-router-dom";
import { Archive, ArchiveRestore, Check, Flame, Pencil, Trash2 } from "lucide-react";
import { ActionMenu, type MenuAction } from "./ActionMenu";
import { HabitBadge } from "./HabitBadge";
import { dayIndexMonFirst } from "../lib/dateUtils";
import { formatStreak } from "../lib/stats";
import type { HabitWithStats } from "../data/types";

interface HabitRowProps {
  habit: HabitWithStats;
  today: Date;
  onToggleToday: (habit: HabitWithStats, nextCompleted: boolean) => void;
  onEdit: (habit: HabitWithStats) => void;
  onArchive: (habit: HabitWithStats) => void;
  onDelete?: (habit: HabitWithStats) => void;
}

export function HabitRow({ habit, today, onToggleToday, onEdit, onArchive, onDelete }: HabitRowProps) {
  // Set by a tap, so habits that were already done don't animate on load.
  const [justChecked, setJustChecked] = useState(false);
  const doneCount = habit.week.filter(Boolean).length;
  const todayIndex = dayIndexMonFirst(today);
  const doneToday = habit.week[todayIndex];

  const actions: MenuAction[] = [
    { label: "Edit", icon: Pencil, onSelect: () => onEdit(habit) },
    {
      label: habit.archived ? "Restore" : "Archive",
      icon: habit.archived ? ArchiveRestore : Archive,
      onSelect: () => onArchive(habit),
    },
  ];
  if (onDelete) actions.push({ label: "Delete", icon: Trash2, onSelect: () => onDelete(habit), danger: true });

  return (
    <li className="flex items-center border-b border-hairline py-3 pr-3 pl-4 md:px-6">
      <Link to={`/habits/${habit.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <HabitBadge habit={habit} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-serif text-base leading-tight break-words text-ink underline-offset-2 group-hover:underline">
            {habit.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs whitespace-nowrap text-ink-soft">
            {habit.archived ? (
              "Archived"
            ) : (
              <>
                {habit.streak > 0 && (
                  <>
                    <Flame size={12} className="shrink-0 text-gold" aria-hidden="true" />
                    <span className="font-medium text-ink">
                      {formatStreak(habit)}
                      <span className="sr-only"> streak</span>
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                {doneCount}/{habit.target_per_week} this week
              </>
            )}
          </p>
          <div className="mt-1.5 flex max-w-48 gap-1" aria-hidden="true">
            {habit.week.map((done, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  done ? "bg-good" : i === todayIndex ? "border border-ink-soft" : "bg-hairline"
                }`}
              />
            ))}
          </div>
        </div>
      </Link>

      <ActionMenu label={`More actions for ${habit.name}`} actions={actions} />
      {!habit.archived && (
        <button
          onClick={() => {
            setJustChecked(!doneToday);
            onToggleToday(habit, !doneToday);
          }}
          aria-label={`${habit.name} done today`}
          aria-pressed={doneToday}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            doneToday ? "border-good bg-good text-paper" : "border-ink-soft/60 text-ink-soft hover:border-ink"
          } ${doneToday && justChecked ? "animate-pop" : ""}`}
        >
          <Check size={20} />
        </button>
      )}
    </li>
  );
}
