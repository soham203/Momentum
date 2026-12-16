import type { HabitColor } from "../data/types";

// Full class names so Tailwind can find them.
export const HABIT_COLORS: Record<HabitColor, { name: string; badge: string; swatch: string }> = {
  accent: { name: "Red", badge: "bg-accent-soft text-accent", swatch: "bg-accent" },
  rose: { name: "Pink", badge: "bg-rose-soft text-rose", swatch: "bg-rose" },
  gold: { name: "Gold", badge: "bg-gold-soft text-gold", swatch: "bg-gold" },
  good: { name: "Green", badge: "bg-good-soft text-good", swatch: "bg-good" },
  teal: { name: "Teal", badge: "bg-teal-soft text-teal", swatch: "bg-teal" },
  blue: { name: "Blue", badge: "bg-blue-soft text-blue", swatch: "bg-blue" },
  plum: { name: "Purple", badge: "bg-plum-soft text-plum", swatch: "bg-plum" },
  ink: { name: "Neutral", badge: "bg-hairline text-ink", swatch: "bg-ink" },
};
