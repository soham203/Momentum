import { format, parseISO } from "date-fns";
import type { GoalRow } from "../data/types";

interface GoalListItemProps {
  goal: GoalRow;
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
        <span className="text-ink-soft">{goal.progress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full rounded-full bg-good" style={{ width: `${goal.progress}%` }} />
      </div>
      {goal.deadline && (
        <p className="mt-1 text-xs text-ink-soft">Due {format(parseISO(goal.deadline), "MMM d")}</p>
      )}
    </div>
  );
}
