import { useMemo, useState } from "react";
import { HabitGrid } from "../components/HabitGrid";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useAllHabits, useArchiveHabit, useDeleteHabit } from "../hooks/useHabits";
import { useHabitLogs, useToggleHabitLog } from "../hooks/useHabitLogs";
import { useModal } from "../context/ModalContext";
import { withStats } from "../lib/stats";
import { todayISO } from "../lib/dateUtils";
import type { HabitCategory, HabitWithStats } from "../data/types";

const CATEGORIES: HabitCategory[] = ["Health", "Mind", "Work", "Creative", "Home"];

export function HabitsPage() {
  const { data: habits, isLoading, error } = useAllHabits();
  const { data: logs } = useHabitLogs();
  const toggleLog = useToggleHabitLog();
  const archiveHabit = useArchiveHabit();
  const deleteHabit = useDeleteHabit();
  const { openAddHabitModal, openEditHabitModal } = useModal();

  const [category, setCategory] = useState<HabitCategory | "All">("All");
  const [showArchived, setShowArchived] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HabitWithStats | null>(null);

  const habitsWithStats = useMemo(
    () => withStats(habits ?? [], logs ?? [], new Date()),
    [habits, logs]
  );

  const filtered = habitsWithStats.filter(
    (h) => (showArchived || !h.archived) && (category === "All" || h.category === category)
  );

  function handleToggle(habit: HabitWithStats, nextCompleted: boolean) {
    toggleLog.mutate({ habitId: habit.id, date: todayISO(), nextCompleted });
  }

  function handleArchive(habit: HabitWithStats) {
    archiveHabit.mutate({ id: habit.id, archived: !habit.archived });
  }

  if (isLoading) return <p className="p-8 text-sm text-ink-soft">Loading habits…</p>;
  if (error) return <p className="p-8 text-sm text-accent">Couldn't load habits: {error.message}</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline px-6 py-4">
        <button
          onClick={() => setCategory("All")}
          className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wide border ${
            category === "All" ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wide border ${
              category === c ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"
            }`}
          >
            {c}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-xs text-ink-soft">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived
        </label>
      </div>

      <HabitGrid
        habits={filtered}
        onToggleToday={handleToggle}
        onAddHabit={openAddHabitModal}
        onEdit={openEditHabitModal}
        onArchive={handleArchive}
        onDelete={setDeleteTarget}
        title="Manage Habits"
        emptyMessage="Nothing matches these filters."
      />

      {deleteTarget && (
        <ConfirmDialog
          title="Delete habit"
          message={`This permanently deletes "${deleteTarget.name}" and its entire history — including its streak. This can't be undone.`}
          onConfirm={() => deleteHabit.mutate({ id: deleteTarget.id })}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
