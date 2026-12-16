import { format } from "date-fns";
import { addDays, dayIndexMonFirst, fromISODate, startOfWeekMonday, toISODate } from "./dateUtils";
import type { DayLog, GoalRow, GoalWithProgress, HabitLogRow, HabitRow, HabitWithStats, StreakUnit } from "../data/types";

/** habit id -> dates (YYYY-MM-DD) it was completed on */
export type LogIndex = Map<string, Set<string>>;

const NO_DATES: ReadonlySet<string> = new Set();

export function indexLogs(logs: HabitLogRow[]): LogIndex {
  const index: LogIndex = new Map();
  for (const log of logs) {
    if (!log.completed) continue;
    const dates = index.get(log.habit_id);
    if (dates) dates.add(log.date);
    else index.set(log.habit_id, new Set([log.date]));
  }
  return index;
}

function datesFor(habitId: string, index: LogIndex): ReadonlySet<string> {
  return index.get(habitId) ?? NO_DATES;
}

/** First day each habit counts from: its creation date, or an earlier back-filled log. */
export function habitStartDates(habits: HabitRow[], index: LogIndex): Map<string, string> {
  return new Map(
    habits.map((habit) => {
      let start = toISODate(new Date(habit.created_at));
      for (const date of datesFor(habit.id, index)) if (date < start) start = date;
      return [habit.id, start];
    })
  );
}

function countInWeek(done: ReadonlySet<string>, weekStart: Date): number {
  let count = 0;
  for (let i = 0; i < 7; i++) if (done.has(toISODate(addDays(weekStart, i)))) count += 1;
  return count;
}

/**
 * Daily habits (target 7) count consecutive days. Anything less frequent
 * counts consecutive weeks in which the weekly target was met, since rest
 * days are part of the plan. An unfinished today/this week never breaks a streak.
 */
export function computeStreak(habit: HabitRow, index: LogIndex, today: Date): { streak: number; streakUnit: StreakUnit } {
  const done = datesFor(habit.id, index);
  let streak = 0;

  if (habit.target_per_week >= 7) {
    let cursor = done.has(toISODate(today)) ? today : addDays(today, -1);
    while (done.has(toISODate(cursor))) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return { streak, streakUnit: "day" };
  }

  const thisWeek = startOfWeekMonday(today);
  if (countInWeek(done, thisWeek) >= habit.target_per_week) streak += 1;
  let cursor = addDays(thisWeek, -7);
  while (countInWeek(done, cursor) >= habit.target_per_week) {
    streak += 1;
    cursor = addDays(cursor, -7);
  }
  return { streak, streakUnit: "week" };
}

export function computeBestStreak(
  habit: HabitRow,
  index: LogIndex,
  today: Date
): { streak: number; streakUnit: StreakUnit } {
  const done = datesFor(habit.id, index);
  const daily = habit.target_per_week >= 7;
  const streakUnit = daily ? "day" : "week";
  if (done.size === 0) return { streak: 0, streakUnit };

  const first = fromISODate([...done].reduce((a, b) => (a < b ? a : b)));
  const step = daily ? 1 : 7;
  let best = 0;
  let run = 0;
  for (let cursor = daily ? first : startOfWeekMonday(first); cursor <= today; cursor = addDays(cursor, step)) {
    const hit = daily ? done.has(toISODate(cursor)) : countInWeek(done, cursor) >= habit.target_per_week;
    run = hit ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return { streak: best, streakUnit };
}

export function formatStreak({ streak, streakUnit }: { streak: number; streakUnit: StreakUnit }): string {
  return `${streak} ${streakUnit}${streak === 1 ? "" : "s"}`;
}

function streakInDays(habit: HabitWithStats): number {
  return habit.streakUnit === "week" ? habit.streak * 7 : habit.streak;
}

export function withStats(habits: HabitRow[], index: LogIndex, today: Date): HabitWithStats[] {
  const weekStart = startOfWeekMonday(today);
  return habits.map((habit) => {
    const done = datesFor(habit.id, index);
    return {
      ...habit,
      ...computeStreak(habit, index, today),
      week: Array.from({ length: 7 }, (_, i) => done.has(toISODate(addDays(weekStart, i)))),
    };
  });
}

/**
 * What today asks for. Habits that already hit their weekly target are
 * "resting": doing them again is optional, so they don't hold up the day.
 * supabase's claim_due_reminders applies the same rule.
 */
export function splitToday(habits: HabitWithStats[], today: Date) {
  const todayIndex = dayIndexMonFirst(today);
  const todo: HabitWithStats[] = [];
  const done: HabitWithStats[] = [];
  const resting: HabitWithStats[] = [];
  for (const habit of habits) {
    if (habit.week[todayIndex]) done.push(habit);
    else if (habit.week.filter(Boolean).length >= habit.target_per_week) resting.push(habit);
    else todo.push(habit);
  }
  return { todo, done, resting };
}

/** How many of the habits that existed on a given day were completed. */
export function computeDayCompletion(
  habits: HabitRow[],
  index: LogIndex,
  starts: Map<string, string>,
  iso: string
): { completed: number; total: number } {
  let completed = 0;
  let total = 0;
  for (const habit of habits) {
    if ((starts.get(habit.id) ?? iso) > iso) continue;
    total += 1;
    if (datesFor(habit.id, index).has(iso)) completed += 1;
  }
  return { completed, total };
}

export interface TrendPoint {
  week: string;
  /** null when no habit existed yet that week */
  rate: number | null;
  /** true for the week still in progress */
  current: boolean;
}

/**
 * Average of each habit's progress towards its own weekly target. Weeks a
 * habit only partly existed in, and the current week, are scored against a
 * pro-rated target. Today only counts once it has been checked off.
 */
export function computeConsistencyTrend(habits: HabitRow[], index: LogIndex, today: Date, weeks = 12): TrendPoint[] {
  const starts = habitStartDates(habits, index);
  const todayIso = toISODate(today);
  const currentWeekStart = startOfWeekMonday(today);

  return Array.from({ length: weeks }, (_, n) => {
    const weekStart = addDays(currentWeekStart, -7 * (weeks - 1 - n));
    const dates = Array.from({ length: 7 }, (_, i) => toISODate(addDays(weekStart, i)));
    let sum = 0;
    let counted = 0;

    for (const habit of habits) {
      const done = datesFor(habit.id, index);
      const start = starts.get(habit.id)!;
      let completed = 0;
      let available = 0;
      for (const iso of dates) {
        if (iso < start || iso > todayIso) continue;
        const hit = done.has(iso);
        if (hit) completed += 1;
        if (hit || iso < todayIso) available += 1;
      }
      if (available === 0) continue;
      sum += Math.min(1, completed / ((habit.target_per_week * available) / 7));
      counted += 1;
    }

    return {
      week: format(weekStart, "MMM d"),
      rate: counted > 0 ? Math.round((sum / counted) * 100) : null,
      current: n === weeks - 1,
    };
  });
}

export function computeWeekLog(habits: HabitRow[], index: LogIndex, today: Date): DayLog[] {
  const starts = habitStartDates(habits, index);
  const weekStart = startOfWeekMonday(today);
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((date, i) => ({
    date,
    ...computeDayCompletion(habits, index, starts, toISODate(addDays(weekStart, i))),
  }));
}

export function computeCategoryBreakdown(
  habits: HabitRow[],
  index: LogIndex,
  today: Date
): { category: string; rate: number }[] {
  const weekStart = startOfWeekMonday(today);
  const byCategory = new Map<string, { done: number; target: number }>();

  for (const habit of habits) {
    const entry = byCategory.get(habit.category) ?? { done: 0, target: 0 };
    // Capped per habit so overdoing one can't hide a neglected one.
    entry.done += Math.min(habit.target_per_week, countInWeek(datesFor(habit.id, index), weekStart));
    entry.target += habit.target_per_week;
    byCategory.set(habit.category, entry);
  }

  return Array.from(byCategory, ([category, { done, target }]) => ({
    category,
    rate: Math.round((done / target) * 100),
  }));
}

export function computeStreakLeaders(habits: HabitWithStats[], limit: number): HabitWithStats[] {
  return habits
    .filter((h) => h.streak > 0)
    .sort((a, b) => streakInDays(b) - streakInDays(a))
    .slice(0, limit);
}

/**
 * Habits that have missed this week's target, or will if they skip one more
 * day. Those still winnable come first. A daily habit never has days to spare,
 * so it's only listed once it has actually missed one. Habits started midweek
 * are only expected on the days they've existed for.
 */
export function computeAtRisk(
  habits: HabitWithStats[],
  index: LogIndex,
  today: Date
): { habit: HabitWithStats; done: number; missed: boolean }[] {
  const starts = habitStartDates(habits, index);
  const todayIndex = dayIndexMonFirst(today);
  const weekStartIso = toISODate(startOfWeekMonday(today));

  return habits
    .flatMap((habit) => {
      const start = starts.get(habit.id)!;
      const firstDay = start > weekStartIso ? dayIndexMonFirst(fromISODate(start)) : 0;
      const target = Math.min(habit.target_per_week, 7 - firstDay);
      const done = habit.week.filter(Boolean).length;
      const needed = target - done;
      const daysLeft = 7 - todayIndex - (habit.week[todayIndex] ? 1 : 0);
      if (needed <= 0 || needed < daysLeft) return [];
      const missed = needed > daysLeft;
      if (!missed && target === 7 - firstDay) return [];
      return [{ habit, done, missed }];
    })
    .sort((a, b) => Number(a.missed) - Number(b.missed));
}

function daysBetweenInclusive(startIso: string, endIso: string): number {
  return Math.round((fromISODate(endIso).getTime() - fromISODate(startIso).getTime()) / 86_400_000) + 1;
}

/** `habits` must include archived ones, so their logs keep counting towards linked goals. */
export function computeGoalsWithProgress(goals: GoalRow[], habits: HabitRow[], index: LogIndex): GoalWithProgress[] {
  const habitById = new Map(habits.map((h) => [h.id, h]));

  return goals.map((goal) => {
    // Ids of since-deleted habits are ignored rather than dragging progress down.
    const linked = (goal.linked_habit_ids ?? [])
      .map((id) => habitById.get(id))
      .filter((h): h is HabitRow => !!h);

    // Progress is only auto-computed when habits are linked AND a deadline
    // is set; otherwise this falls back to the manual `progress` field.
    if (linked.length === 0 || !goal.deadline) {
      return { ...goal, displayProgress: goal.progress, linkedHabitNames: [], completedCount: null, totalCount: null };
    }

    // Only counts from the day the goal was created onward, so linking a
    // habit with existing history doesn't instantly "complete" the goal.
    const startIso = toISODate(new Date(goal.created_at));
    const deadline = goal.deadline;
    const dayCount = Math.max(1, daysBetweenInclusive(startIso, deadline));

    let completedCount = 0;
    let totalCount = 0;
    for (const habit of linked) {
      const expected = Math.max(1, Math.round((dayCount * habit.target_per_week) / 7));
      let done = 0;
      for (const date of datesFor(habit.id, index)) if (date >= startIso && date <= deadline) done += 1;
      totalCount += expected;
      completedCount += Math.min(expected, done);
    }

    return {
      ...goal,
      displayProgress: Math.round((completedCount / totalCount) * 100),
      linkedHabitNames: linked.map((h) => h.name),
      completedCount,
      totalCount,
    };
  });
}
