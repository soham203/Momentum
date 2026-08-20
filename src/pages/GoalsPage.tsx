import { useMemo } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { GoalListItem } from "../components/GoalListItem";
import { useDeleteGoal, useGoals } from "../hooks/useGoals";
import { useHabits } from "../hooks/useHabits";
import { useHabitLogs } from "../hooks/useHabitLogs";
import { useModal } from "../context/ModalContext";
import { computeGoalsWithProgress } from "../lib/stats";

export function GoalsPage() {
  const { data: goals, isLoading, error } = useGoals();
  const { data: habits } = useHabits();
  const { data: logs } = useHabitLogs();
  const deleteGoal = useDeleteGoal();
  const { openAddGoalModal, openEditGoalModal } = useModal();

  const goalsWithProgress = useMemo(
    () => computeGoalsWithProgress(goals ?? [], habits ?? [], logs ?? []),
    [goals, habits, logs]
  );

  if (isLoading) return <p className="p-8 text-sm text-ink-soft">Loading goals…</p>;
  if (error) return <p className="p-8 text-sm text-accent">Couldn't load goals: {error.message}</p>;

  return (
    <div>
      <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
        <h2 className="font-serif text-2xl text-ink">Your Goals</h2>
        <button onClick={openAddGoalModal} className="text-sm font-medium text-accent hover:underline">
          + Add goal
        </button>
      </div>

      {goalsWithProgress.length === 0 ? (
        <p className="px-6 py-10 text-sm text-ink-soft">No goals yet — set your first one.</p>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-y-0">
          {goalsWithProgress.map((g) => (
            <div key={g.id} className="flex items-start gap-4 border-b border-hairline p-6 sm:border-r">
              <div className="flex-1">
                <GoalListItem goal={g} onEdit={openEditGoalModal} />
                <p className="mt-2 text-xs uppercase tracking-wide text-ink-soft">{g.category}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditGoalModal(g)}
                  aria-label={`Edit ${g.title}`}
                  className="text-ink-soft transition-colors hover:text-ink"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => deleteGoal.mutate({ id: g.id })}
                  aria-label={`Delete ${g.title}`}
                  className="text-ink-soft transition-colors hover:text-accent"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
