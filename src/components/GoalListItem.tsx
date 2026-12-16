import { format, isSameYear, parseISO } from "date-fns";
import { toISODate } from "../lib/dateUtils";
import type { GoalWithProgress } from "../data/types";

function formatDeadline(deadline: string, today: Date): string {
  const date = parseISO(deadline);
  return format(date, isSameYear(date, today) ? "MMM d" : "MMM d, yyyy");
}

export function GoalListItem({ goal, today }: { goal: GoalWithProgress; today: Date }) {
  const done = goal.status === "done";
  const overdue = !done && !!goal.deadline && goal.deadline < toISODate(today) && goal.displayProgress < 100;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 font-medium break-words text-ink">{goal.title}</span>
        <span className="text-ink-soft">{done ? "Done" : `${goal.displayProgress}%`}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full rounded-full bg-good" style={{ width: `${done ? 100 : goal.displayProgress}%` }} />
      </div>
      <div className="mt-1 flex items-start justify-between gap-3 text-xs text-ink-soft">
        <span className="min-w-0 break-words">
          {goal.linkedHabitNames.length > 0
            ? `${goal.completedCount}/${goal.totalCount} · ${goal.linkedHabitNames.join(", ")}`
            : goal.category}
        </span>
        {goal.deadline && (
          <span className={`shrink-0 ${overdue ? "font-medium text-accent" : ""}`}>
            {overdue ? "Overdue since" : "Due"} {formatDeadline(goal.deadline, today)}
          </span>
        )}
      </div>
    </div>
  );
}
