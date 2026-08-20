import { useState, type FormEvent } from "react";
import { Modal } from "./Modal";
import { iconMap } from "./icons";
import { useAddHabit, useUpdateHabit } from "../hooks/useHabits";
import type { HabitCategory, HabitColor, HabitWithStats } from "../data/types";

const CATEGORIES: HabitCategory[] = ["Health", "Mind", "Work", "Creative", "Home"];
const COLORS: HabitColor[] = ["accent", "good", "ink"];
const colorSwatch: Record<HabitColor, string> = {
  accent: "bg-accent",
  good: "bg-good",
  ink: "bg-ink",
};

interface AddEditHabitModalProps {
  habit: HabitWithStats | null;
  onClose: () => void;
}

export function AddEditHabitModal({ habit, onClose }: AddEditHabitModalProps) {
  const isEdit = !!habit;
  const [name, setName] = useState(habit?.name ?? "");
  const [category, setCategory] = useState<HabitCategory>(habit?.category ?? "Health");
  const [icon, setIcon] = useState(habit?.icon ?? Object.keys(iconMap)[0]);
  const [color, setColor] = useState<HabitColor>(habit?.color ?? "accent");
  const [targetPerWeek, setTargetPerWeek] = useState(habit?.target_per_week ?? 7);
  const [error, setError] = useState<string | null>(null);

  const addHabit = useAddHabit();
  const updateHabit = useUpdateHabit();
  const submitting = addHabit.isPending || updateHabit.isPending;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Give the habit a name.");
      return;
    }
    try {
      const input = { name: name.trim(), category, icon, color, target_per_week: targetPerWeek };
      if (isEdit) {
        await updateHabit.mutateAsync({ id: habit.id, ...input });
      } else {
        await addHabit.mutateAsync(input);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <Modal title={isEdit ? "Edit habit" : "New habit"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Morning Run"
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

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Icon</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(iconMap).map(([key, Icon]) => (
              <button
                type="button"
                key={key}
                aria-label={key}
                onClick={() => setIcon(key)}
                className={`flex h-10 w-10 items-center justify-center border ${
                  icon === key ? "border-ink text-ink" : "border-hairline text-ink-soft"
                }`}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Color</span>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                type="button"
                key={c}
                aria-label={c}
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full ${colorSwatch[c]} ${
                  color === c ? "ring-2 ring-offset-2 ring-ink" : ""
                }`}
              />
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Target days per week</span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setTargetPerWeek(n)}
                className={`flex h-9 w-9 items-center justify-center border text-sm ${
                  targetPerWeek === n ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </label>

        {error && <p className="text-sm text-accent">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="bg-accent px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Add habit"}
        </button>
      </form>
    </Modal>
  );
}
