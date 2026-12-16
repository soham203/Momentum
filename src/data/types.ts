export const CATEGORIES = ["Health", "Mind", "Work", "Creative", "Home"] as const;
export type HabitCategory = (typeof CATEGORIES)[number];

export interface DayLog {
  date: string;
  completed: number;
  total: number;
}

// --- Supabase row types (1:1 with supabase/schema.sql) ---

export type HabitColor = "accent" | "good" | "ink" | "blue" | "gold" | "plum" | "teal" | "rose";

export interface ProfileRow {
  id: string;
  display_name: string | null;
  created_at: string;
}

export interface HabitRow {
  id: string;
  user_id: string;
  name: string;
  category: HabitCategory;
  icon: string;
  color: HabitColor;
  target_per_week: number;
  archived: boolean;
  position?: number | null; // custom order; unset until the user reorders
  created_at: string;
  updated_at: string;
}

export interface HabitLogRow {
  id: string;
  habit_id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  created_at: string;
}

export type GoalStatus = "active" | "done" | "archived";

export interface GoalRow {
  id: string;
  user_id: string;
  title: string;
  category: HabitCategory;
  progress: number;
  deadline: string | null; // YYYY-MM-DD
  status: GoalStatus;
  linked_habit_ids: string[];
  created_at: string;
  updated_at: string;
}

// --- View-model types: what presentational components consume ---
// Assembled from rows + computed stats (see src/lib/stats.ts), so
// components like HabitCard barely change from their mock-data shape.

export type StreakUnit = "day" | "week";

export interface HabitWithStats extends HabitRow {
  streak: number;
  streakUnit: StreakUnit; // weeks for habits with a target below 7 days a week
  week: boolean[]; // Mon..Sun completion, computed from habit_logs
}

export interface GoalWithProgress extends GoalRow {
  displayProgress: number; // computed from linked habits + deadline, else `progress`
  linkedHabitNames: string[];
  // Check-offs so far / check-offs each linked habit's weekly target calls for
  // between creation and deadline. null when not linked or no deadline set.
  completedCount: number | null;
  totalCount: number | null;
}
