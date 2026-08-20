import { addDays, dayIndexMonFirst, startOfWeekMonday, toISODate } from "./dateUtils";
import type { GoalRow, GoalWithProgress, HabitLogRow, HabitRow, HabitWithStats } from "../data/types";

function completedDateSet(habitId: string, logs: HabitLogRow[]): Set<string> {
  const dates = new Set<string>();
  for (const log of logs) {
    if (log.habit_id === habitId && log.completed) dates.add(log.date);
  }
  return dates;
}

export function computeStreak(habitId: string, logs: HabitLogRow[], today: Date): number {
  const done = completedDateSet(habitId, logs);
  let cursor = today;
  if (!done.has(toISODate(cursor))) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (done.has(toISODate(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function computeWeek(habitId: string, logs: HabitLogRow[], weekStart: Date): boolean[] {
  const done = completedDateSet(habitId, logs);
  return Array.from({ length: 7 }, (_, i) => done.has(toISODate(addDays(weekStart, i))));
}

export function withStats(habits: HabitRow[], logs: HabitLogRow[], today: Date): HabitWithStats[] {
  const weekStart = startOfWeekMonday(today);
  return habits.map((habit) => ({
    ...habit,
    streak: computeStreak(habit.id, logs, today),
    week: computeWeek(habit.id, logs, weekStart),
  }));
}

export function computeTodayStats(
  habits: HabitRow[],
  logs: HabitLogRow[],
  activeGoalCount: number,
  today: Date
) {
  const todayIso = toISODate(today);
  const todayLogged = new Set(logs.filter((l) => l.completed && l.date === todayIso).map((l) => l.habit_id));
  const active = habits.filter((h) => !h.archived);
  const completed = active.filter((h) => todayLogged.has(h.id)).length;
  const bestStreak = active.reduce((max, h) => Math.max(max, computeStreak(h.id, logs, today)), 0);

  return {
    completed,
    total: active.length,
    bestStreak,
    activeGoals: activeGoalCount,
  };
}

export function computeConsistencyTrend(
  habits: HabitRow[],
  logs: HabitLogRow[],
  today: Date,
  weeks = 12
): { week: string; rate: number }[] {
  const active = habits.filter((h) => !h.archived);
  const denominator = active.length * 7;
  const currentWeekStart = startOfWeekMonday(today);

  const result: { week: string; rate: number }[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const weekStart = addDays(currentWeekStart, -7 * w);
    const weekDates = new Set(Array.from({ length: 7 }, (_, i) => toISODate(addDays(weekStart, i))));
    const completedCount = logs.filter(
      (l) => l.completed && weekDates.has(l.date) && active.some((h) => h.id === l.habit_id)
    ).length;
    const rate = denominator > 0 ? Math.round((completedCount / denominator) * 100) : 0;
    result.push({ week: `Wk ${weeks - w}`, rate });
  }
  return result;
}

export function computeWeekLog(
  habits: HabitRow[],
  logs: HabitLogRow[],
  today: Date
): { date: string; completed: number; total: number }[] {
  const active = habits.filter((h) => !h.archived);
  const weekStart = startOfWeekMonday(today);
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return dayLabels.map((label, i) => {
    const iso = toISODate(addDays(weekStart, i));
    const completed = logs.filter(
      (l) => l.completed && l.date === iso && active.some((h) => h.id === l.habit_id)
    ).length;
    return { date: label, completed, total: active.length };
  });
}

export function computeCategoryBreakdown(
  habits: HabitRow[],
  logs: HabitLogRow[],
  today: Date
): { category: string; rate: number }[] {
  const active = habits.filter((h) => !h.archived);
  const weekStart = startOfWeekMonday(today);
  const byCategory = new Map<string, { done: number; target: number }>();

  for (const habit of active) {
    const entry = byCategory.get(habit.category) ?? { done: 0, target: 0 };
    const week = computeWeek(habit.id, logs, weekStart);
    entry.done += week.filter(Boolean).length;
    entry.target += habit.target_per_week;
    byCategory.set(habit.category, entry);
  }

  return Array.from(byCategory.entries()).map(([category, { done, target }]) => ({
    category,
    rate: target > 0 ? Math.round((done / target) * 100) : 0,
  }));
}

export function computeLeaderboard(
  habits: HabitRow[],
  logs: HabitLogRow[],
  today: Date,
  mode: "best" | "worst",
  limit = 5
): (HabitWithStats & { weekRate: number })[] {
  const weekStart = startOfWeekMonday(today);
  const active = withStats(
    habits.filter((h) => !h.archived),
    logs,
    today
  ).map((h) => ({
    ...h,
    weekRate: h.target_per_week > 0 ? computeWeek(h.id, logs, weekStart).filter(Boolean).length / h.target_per_week : 0,
  }));

  const sorted =
    mode === "best"
      ? [...active].sort((a, b) => b.streak - a.streak)
      : [...active].sort((a, b) => a.weekRate - b.weekRate);

  return sorted.slice(0, limit);
}

function daysBetweenInclusive(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  return Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
}

export function computeGoalsWithProgress(
  goals: GoalRow[],
  habits: HabitRow[],
  logs: HabitLogRow[]
): GoalWithProgress[] {
  const habitById = new Map(habits.map((h) => [h.id, h]));

  return goals.map((goal) => {
    const linkedIds = goal.linked_habit_ids ?? [];

    // Progress is only auto-computed when habits are linked AND a deadline
    // is set — the deadline is what defines the denominator (days × habits).
    // Without one, this falls back to the manual `progress` field.
    if (linkedIds.length === 0 || !goal.deadline) {
      return {
        ...goal,
        displayProgress: goal.progress,
        linkedHabitNames: [],
        completedCount: null,
        totalCount: null,
      };
    }

    // Only counts from the day the goal was created onward, so linking a
    // habit with existing history doesn't instantly "complete" the goal.
    const startIso = toISODate(new Date(goal.created_at));
    const deadlineIso = goal.deadline;
    const dayCount = Math.max(1, daysBetweenInclusive(startIso, deadlineIso));
    const totalCount = linkedIds.length * dayCount;

    const completedCount = logs.filter(
      (l) => l.completed && linkedIds.includes(l.habit_id) && l.date >= startIso && l.date <= deadlineIso
    ).length;

    const linkedHabitNames = linkedIds
      .map((id) => habitById.get(id)?.name)
      .filter((name): name is string => !!name);

    return {
      ...goal,
      displayProgress: Math.min(100, Math.round((completedCount / totalCount) * 100)),
      linkedHabitNames,
      completedCount,
      totalCount,
    };
  });
}

export { dayIndexMonFirst };
