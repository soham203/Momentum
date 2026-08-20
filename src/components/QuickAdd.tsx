import { Plus } from "lucide-react";

export function QuickAdd({ onAddHabit }: { onAddHabit: () => void }) {
  return (
    <div className="flex flex-col gap-3 bg-ink p-6 text-paper">
      <h3 className="font-serif text-xl">Start a new habit</h3>
      <p className="text-sm text-paper/70">
        Small, specific, and tracked daily. That's how streaks are built.
      </p>
      <button
        onClick={onAddHabit}
        className="mt-1 flex items-center justify-center gap-2 bg-accent px-4 py-2.5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
      >
        <Plus size={16} />
        Add habit
      </button>
    </div>
  );
}
