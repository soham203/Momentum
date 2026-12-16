import { useState, type FormEvent } from "react";
import { Modal, ModalFooter } from "./Modal";
import { getErrorMessage } from "../lib/errors";
import { useAddGoal, useUpdateGoal } from "../hooks/useGoals";
import { useAllHabits } from "../hooks/useHabits";
import { todayISO } from "../lib/dateUtils";
import { CATEGORIES, type GoalRow, type HabitCategory } from "../data/types";


interface AddEditGoalModalProps {
  goal: GoalRow | null;
  onClose: () => void;
}

export function AddEditGoalModal({ goal, onClose }: AddEditGoalModalProps) {
  const isEdit = !!goal;
  const [title, setTitle] = useState(goal?.title ?? "");
  const [category, setCategory] = useState<HabitCategory>(goal?.category ?? "Health");
  const [progress, setProgress] = useState(goal?.progress ?? 0);
  const [deadline, setDeadline] = useState(goal?.deadline ?? "");
  const [selectedIds, setSelectedIds] = useState<string[]>(goal?.linked_habit_ids ?? []);
  const [error, setError] = useState<string | null>(null);

  const { data: allHabits } = useAllHabits();
  const addGoal = useAddGoal();
  const updateGoal = useUpdateGoal();
  const submitting = addGoal.isPending || updateGoal.isPending;
  // Ids of deleted habits are dropped: the database rejects goals that point at
  // them. Archived habits stay listed only if already linked, so they can be removed.
  const habits = allHabits?.filter((h) => !h.archived || selectedIds.includes(h.id));
  const linkedHabitIds = allHabits ? selectedIds.filter((id) => allHabits.some((h) => h.id === id)) : selectedIds;
  const isLinked = linkedHabitIds.length > 0;

  function toggleHabit(habitId: string) {
    setSelectedIds((ids) => (ids.includes(habitId) ? ids.filter((id) => id !== habitId) : [...ids, habitId]));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Give the goal a title.");
      return;
    }
    if (isLinked && !deadline) {
      setError("Set a deadline so progress can be calculated automatically.");
      return;
    }
    try {
      const input = {
        title: title.trim(),
        category,
        progress: isLinked ? 0 : progress,
        deadline: deadline || null,
        linked_habit_ids: linkedHabitIds,
      };
      if (isEdit) {
        await updateGoal.mutateAsync({ id: goal.id, ...input });
      } else {
        await addGoal.mutateAsync(input);
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <Modal title={isEdit ? "Edit goal" : "New goal"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Title</span>
          <input
            data-autofocus
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Run a half marathon"
            className="field"
          />
        </label>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Category</span>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className="chip"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Track via habits (optional)</span>
          {!habits || habits.length === 0 ? (
            <p className="text-xs text-ink-soft">Add a habit first to link it to a goal.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {habits.map((h) => (
                <button
                  type="button"
                  key={h.id}
                  onClick={() => toggleHabit(h.id)}
                  aria-pressed={linkedHabitIds.includes(h.id)}
                  className="chip max-w-full min-w-0 break-words"
                >
                  {h.name}
                  {h.archived && " (archived)"}
                </button>
              ))}
            </div>
          )}
          <span className="text-xs text-ink-soft">
            {isLinked
              ? "Progress is worked out from these habits' weekly targets between the day you create the goal and its deadline."
              : "Link habits and progress updates itself as you check them off."}
          </span>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">
            Deadline{isLinked && <span className="text-accent"> — required to auto-calculate progress</span>}
          </span>
          <input
            type="date"
            // Existing goals may already be overdue and still need editing.
            min={isEdit ? undefined : todayISO()}
            value={deadline ?? ""}
            onChange={(e) => setDeadline(e.target.value)}
            className="field"
          />
        </label>

        {!isLinked && (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-ink-soft">Progress — {progress}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="h-11 accent-accent"
            />
          </label>
        )}

        <ModalFooter>
          {error && (
            <p role="alert" className="mb-2 text-sm text-accent">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Add goal"}
          </button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
