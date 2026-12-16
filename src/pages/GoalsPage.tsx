import { useState } from "react";
import { CircleCheck, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { ActionMenu } from "../components/ActionMenu";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { GoalListItem } from "../components/GoalListItem";
import { PageStatus } from "../components/PageStatus";
import { SectionHeader } from "../components/SectionHeader";
import { useDeleteGoal, useSetGoalStatus } from "../hooks/useGoals";
import { useTrackerData } from "../hooks/useTrackerData";
import { useModal } from "../context/ModalContext";
import { showToast } from "../lib/toast";
import type { GoalWithProgress } from "../data/types";

export function GoalsPage() {
  const { isLoading, error, goals, activeGoals, today } = useTrackerData();
  const deleteGoal = useDeleteGoal();
  const setStatus = useSetGoalStatus();
  const { openAddGoalModal, openEditGoalModal } = useModal();
  const [deleteTarget, setDeleteTarget] = useState<GoalWithProgress | null>(null);

  if (isLoading || error) return <PageStatus error={error} />;

  const completedGoals = goals.filter((g) => g.status === "done");

  async function toggleDone({ id, title, status }: GoalWithProgress) {
    const wasDone = status === "done";
    try {
      await setStatus.mutateAsync({ id, status: wasDone ? "active" : "done" });
    } catch {
      return; // the mutation's own error toast covers this
    }
    showToast(`${wasDone ? "Reopened" : "Completed"} "${title}".`, {
      action: { label: "Undo", onClick: () => setStatus.mutate({ id, status }) },
    });
  }

  const renderList = (items: GoalWithProgress[]) => (
    <ul className="grid grid-cols-1 md:grid-cols-2 md:[&>li:nth-child(odd)]:border-r">
      {items.map((g) => (
        <li key={g.id} className="flex items-start gap-1 border-b border-hairline py-4 pr-2 pl-4 md:p-6">
          <div className="min-w-0 flex-1">
            <GoalListItem goal={g} today={today} />
            {g.status === "active" && g.displayProgress >= 100 && (
              <button onClick={() => toggleDone(g)} className="text-link">
                Mark as complete
              </button>
            )}
          </div>
          <ActionMenu
            label={`More actions for ${g.title}`}
            actions={[
              {
                label: g.status === "done" ? "Reopen" : "Mark as complete",
                icon: g.status === "done" ? RotateCcw : CircleCheck,
                onSelect: () => toggleDone(g),
              },
              { label: "Edit", icon: Pencil, onSelect: () => openEditGoalModal(g) },
              { label: "Delete", icon: Trash2, onSelect: () => setDeleteTarget(g), danger: true },
            ]}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <SectionHeader title="Your goals">
        <button onClick={openAddGoalModal} className="text-link max-md:hidden">
          + Add goal
        </button>
      </SectionHeader>

      {activeGoals.length === 0 ? (
        <p className="px-4 py-10 text-sm text-ink-soft md:px-6">
          {completedGoals.length > 0 ? "No goals in progress." : "No goals yet. Set your first one."}
        </p>
      ) : (
        renderList(activeGoals)
      )}

      {completedGoals.length > 0 && (
        <details>
          <summary className="min-h-12 cursor-pointer px-4 py-3.5 text-sm font-medium text-ink-soft md:px-6">
            Completed ({completedGoals.length})
          </summary>
          <div className="border-t border-hairline">{renderList(completedGoals)}</div>
        </details>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete goal"
          message={`This permanently deletes "${deleteTarget.title}". Your habits and their history aren't affected.`}
          onConfirm={() => deleteGoal.mutate({ id: deleteTarget.id })}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
