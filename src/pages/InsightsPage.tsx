import { useMemo, useState } from "react";
import { ConsistencyLineChart } from "../components/ConsistencyLineChart";
import { CategoryBreakdown } from "../components/CategoryBreakdown";
import { StreakLeaders } from "../components/StreakLeaders";
import { useHabits } from "../hooks/useHabits";
import { useHabitLogs } from "../hooks/useHabitLogs";
import { computeCategoryBreakdown, computeConsistencyTrend, computeLeaderboard } from "../lib/stats";

const RANGES = [12, 26, 52] as const;

export function InsightsPage() {
  const { data: habits, isLoading: habitsLoading, error: habitsError } = useHabits();
  const { data: logs, isLoading: logsLoading, error: logsError } = useHabitLogs();
  const [weeks, setWeeks] = useState<(typeof RANGES)[number]>(12);
  const today = useMemo(() => new Date(), []);

  const trend = useMemo(
    () => computeConsistencyTrend(habits ?? [], logs ?? [], today, weeks),
    [habits, logs, today, weeks]
  );
  const breakdown = useMemo(
    () => computeCategoryBreakdown(habits ?? [], logs ?? [], today),
    [habits, logs, today]
  );
  const best = useMemo(
    () => computeLeaderboard(habits ?? [], logs ?? [], today, "best"),
    [habits, logs, today]
  );
  const worst = useMemo(
    () => computeLeaderboard(habits ?? [], logs ?? [], today, "worst"),
    [habits, logs, today]
  );

  if (habitsLoading || logsLoading) return <p className="p-8 text-sm text-ink-soft">Loading insights…</p>;
  if (habitsError || logsError)
    return <p className="p-8 text-sm text-accent">Couldn't load insights: {(habitsError ?? logsError)?.message}</p>;

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col border-b border-hairline lg:border-r">
          <div className="border-b border-hairline">
            <ConsistencyLineChart
              data={trend}
              title="Consistency"
              headerExtra={
                <div className="flex gap-1.5">
                  {RANGES.map((w) => (
                    <button
                      key={w}
                      onClick={() => setWeeks(w)}
                      className={`px-2.5 py-1 text-xs font-medium border ${
                        weeks === w ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft"
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              }
            />
          </div>
          <CategoryBreakdown data={breakdown} />
        </div>
        <aside className="flex flex-col border-b border-hairline lg:border-b-0">
          <StreakLeaders items={best} title="Best Streaks" mode="best" />
          <StreakLeaders items={worst} title="Needs Attention" mode="worst" />
        </aside>
      </div>
    </div>
  );
}
