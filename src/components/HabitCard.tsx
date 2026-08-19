import { useState } from "react";
import { Flame, Check } from "lucide-react";
import { iconMap } from "./icons";
import type { Habit } from "../data/types";

const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

const colorClasses: Record<string, { bg: string; text: string }> = {
  accent: { bg: "bg-accent-soft", text: "text-accent" },
  good: { bg: "bg-good-soft", text: "text-good" },
  ink: { bg: "bg-hairline", text: "text-ink" },
};

export function HabitCard({ habit }: { habit: Habit }) {
  const [week, setWeek] = useState(habit.week);
  const Icon = iconMap[habit.icon];
  const colors = colorClasses[habit.color] ?? colorClasses.ink;
  const doneCount = week.filter(Boolean).length;
  const todayIndex = 4; // Friday, matches mock "today"

  function toggleToday() {
    setWeek((w) => w.map((v, i) => (i === todayIndex ? !v : v)));
  }

  return (
    <div className="flex flex-col gap-4 p-6 border-b border-r border-hairline">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${colors.bg} ${colors.text}`}>
            {Icon && <Icon size={18} />}
          </div>
          <div>
            <h3 className="font-serif text-lg text-ink">{habit.name}</h3>
            <p className="text-xs uppercase tracking-wide text-ink-soft">{habit.category}</p>
          </div>
        </div>
        <button
          onClick={toggleToday}
          aria-pressed={week[todayIndex]}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            week[todayIndex]
              ? "bg-good border-good text-paper"
              : "border-hairline text-ink-soft hover:border-ink"
          }`}
        >
          <Check size={16} />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-ink-soft">
          <Flame size={14} className={habit.streak > 0 ? "text-accent" : "text-ink-soft"} />
          <span className={habit.streak > 0 ? "font-medium text-ink" : ""}>{habit.streak} day streak</span>
        </div>
        <span className="text-xs text-ink-soft">
          {doneCount}/{habit.targetPerWeek} this week
        </span>
      </div>

      <div className="flex gap-1.5">
        {week.map((done, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`h-6 w-full rounded-sm ${
                done ? colors.bg : "bg-transparent border border-hairline"
              }`}
            />
            <span className="text-[10px] text-ink-soft">{DAY_LETTERS[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
