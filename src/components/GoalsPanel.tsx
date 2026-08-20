import { GoalListItem } from "./GoalListItem";
import type { GoalWithProgress } from "../data/types";

interface GoalsPanelProps {
  goals: GoalWithProgress[];
}

export function GoalsPanel({ goals }: GoalsPanelProps) {
  return (
    <div className="border-b border-hairline">
      <div className="px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Goals in Progress</span>
      </div>
      {goals.length === 0 ? (
        <p className="px-6 pb-6 text-sm text-ink-soft">No active goals yet.</p>
      ) : (
        <div className="flex flex-col gap-5 px-6 pb-6">
          {goals.map((g) => (
            <GoalListItem key={g.id} goal={g} />
          ))}
        </div>
      )}
    </div>
  );
}
