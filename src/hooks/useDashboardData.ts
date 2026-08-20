import { useHabits } from "./useHabits";
import { useHabitLogs } from "./useHabitLogs";
import { useGoals } from "./useGoals";
import {
  computeCategoryBreakdown,
  computeConsistencyTrend,
  computeGoalsWithProgress,
  computeTodayStats,
  computeWeekLog,
  withStats,
} from "../lib/stats";

export function useDashboardData() {
  const habitsQuery = useHabits();
  const logsQuery = useHabitLogs();
  const goalsQuery = useGoals();

  const isLoading = habitsQuery.isLoading || logsQuery.isLoading || goalsQuery.isLoading;
  const error = habitsQuery.error ?? logsQuery.error ?? goalsQuery.error;

  const habits = habitsQuery.data ?? [];
  const logs = logsQuery.data ?? [];
  const goals = goalsQuery.data ?? [];
  const today = new Date();

  const habitsWithStats = withStats(habits, logs, today);
  const goalsWithProgress = computeGoalsWithProgress(goals, habits, logs);
  const todayStats = computeTodayStats(habits, logs, goals.length, today);
  const consistencyTrend = computeConsistencyTrend(habits, logs, today);
  const weekLog = computeWeekLog(habits, logs, today);
  const categoryBreakdown = computeCategoryBreakdown(habits, logs, today);

  return {
    isLoading,
    error,
    habits,
    habitsWithStats,
    logs,
    goals: goalsWithProgress,
    todayStats,
    consistencyTrend,
    weekLog,
    categoryBreakdown,
  };
}
