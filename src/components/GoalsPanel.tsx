import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { GoalListItem } from "./GoalListItem";
import type { GoalWithProgress } from "../data/types";

export function GoalsPanel({ goals, today }: { goals: GoalWithProgress[]; today: Date }) {
  return (
    <section>
      <SectionHeader title="Goals">
        <Link to="/goals" className="text-link">
          View all
        </Link>
      </SectionHeader>
      {goals.length === 0 ? (
        <p className="px-4 py-6 text-sm text-ink-soft md:px-6">No active goals yet.</p>
      ) : (
        <div className="flex flex-col gap-5 px-4 py-5 md:px-6">
          {goals.map((g) => (
            <GoalListItem key={g.id} goal={g} today={today} />
          ))}
        </div>
      )}
    </section>
  );
}
