export type HabitCategory = "Health" | "Mind" | "Work" | "Creative" | "Home";

export interface DayLog {
  date: string;
  completed: number;
  total: number;
}

// --- Supabase row types (1:1 with supabase/schema.sql) ---

export type HabitColor = "accent" | "good" | "ink";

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

export interface HabitWithStats extends HabitRow {
  streak: number;
  week: boolean[]; // Mon..Sun completion, computed from habit_logs
}

export interface GoalWithProgress extends GoalRow {
  displayProgress: number; // computed from linked habits + deadline, else `progress`
  linkedHabitNames: string[];
  // completedCount / totalCount are habit-day "slots": linked habit count ×
  // days from creation to deadline. null when not linked or no deadline set.
  completedCount: number | null;
  totalCount: number | null;
}
