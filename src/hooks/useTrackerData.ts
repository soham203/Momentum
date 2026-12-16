import { useMemo } from "react";
import { useAllHabits } from "./useHabits";
import { useHabitLogs } from "./useHabitLogs";
import { useGoals } from "./useGoals";
import { useToday } from "./useToday";
import { computeGoalsWithProgress, indexLogs, withStats } from "../lib/stats";

/** Everything the signed-in screens derive their views from. Queries are shared and cached. */
export function useTrackerData() {
  const habitsQuery = useAllHabits();
  const logsQuery = useHabitLogs();
  const goalsQuery = useGoals();
  const today = useToday();

  const logIndex = useMemo(() => indexLogs(logsQuery.data ?? []), [logsQuery.data]);
  const allHabits = useMemo(
    () => withStats(habitsQuery.data ?? [], logIndex, today),
    [habitsQuery.data, logIndex, today]
  );
  const habits = useMemo(() => allHabits.filter((h) => !h.archived), [allHabits]);
  const goals = useMemo(
    () => computeGoalsWithProgress(goalsQuery.data ?? [], allHabits, logIndex),
    [goalsQuery.data, allHabits, logIndex]
  );
  const activeGoals = useMemo(() => goals.filter((g) => g.status === "active"), [goals]);

  return {
    isLoading: habitsQuery.isLoading || logsQuery.isLoading || goalsQuery.isLoading,
    error: habitsQuery.error ?? logsQuery.error ?? goalsQuery.error,
    today,
    logIndex,
    allHabits,
    habits,
    goals,
    activeGoals,
  };
}
