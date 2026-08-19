export type HabitCategory = "Health" | "Mind" | "Work" | "Creative" | "Home";

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  icon: string;
  streak: number;
  targetPerWeek: number;
  week: boolean[]; // Mon..Sun completion
  color: string;
}

export interface Goal {
  id: string;
  title: string;
  category: HabitCategory;
  progress: number; // 0-100
  deadline: string;
}

export interface DayLog {
  date: string;
  completed: number;
  total: number;
}
