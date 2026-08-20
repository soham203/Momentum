import { HabitCard } from "./HabitCard";
import type { HabitWithStats } from "../data/types";

interface HabitGridProps {
  habits: HabitWithStats[];
  onToggleToday: (habit: HabitWithStats, nextCompleted: boolean) => void;
  onAddHabit: () => void;
  onEdit?: (habit: HabitWithStats) => void;
  onArchive?: (habit: HabitWithStats) => void;
  onDelete?: (habit: HabitWithStats) => void;
  title?: string;
  emptyMessage?: string;
}

export function HabitGrid({
  habits,
  onToggleToday,
  onAddHabit,
  onEdit,
  onArchive,
  onDelete,
  title = "Your Habits",
  emptyMessage = "No habits yet — add your first one to get started.",
}: HabitGridProps) {
  return (
    <section>
      <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
        <h2 className="font-serif text-2xl text-ink">{title}</h2>
        <button onClick={onAddHabit} className="text-sm font-medium text-accent hover:underline">
          + Add habit
        </button>
      </div>
      {habits.length === 0 ? (
        <p className="px-6 py-10 text-sm text-ink-soft">{emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 border-l border-t sm:border-t-0 border-hairline">
          {habits.map((h) => (
            <HabitCard
              key={h.id}
              habit={h}
              onToggleToday={onToggleToday}
              onEdit={onEdit}
              onArchive={onArchive}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
