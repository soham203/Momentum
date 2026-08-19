import { ProgressRing } from "./ProgressRing";
import { todayStats, habits } from "../data/mockData";
import { Flame, Trophy } from "lucide-react";

export function TodayHero() {
  const pct = Math.round((todayStats.completed / todayStats.total) * 100);
  const leader = habits.reduce((a, b) => (b.streak > a.streak ? b : a));

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] border-b border-hairline">
      <div className="flex flex-col justify-between gap-6 p-8 border-b lg:border-b-0 lg:border-r border-hairline">
        <span className="inline-flex w-fit items-center bg-accent px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-paper">
          Today's Focus
        </span>
        <div className="flex items-center gap-8">
          <ProgressRing value={pct} label={`${pct}%`} sublabel="complete" size={128} />
          <div>
            <h2 className="font-serif text-3xl leading-tight text-ink">
              {todayStats.completed} of {todayStats.total} habits done today
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Keep going — consistency compounds. Your longest active streak is{" "}
              <span className="font-medium text-ink">{leader.streak} days</span> on {leader.name}.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col divide-y divide-hairline">
        <div className="flex items-center gap-4 p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Flame size={20} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">Best streak</p>
            <p className="font-serif text-xl text-ink">{todayStats.bestStreak} days</p>
          </div>
        </div>
        <div className="flex items-center gap-4 p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-good-soft text-good">
            <Trophy size={20} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">Active goals</p>
            <p className="font-serif text-xl text-ink">{todayStats.activeGoals} in progress</p>
          </div>
        </div>
      </div>
    </section>
  );
}
