import { format, parseISO } from "date-fns";
import type { GoalRow, GoalWithProgress } from "../data/types";

interface GoalListItemProps {
  goal: GoalWithProgress;
  onEdit?: (goal: GoalRow) => void;
}

export function GoalListItem({ goal, onEdit }: GoalListItemProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <button
          onClick={onEdit ? () => onEdit(goal) : undefined}
          className={`font-medium text-ink ${onEdit ? "hover:underline" : ""}`}
        >
          {goal.title}
        </button>
        <span className="text-ink-soft">{goal.displayProgress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full rounded-full bg-good" style={{ width: `${goal.displayProgress}%` }} />
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-ink-soft">
        <span>
          {goal.linkedHabitNames.length > 0
            ? `${goal.completedCount}/${goal.totalCount} · ${goal.linkedHabitNames.join(", ")}`
            : null}
        </span>
        {goal.deadline && <span>Due {format(parseISO(goal.deadline), "MMM d")}</span>}
      </div>
    </div>
  );
}
