import { useMemo, useState } from "react";
import { CategoryBreakdown } from "../components/CategoryBreakdown";
import { ConsistencyLineChart } from "../components/ConsistencyLineChart";
import { InsightsTabs } from "../components/InsightsTabs";
import { PageStatus } from "../components/PageStatus";
import { RankedList } from "../components/RankedList";
import { WeeklyBarChart } from "../components/WeeklyBarChart";
import { useTrackerData } from "../hooks/useTrackerData";
import {
  computeAtRisk,
  computeCategoryBreakdown,
  computeConsistencyTrend,
  computeStreakLeaders,
  computeWeekLog,
  formatStreak,
} from "../lib/stats";

const RANGES = [12, 26, 52] as const;

export function InsightsPage() {
  const { isLoading, error, habits, logIndex, today } = useTrackerData();
  const [weeks, setWeeks] = useState<(typeof RANGES)[number]>(12);

  const trend = useMemo(
    () => computeConsistencyTrend(habits, logIndex, today, weeks),
    [habits, logIndex, today, weeks]
  );
  const { weekLog, breakdown, leaders, atRisk } = useMemo(
    () => ({
      weekLog: computeWeekLog(habits, logIndex, today),
      breakdown: computeCategoryBreakdown(habits, logIndex, today),
      leaders: computeStreakLeaders(habits, 5),
      atRisk: computeAtRisk(habits, logIndex, today),
    }),
    [habits, logIndex, today]
  );

  if (isLoading || error) return <PageStatus error={error} />;

  return (
    <>
      <InsightsTabs />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 lg:border-r lg:border-hairline">
          <ConsistencyLineChart
            data={trend}
            controls={RANGES.map((w) => (
              <button key={w} onClick={() => setWeeks(w)} aria-pressed={weeks === w} className="chip">
                {w} weeks
              </button>
            ))}
          />
          <div className="grid grid-cols-1 md:grid-cols-2">
            <WeeklyBarChart weekLog={weekLog} />
            <CategoryBreakdown data={breakdown} />
          </div>
        </div>
        <aside>
          <RankedList
            title="Needs attention"
            items={atRisk.map(({ habit, done, missed }) => ({
              id: habit.id,
              name: habit.name,
              detail: missed
                ? `${done} of ${habit.target_per_week}, target missed`
                : `${done} of ${habit.target_per_week}, no days to spare`,
            }))}
            emptyMessage={habits.length === 0 ? "Nothing to show yet." : "Everything is on track this week."}
          />
          <RankedList
            title="Best streaks"
            items={leaders.map((h) => ({ id: h.id, name: h.name, detail: formatStreak(h) }))}
            emptyMessage="No active streaks yet."
          />
        </aside>
      </div>
    </>
  );
}
