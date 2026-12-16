import { useArchiveHabit } from "./useHabits";
import { showToast } from "../lib/toast";
import type { HabitRow } from "../data/types";

/** Archives or restores a habit, then offers to undo it. */
export function useArchiveWithUndo() {
  const archiveHabit = useArchiveHabit();

  return async function toggleArchived({ id, name, archived }: HabitRow) {
    try {
      await archiveHabit.mutateAsync({ id, archived: !archived });
    } catch {
      return; // the mutation's own error toast covers this
    }
    showToast(`${archived ? "Restored" : "Archived"} "${name}".`, {
      action: { label: "Undo", onClick: () => archiveHabit.mutate({ id, archived }) },
    });
  };
}
