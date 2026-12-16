import { useState, type FormEvent } from "react";
import { Modal, ModalFooter } from "./Modal";
import { getErrorMessage } from "../lib/errors";
import { HABIT_COLORS } from "../lib/habitColors";
import { iconMap } from "./icons";
import { useAddHabit, useUpdateHabit } from "../hooks/useHabits";
import { CATEGORIES, type HabitCategory, type HabitColor, type HabitWithStats } from "../data/types";

const COLORS = Object.keys(HABIT_COLORS) as HabitColor[];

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
      setError(getErrorMessage(err));
    }
  }

  return (
    <Modal title={isEdit ? "Edit habit" : "New habit"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Name</span>
          <input
            data-autofocus
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Morning Run"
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
          <span className="text-ink-soft">Icon</span>
          <div className="grid grid-cols-6 gap-1.5">
            {Object.entries(iconMap).map(([key, Icon]) => (
              <button
                type="button"
                key={key}
                aria-label={key.replace(/([a-z])([A-Z])/g, "$1 $2")}
                aria-pressed={icon === key}
                onClick={() => setIcon(key)}
                className={`flex h-11 items-center justify-center border-2 ${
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
          <div className="flex flex-wrap gap-3">
            {COLORS.map((c) => (
              <button
                type="button"
                key={c}
                aria-label={HABIT_COLORS[c].name}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className={`h-11 w-11 rounded-full ${HABIT_COLORS[c].swatch} ${
                  color === c ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5 text-sm">
          <span className="text-ink-soft">Target days per week</span>
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setTargetPerWeek(n)}
                aria-pressed={targetPerWeek === n}
                className="chip px-0 text-sm"
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <ModalFooter>
          {error && (
            <p role="alert" className="mb-2 text-sm text-accent">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Add habit"}
          </button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
