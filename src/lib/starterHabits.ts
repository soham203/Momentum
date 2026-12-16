import type { NewHabitInput } from "../hooks/useHabits";

export const STARTER_HABITS: NewHabitInput[] = [
  { name: "Drink water", category: "Health", icon: "Droplets", color: "blue", target_per_week: 7 },
  { name: "Read 10 minutes", category: "Mind", icon: "BookOpen", color: "good", target_per_week: 7 },
  { name: "Exercise", category: "Health", icon: "Dumbbell", color: "accent", target_per_week: 3 },
  { name: "Meditate", category: "Mind", icon: "Brain", color: "plum", target_per_week: 5 },
  { name: "In bed by 11", category: "Health", icon: "Moon", color: "ink", target_per_week: 5 },
  { name: "Tidy for 10 minutes", category: "Home", icon: "Home", color: "gold", target_per_week: 4 },
];
