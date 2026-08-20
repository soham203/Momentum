import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  format,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toISODate } from "../lib/dateUtils";
import type { HabitLogRow } from "../data/types";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface MonthCalendarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  logs: HabitLogRow[];
  activeHabitCount: number;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

function rateClass(rate: number): string {
  if (rate <= 0) return "bg-transparent";
  if (rate < 0.4) return "bg-accent-soft";
  if (rate < 0.8) return "bg-accent/60";
  return "bg-accent";
}

export function MonthCalendar({
  month,
  onMonthChange,
  logs,
  activeHabitCount,
  selectedDate,
  onSelectDate,
}: MonthCalendarProps) {
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const completedByDate = new Map<string, number>();
  for (const log of logs) {
    if (!log.completed) continue;
    completedByDate.set(log.date, (completedByDate.get(log.date) ?? 0) + 1);
  }

  return (
    <section className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-serif text-2xl text-ink">{format(month, "MMMM yyyy")}</h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => onMonthChange(subMonths(month, 1))}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center border border-hairline text-ink-soft hover:border-ink hover:text-ink"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            onClick={() => onMonthChange(addMonths(month, 1))}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center border border-hairline text-ink-soft hover:border-ink hover:text-ink"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="pb-1 text-center text-[11px] uppercase tracking-wide text-ink-soft">
            {label}
          </div>
        ))}
        {days.map((day) => {
          const iso = toISODate(day);
          const completed = completedByDate.get(iso) ?? 0;
          const rate = activeHabitCount > 0 ? completed / activeHabitCount : 0;
          const inMonth = isSameMonth(day, month);
          const strongBg = inMonth && rate >= 0.8;
          const today = isToday(day);

          let textClass = "text-ink";
          if (strongBg) textClass = "text-paper";
          else if (today) textClass = "text-accent";

          return (
            <button
              key={iso}
              onClick={() => onSelectDate(day)}
              className={`flex aspect-square flex-col items-center justify-center gap-0.5 border text-xs transition-colors ${
                isSameDay(day, selectedDate) ? "border-ink" : "border-hairline"
              } ${inMonth ? rateClass(rate) : "opacity-30"}`}
            >
              <span className={`${textClass} ${today ? "font-semibold underline underline-offset-2" : ""}`}>
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
