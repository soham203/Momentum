import { useState } from "react";
import { GoalsPanel } from "../components/GoalsPanel";
import { HabitList } from "../components/HabitList";
import { PageStatus } from "../components/PageStatus";
import { SectionHeader } from "../components/SectionHeader";
import { StarterHabits } from "../components/StarterHabits";
import { TodaySummary } from "../components/TodaySummary";
import { WeekStrip } from "../components/WeekStrip";
import { useModal } from "../context/ModalContext";
import { useTrackerData } from "../hooks/useTrackerData";
import { playSound } from "../lib/sound";
import { computeStreakLeaders, computeWeekLog, splitToday } from "../lib/stats";
import type { HabitWithStats } from "../data/types";

// Long enough to see the check land before the row moves to "Done".
const SETTLE_MS = 900;

export function DashboardPage() {
  const { isLoading, error, habits, allHabits, activeGoals, logIndex, today } = useTrackerData();
  const { openAddHabitModal } = useModal();
  const [settling, setSettling] = useState<string[]>([]);
  const [celebrate, setCelebrate] = useState(false);

  if (isLoading || error) return <PageStatus error={error} />;
  if (allHabits.length === 0) return <StarterHabits />;

  const { todo, done, resting } = splitToday(habits, today);
  const toDoList = habits.filter((h) => todo.includes(h) || (done.includes(h) && settling.includes(h.id)));
  const doneList = done.filter((h) => !settling.includes(h.id));

  function handleToggled(habit: HabitWithStats, nextCompleted: boolean) {
    const wasLast = nextCompleted && todo.length === 1 && todo[0].id === habit.id;
    setCelebrate(wasLast);
    if (wasLast) setTimeout(() => playSound("bell"), 250);
    if (!nextCompleted) return;
    setSettling((ids) => [...ids, habit.id]);
    setTimeout(() => setSettling((ids) => ids.filter((id) => id !== habit.id)), SETTLE_MS);
  }

  const addButton = (
    <button onClick={openAddHabitModal} className="text-link max-md:hidden">
      + Add habit
    </button>
  );

  return (
    <>
      <TodaySummary
        today={today}
        done={done.length}
        left={todo.length}
        leader={computeStreakLeaders(habits, 1)[0] ?? null}
        celebrate={celebrate}
      />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 lg:border-r lg:border-hairline">
          {habits.length === 0 && (
            <>
              <SectionHeader title="Your habits">{addButton}</SectionHeader>
              <p className="px-4 py-10 text-sm text-ink-soft md:px-6">
                All your habits are archived. Add a new one, or restore one from Habits.
              </p>
            </>
          )}
          {toDoList.length > 0 && (
            <section>
              <SectionHeader title="To do">{addButton}</SectionHeader>
              <HabitList habits={toDoList} today={today} onToggled={handleToggled} />
            </section>
          )}
          {doneList.length > 0 && (
            <section>
              <SectionHeader title="Done">{toDoList.length === 0 && addButton}</SectionHeader>
              <HabitList habits={doneList} today={today} onToggled={handleToggled} />
            </section>
          )}
          {resting.length > 0 && (
            <section>
              <SectionHeader title="Weekly target met" />
              <HabitList habits={resting} today={today} onToggled={handleToggled} />
            </section>
          )}
        </div>
        <div>
          <WeekStrip days={computeWeekLog(habits, logIndex, today)} today={today} />
          <GoalsPanel goals={activeGoals} today={today} />
        </div>
      </div>
    </>
  );
}
