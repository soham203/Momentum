import { useState } from "react";
import { MonthCalendar } from "../components/MonthCalendar";
import { DayDetailPanel } from "../components/DayDetailPanel";
import { useHabits } from "../hooks/useHabits";
import { useHabitLogs } from "../hooks/useHabitLogs";

export function CalendarPage() {
  const { data: habits, isLoading: habitsLoading, error: habitsError } = useHabits();
  const { data: logs, isLoading: logsLoading, error: logsError } = useHabitLogs();
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  if (habitsLoading || logsLoading) return <p className="p-8 text-sm text-ink-soft">Loading calendar…</p>;
  if (habitsError || logsError)
    return <p className="p-8 text-sm text-accent">Couldn't load calendar: {(habitsError ?? logsError)?.message}</p>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
      <div className="border-b border-hairline lg:border-r">
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          logs={logs ?? []}
          activeHabitCount={habits?.length ?? 0}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </div>
      <aside>
        <DayDetailPanel date={selectedDate} habits={habits ?? []} logs={logs ?? []} />
      </aside>
    </div>
  );
}
