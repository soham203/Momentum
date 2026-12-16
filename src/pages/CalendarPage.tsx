import { useState } from "react";
import { MonthCalendar } from "../components/MonthCalendar";
import { DayDetailPanel } from "../components/DayDetailPanel";
import { InsightsTabs } from "../components/InsightsTabs";
import { PageStatus } from "../components/PageStatus";
import { useToggleHabitLog } from "../hooks/useHabitLogs";
import { useTrackerData } from "../hooks/useTrackerData";

export function CalendarPage() {
  const { isLoading, error, habits, logIndex, today } = useTrackerData();
  const toggleLog = useToggleHabitLog();
  const [month, setMonth] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);

  if (isLoading || error) return <PageStatus error={error} />;

  return (
    <>
      <InsightsTabs />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <div className="border-b border-hairline lg:border-r">
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            today={today}
            habits={habits}
            logIndex={logIndex}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </div>
        <DayDetailPanel
          date={selectedDate}
          today={today}
          habits={habits}
          logIndex={logIndex}
          onToggle={(habit, date, nextCompleted) => toggleLog.mutate({ habitId: habit.id, date, nextCompleted })}
        />
      </div>
    </>
  );
}
