import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  format,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toISODate } from "../lib/dateUtils";
import { computeDayCompletion, habitStartDates, type LogIndex } from "../lib/stats";
import type { HabitRow } from "../data/types";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface MonthCalendarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  today: Date;
  habits: HabitRow[];
  logIndex: LogIndex;
  /** Omit when tapping a day acts on it directly, as on a single habit's page */
  selectedDate?: Date;
  onSelectDate: (date: Date) => void;
}

function rateClass(rate: number): string {
  if (rate <= 0) return "bg-transparent";
  if (rate < 0.4) return "bg-good-soft";
  if (rate < 0.8) return "bg-good/50";
  return "bg-good";
}

export function MonthCalendar({
  month,
  onMonthChange,
  today,
  habits,
  logIndex,
  selectedDate,
  onSelectDate,
}: MonthCalendarProps) {
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const todayIso = toISODate(today);
  const starts = habitStartDates(habits, logIndex);

  return (
    <section className="px-4 py-5 md:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-serif text-xl text-ink md:text-2xl">{format(month, "MMMM yyyy")}</h2>
        <div className="flex gap-1.5">
          <button
            onClick={() => onMonthChange(subMonths(month, 1))}
            aria-label="Previous month"
            className="icon-btn border border-hairline hover:border-ink"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => onMonthChange(addMonths(month, 1))}
            aria-label="Next month"
            className="icon-btn border border-hairline hover:border-ink"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-1.5">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="pb-1 text-center text-[11px] uppercase tracking-wide text-ink-soft">
            {label}
          </div>
        ))}
        {days.map((day) => {
          const iso = toISODate(day);
          const { completed, total } = computeDayCompletion(habits, logIndex, starts, iso);
          const rate = total > 0 ? completed / total : 0;
          const inMonth = isSameMonth(day, month);
          const strongBg = inMonth && rate >= 0.8;
          const isToday = isSameDay(day, today);
          const selected = selectedDate ? isSameDay(day, selectedDate) : false;

          let textClass = "text-ink";
          if (strongBg) textClass = "text-paper";
          else if (isToday) textClass = "font-semibold text-ink";

          return (
            <button
              key={iso}
              onClick={() => onSelectDate(day)}
              aria-label={`${format(day, "MMMM d")}, ${completed} of ${total} done`}
              aria-pressed={selectedDate ? selected : completed > 0}
              disabled={!selectedDate && iso > todayIso}
              className={`flex aspect-square flex-col md:aspect-auto md:h-20 items-center justify-center gap-0.5 border-2 text-sm transition-colors disabled:opacity-40 ${
                selected ? "border-ink" : "border-hairline"
              } ${inMonth ? rateClass(rate) : "opacity-30"}`}
            >
              <span className={`${textClass} ${isToday ? "font-semibold underline underline-offset-2" : ""}`}>
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>
      {selectedDate ? (
        <p className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-soft">
          Habits done:
          {[
            { label: "under 40%", swatch: "bg-good-soft" },
            { label: "40%+", swatch: "bg-good/50" },
            { label: "80%+", swatch: "bg-good" },
          ].map(({ label, swatch }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className={`h-3 w-3 border border-hairline ${swatch}`} />
              {label}
            </span>
          ))}
        </p>
      ) : (
        <p className="mt-3 text-xs text-ink-soft">Tap a day to check it off or undo it.</p>
      )}
    </section>
  );
}
