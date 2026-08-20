import { differenceInCalendarDays, parseISO } from "date-fns";
import { computeStreak, computeWeek } from "./stats";
import { startOfWeekMonday, toISODate } from "./dateUtils";
import type { GoalRow, HabitLogRow, HabitRow } from "../data/types";

export interface AppNotification {
  id: string;
  message: string;
  tone: "good" | "accent" | "ink";
}

const STREAK_MILESTONES = new Set([7, 14, 30, 50, 100, 200, 365]);
const MAX_NOTIFICATIONS = 6;

export function computeNotifications(
  habits: HabitRow[],
  logs: HabitLogRow[],
  goals: GoalRow[],
  today: Date
): AppNotification[] {
  const active = habits.filter((h) => !h.archived);
  const weekStart = startOfWeekMonday(today);
  const todayIso = toISODate(today);
  const notifications: AppNotification[] = [];

  // Today's progress — most immediately actionable.
  if (active.length > 0) {
    const doneToday = new Set(logs.filter((l) => l.completed && l.date === todayIso).map((l) => l.habit_id));
    const completedCount = active.filter((h) => doneToday.has(h.id)).length;
    if (completedCount === active.length) {
      notifications.push({
        id: "today-complete",
        message: `You've completed all ${active.length} habit${active.length === 1 ? "" : "s"} today. Nice work.`,
        tone: "good",
      });
    } else if (active.length - completedCount === 1) {
      notifications.push({
        id: "today-almost",
        message: "Just 1 habit left to complete today.",
        tone: "accent",
      });
    }
  }

  // Streak milestones hit exactly today (naturally stops repeating once the streak moves past it).
  for (const habit of active) {
    const streak = computeStreak(habit.id, logs, today);
    if (STREAK_MILESTONES.has(streak)) {
      notifications.push({
        id: `streak-${habit.id}`,
        message: `${streak}-day streak on ${habit.name}. Keep it going.`,
        tone: "accent",
      });
    }
  }

  // Goal deadlines within the next 3 days.
  for (const goal of goals) {
    if (!goal.deadline || goal.progress >= 100) continue;
    const days = differenceInCalendarDays(parseISO(goal.deadline), today);
    if (days < 0 || days > 3) continue;
    const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
    notifications.push({
      id: `deadline-${goal.id}`,
      message: `"${goal.title}" is due ${when}.`,
      tone: "accent",
    });
  }

  // Habits with zero activity this week — capped so this doesn't dominate the list.
  const neglected = active.filter((h) => computeWeek(h.id, logs, weekStart).every((done) => !done));
  for (const habit of neglected.slice(0, 2)) {
    notifications.push({
      id: `neglect-${habit.id}`,
      message: `You haven't logged "${habit.name}" yet this week.`,
      tone: "ink",
    });
  }

  return notifications.slice(0, MAX_NOTIFICATIONS);
}
