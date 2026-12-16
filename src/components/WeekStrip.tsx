import { Link } from "react-router-dom";
import { SectionHeader } from "./SectionHeader";
import { dayIndexMonFirst } from "../lib/dateUtils";
import type { DayLog } from "../data/types";

export function WeekStrip({ days, today }: { days: DayLog[]; today: Date }) {
  const todayIndex = dayIndexMonFirst(today);

  return (
    <section>
      <SectionHeader title="This week">
        <Link to="/calendar" className="text-link">
          Calendar
        </Link>
      </SectionHeader>
      <ol className="flex gap-2 border-b border-hairline px-4 py-5 md:px-6">
        {days.map(({ date, completed, total }, i) => (
          <li key={date} className="flex flex-1 flex-col items-center gap-1.5 text-xs">
            <span className="flex h-16 w-full items-end overflow-hidden rounded-sm bg-hairline/60">
              <span
                className="w-full bg-good transition-all duration-500"
                style={{ height: `${total > 0 ? (completed / total) * 100 : 0}%` }}
              />
            </span>
            <span className={i === todayIndex ? "font-semibold text-ink" : "text-ink-soft"}>{date}</span>
            <span className="sr-only">
              {completed} of {total} done
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
