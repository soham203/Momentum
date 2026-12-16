import { lazy, Suspense, useState } from "react";
import { HabitList } from "../components/HabitList";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PageStatus } from "../components/PageStatus";
import { SectionHeader } from "../components/SectionHeader";
import { useModal } from "../context/ModalContext";
import { useDeleteHabit } from "../hooks/useHabits";
import { useTrackerData } from "../hooks/useTrackerData";
import { CATEGORIES, type HabitCategory, type HabitWithStats } from "../data/types";

const ReorderHabits = lazy(() =>
  import("../components/ReorderHabits").then((m) => ({ default: m.ReorderHabits }))
);

const FILTERS = ["All", ...CATEGORIES] as const;

export function HabitsPage() {
  const { isLoading, error, allHabits, habits, today } = useTrackerData();
  const deleteHabit = useDeleteHabit();
  const { openAddHabitModal } = useModal();

  const [category, setCategory] = useState<HabitCategory | "All">("All");
  const [showArchived, setShowArchived] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HabitWithStats | null>(null);

  if (isLoading || error) return <PageStatus error={error} />;

  if (reordering) {
    return (
      <>
        <SectionHeader title="Reorder habits">
          <button onClick={() => setReordering(false)} className="text-link">
            Done
          </button>
        </SectionHeader>
        <Suspense fallback={<PageStatus error={null} />}>
          <ReorderHabits habits={habits} />
        </Suspense>
      </>
    );
  }

  const filtered = allHabits.filter(
    (h) => (showArchived || !h.archived) && (category === "All" || h.category === category)
  );

  return (
    <>
      <div className="flex gap-2 overflow-x-auto border-b border-hairline px-4 py-3 md:px-6">
        {FILTERS.map((c) => (
          <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className="chip">
            {c}
          </button>
        ))}
        {allHabits.some((h) => h.archived) && (
          <button onClick={() => setShowArchived((s) => !s)} aria-pressed={showArchived} className="chip md:ml-auto">
            Show archived
          </button>
        )}
      </div>

      <SectionHeader title="Manage habits">
        <div className="flex gap-5">
          {habits.length > 1 && (
            <button onClick={() => setReordering(true)} className="text-link">
              Reorder
            </button>
          )}
          <button onClick={openAddHabitModal} className="text-link max-md:hidden">
            + Add habit
          </button>
        </div>
      </SectionHeader>
      {filtered.length === 0 ? (
        <p className="px-4 py-10 text-sm text-ink-soft md:px-6">
          {allHabits.length === 0 ? "No habits yet. Add your first one to get started." : "Nothing matches these filters."}
        </p>
      ) : (
        <HabitList habits={filtered} today={today} onDelete={setDeleteTarget} />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete habit"
          message={`This permanently deletes "${deleteTarget.name}" and its entire history, including its streak. To keep the history, archive it instead.`}
          onConfirm={() => deleteHabit.mutate({ id: deleteTarget.id })}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
