import { useState } from "react";
import { Check } from "lucide-react";
import { HabitBadge } from "./HabitBadge";
import { useAddHabits } from "../hooks/useHabits";
import { useModal } from "../context/ModalContext";
import { STARTER_HABITS } from "../lib/starterHabits";

/** First-run screen: pick a few ready-made habits instead of facing a blank form. */
export function StarterHabits() {
  const [picked, setPicked] = useState<string[]>([]);
  const addHabits = useAddHabits();
  const { openAddHabitModal } = useModal();

  function toggle(name: string) {
    setPicked((names) => (names.includes(name) ? names.filter((n) => n !== name) : [...names, name]));
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 md:py-14">
      <h1 className="font-serif text-3xl leading-tight text-ink md:text-4xl">Start with two or three.</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Small habits are easier to keep. You can change any of these later.
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {STARTER_HABITS.map((habit) => {
          const selected = picked.includes(habit.name);
          return (
            <li key={habit.name}>
              <button
                onClick={() => toggle(habit.name)}
                aria-pressed={selected}
                className={`flex min-h-16 w-full items-center gap-3 border-2 px-3 text-left transition-colors ${
                  selected ? "border-good" : "border-hairline hover:border-ink-soft"
                }`}
              >
                <HabitBadge habit={habit} />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-base text-ink">{habit.name}</span>
                  <span className="block text-xs text-ink-soft">
                    {habit.target_per_week === 7 ? "Every day" : `${habit.target_per_week} days a week`}
                  </span>
                </span>
                {selected && <Check size={20} className="shrink-0 animate-pop text-good" />}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        onClick={() => addHabits.mutate(STARTER_HABITS.filter((h) => picked.includes(h.name)))}
        disabled={picked.length === 0 || addHabits.isPending}
        className="btn-primary mt-6 w-full"
      >
        {addHabits.isPending
          ? "Adding…"
          : picked.length === 0
            ? "Pick at least one"
            : `Add ${picked.length} habit${picked.length === 1 ? "" : "s"}`}
      </button>
      <button onClick={openAddHabitModal} className="text-link mt-2 w-full justify-center">
        Create your own instead
      </button>
    </section>
  );
}
