import { useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { useAddGoal, useUpdateGoal } from "../hooks/useGoals";
import { useHabits } from "../hooks/useHabits";
import type { GoalRow, HabitCategory } from "../data/types";

const CATEGORIES: HabitCategory[] = ["Health", "Mind", "Work", "Creative", "Home"];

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
  const [linkedHabitId, setLinkedHabitId] = useState<string | null>(goal?.linked_habit_id ?? null);
  const [targetCount, setTargetCount] = useState(goal?.target_count ?? 10);
  const [error, setError] = useState<string | null>(null);

  const { data: habits } = useHabits();
  const addGoal = useAddGoal();
  const updateGoal = useUpdateGoal();
  const submitting = addGoal.isPending || updateGoal.isPending;
  const isLinked = linkedHabitId !== null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Give the goal a title.");
      return;
    }
    try {
      const input = {
        title: title.trim(),
        category,
        progress: isLinked ? 0 : progress,
        deadline: deadline || null,
        linked_habit_id: linkedHabitId,
        target_count: isLinked ? targetCount : null,
      };
      if (isEdit) {
        await updateGoal.mutateAsync({ id: goal.id, ...input });
      } else {
        await addGoal.mutateAsync(input);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <Modal title={isEdit ? "Edit goal" : "New goal"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Title</span>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Run a half marathon"
            className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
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
                className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wide border ${
                  category === c ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Track via a habit (optional)</span>
          <select
            value={linkedHabitId ?? ""}
            onChange={(e) => setLinkedHabitId(e.target.value || null)}
            className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
          >
            <option value="">Not linked — track progress manually</option>
            {habits?.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-ink-soft">
            {isLinked
              ? "Progress will be calculated automatically from how many times you complete that habit."
              : "Or pick a habit above and progress updates itself as you check it off."}
          </span>
        </label>

        {isLinked ? (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-ink-soft">Target — number of completions for 100%</span>
            <input
              type="number"
              min={1}
              value={targetCount}
              onChange={(e) => setTargetCount(Math.max(1, Number(e.target.value)))}
              className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
            />
          </label>
        ) : (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-ink-soft">Progress — {progress}%</span>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="accent-accent"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Deadline</span>
          <input
            type="date"
            value={deadline ?? ""}
            onChange={(e) => setDeadline(e.target.value)}
            className="border border-hairline bg-paper px-3 py-2 text-ink outline-none focus:border-ink"
          />
        </label>

        {error && <p className="text-sm text-accent">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-accent px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Add goal"}
        </button>
      </form>
    </Modal>
  );
}
