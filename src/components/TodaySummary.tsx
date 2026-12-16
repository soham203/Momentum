import { format } from "date-fns";
import { Check } from "lucide-react";
import { ProgressRing } from "./ProgressRing";
import { formatStreak } from "../lib/stats";
import type { HabitWithStats } from "../data/types";

interface TodaySummaryProps {
  today: Date;
  done: number;
  left: number;
  leader: HabitWithStats | null;
  /** Play the one-off animation for finishing the last habit */
  celebrate: boolean;
}

export function TodaySummary({ today, done, left, leader, celebrate }: TodaySummaryProps) {
  const due = done + left;
  const complete = left === 0;

  let heading = `${left} to go today`;
  if (complete) heading = done > 0 ? "All done today" : "Nothing left today";

  return (
    <section className="flex items-center gap-4 border-b border-hairline px-4 py-4 md:gap-6 md:px-6 md:py-8">
      <ProgressRing value={due > 0 ? (done / due) * 100 : 100} size={72} stroke={7}>
        {complete ? (
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-full bg-good text-paper ${
              celebrate ? "animate-pop" : ""
            }`}
          >
            <Check size={26} />
          </span>
        ) : (
          <span className="font-serif text-lg text-ink">
            {done}
            <span className="text-ink-soft">/{due}</span>
            <span className="sr-only"> done</span>
          </span>
        )}
        {celebrate && complete && (
          <span className="absolute inset-0" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="absolute top-1/2 left-1/2 h-0 w-0"
                style={{ transform: `rotate(${i * 30}deg)` }}
              >
                <span
                  className={`absolute -left-0.5 block h-2.5 w-1 animate-burst rounded-full ${
                    i % 2 ? "bg-gold" : "bg-good"
                  }`}
                />
              </span>
            ))}
          </span>
        )}
      </ProgressRing>
      <div className="min-w-0">
        <p className="text-xs text-ink-soft">{format(today, "EEEE, MMMM d")}</p>
        <h1 className="font-serif text-2xl leading-tight text-ink md:text-3xl">{heading}</h1>
        <p className="mt-0.5 line-clamp-2 text-sm break-words text-ink-soft">
          {leader ? (
            <>
              Best streak: <span className="font-medium text-ink">{formatStreak(leader)}</span> on {leader.name}
            </>
          ) : (
            "Check off a habit to start your first streak."
          )}
        </p>
      </div>
    </section>
  );
}
