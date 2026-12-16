import { differenceInCalendarDays, parseISO } from "date-fns";
import type { GoalWithProgress, HabitWithStats } from "../data/types";
import { splitToday } from "./stats";

export interface AppNotification {
  id: string;
  message: string;
  tone: "good" | "accent" | "ink";
}

const DAY_MILESTONES = new Set([7, 14, 30, 50, 100, 200, 365]);
const WEEK_MILESTONES = new Set([4, 8, 12, 26, 52]);
const MAX_NOTIFICATIONS = 6;

/** Expects active (non-archived) habits and active goals only. */
export function computeNotifications(
  habits: HabitWithStats[],
  goals: GoalWithProgress[],
  today: Date
): AppNotification[] {
  const { todo, done } = splitToday(habits, today);
  const notifications: AppNotification[] = [];

  // Today's progress — most immediately actionable.
  if (todo.length === 0 && done.length > 0) {
    notifications.push({ id: "today-complete", message: "You've done everything for today. Nice work.", tone: "good" });
  } else if (todo.length === 1) {
    notifications.push({ id: "today-almost", message: `Just "${todo[0].name}" left today.`, tone: "ink" });
  }

  for (const habit of habits) {
    const milestones = habit.streakUnit === "day" ? DAY_MILESTONES : WEEK_MILESTONES;
    if (milestones.has(habit.streak)) {
      notifications.push({
        id: `streak-${habit.id}`,
        message: `${habit.streak}-${habit.streakUnit} streak on ${habit.name}. Keep it going.`,
        tone: "good",
      });
    }
  }

  // Unfinished goals that are overdue or due within 3 days.
  for (const goal of goals) {
    if (!goal.deadline || goal.displayProgress >= 100) continue;
    const days = differenceInCalendarDays(parseISO(goal.deadline), today);
    if (days > 3) continue;
    const when = days < 0 ? "is overdue" : days === 0 ? "is due today" : days === 1 ? "is due tomorrow" : `is due in ${days} days`;
    notifications.push({ id: `deadline-${goal.id}`, message: `"${goal.title}" ${when}.`, tone: "accent" });
  }

  // Habits with zero activity this week — capped so this doesn't dominate the list.
  for (const habit of habits.filter((h) => !h.week.some(Boolean)).slice(0, 2)) {
    notifications.push({ id: `neglect-${habit.id}`, message: `You haven't logged "${habit.name}" yet this week.`, tone: "ink" });
  }

  return notifications.slice(0, MAX_NOTIFICATIONS);
}
