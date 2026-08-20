import { TodayHero } from "../components/TodayHero";
import { HabitGrid } from "../components/HabitGrid";
import { StreakLeaders } from "../components/StreakLeaders";
import { GoalsPanel } from "../components/GoalsPanel";
import { QuickAdd } from "../components/QuickAdd";
import { ConsistencyLineChart } from "../components/ConsistencyLineChart";
import { WeeklyBarChart } from "../components/WeeklyBarChart";
import { useDashboardData } from "../hooks/useDashboardData";
import { useToggleHabitLog } from "../hooks/useHabitLogs";
import { useArchiveHabit } from "../hooks/useHabits";
import { useModal } from "../context/ModalContext";
import { computeLeaderboard } from "../lib/stats";
import { todayISO } from "../lib/dateUtils";
import type { HabitWithStats } from "../data/types";

export function DashboardPage() {
  const { isLoading, error, habits, habitsWithStats, logs, goals, todayStats, consistencyTrend, weekLog } =
    useDashboardData();
  const toggleLog = useToggleHabitLog();
  const archiveHabit = useArchiveHabit();
  const { openAddHabitModal, openEditHabitModal } = useModal();

  if (isLoading) {
    return <p className="p-8 text-sm text-ink-soft">Loading your dashboard…</p>;
  }
  if (error) {
    return <p className="p-8 text-sm text-accent">Couldn't load your data: {error.message}</p>;
  }

  const best = computeLeaderboard(habits, logs, new Date(), "best", 5);
  const leaderName = best[0]?.name ?? null;

  function handleToggle(habit: HabitWithStats, nextCompleted: boolean) {
    toggleLog.mutate({ habitId: habit.id, date: todayISO(), nextCompleted });
  }

  function handleArchive(habit: HabitWithStats) {
    archiveHabit.mutate({ id: habit.id, archived: true });
  }

  return (
    <>
      <TodayHero todayStats={todayStats} leaderName={leaderName} />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col border-b border-hairline lg:border-r">
          <HabitGrid
            habits={habitsWithStats}
            onToggleToday={handleToggle}
            onAddHabit={openAddHabitModal}
            onEdit={openEditHabitModal}
            onArchive={handleArchive}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2">
            <WeeklyBarChart weekLog={weekLog} />
            <ConsistencyLineChart data={consistencyTrend} />
          </div>
        </div>
        <aside className="flex flex-col border-b border-hairline lg:border-b-0 lg:border-l-0">
          <StreakLeaders items={best} />
          <GoalsPanel goals={goals} />
          <QuickAdd onAddHabit={openAddHabitModal} />
        </aside>
      </div>
    </>
  );
}
