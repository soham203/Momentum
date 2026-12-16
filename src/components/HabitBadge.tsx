import { Target } from "lucide-react";
import { iconMap } from "./icons";
import { HABIT_COLORS } from "../lib/habitColors";
import type { HabitColor } from "../data/types";

export function HabitBadge({ habit }: { habit: { icon: string; color: HabitColor } }) {
  const Icon = iconMap[habit.icon] ?? Target;
  const { badge } = HABIT_COLORS[habit.color] ?? HABIT_COLORS.ink;
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${badge}`}>
      <Icon size={18} aria-hidden="true" />
    </span>
  );
}
