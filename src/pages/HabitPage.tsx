import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Archive, ArchiveRestore, ChevronLeft, Pencil } from "lucide-react";
import { ActionMenu } from "../components/ActionMenu";
import { HabitBadge } from "../components/HabitBadge";
import { MonthCalendar } from "../components/MonthCalendar";
import { PageStatus } from "../components/PageStatus";
import { useModal } from "../context/ModalContext";
import { useArchiveWithUndo } from "../hooks/useArchiveWithUndo";
import { useToggleHabitLog } from "../hooks/useHabitLogs";
import { useTrackerData } from "../hooks/useTrackerData";
import { toISODate } from "../lib/dateUtils";
import { computeBestStreak, computeConsistencyTrend, formatStreak } from "../lib/stats";

export function HabitPage() {
  const { habitId } = useParams();
  const { isLoading, error, allHabits, logIndex, today } = useTrackerData();
  const toggleLog = useToggleHabitLog();
  const toggleArchived = useArchiveWithUndo();
  const { openEditHabitModal } = useModal();
  const [month, setMonth] = useState(today);

  if (isLoading || error) return <PageStatus error={error} />;

  const habit = allHabits.find((h) => h.id === habitId);
  if (!habit) {
    return (
      <div className="flex flex-col items-start gap-2 p-6">
        <p className="text-sm text-ink">This habit doesn't exist any more.</p>
        <Link to="/habits" className="text-link">
          Back to habits
        </Link>
      </div>
    );
  }

  const dates = logIndex.get(habit.id);
  const rates = computeConsistencyTrend([habit], logIndex, today, 12).flatMap((w) => (w.rate === null ? [] : [w.rate]));
  const stats = [
    { label: "Current streak", value: formatStreak(habit) },
    { label: "Best streak", value: formatStreak(computeBestStreak(habit, logIndex, today)) },
    {
      label: "Target hit, last 12 weeks",
      value: rates.length > 0 ? `${Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)}%` : "—",
    },
    { label: "Total check-offs", value: String(dates?.size ?? 0) },
  ];

  return (
    <>
      <div className="flex items-center gap-2 border-b border-hairline py-3 pr-2 pl-1 md:px-4">
        <Link to="/habits" aria-label="Back to habits" className="icon-btn">
          <ChevronLeft size={22} />
        </Link>
        <HabitBadge habit={habit} />
        <div className="ml-1 min-w-0 flex-1">
          <h1 className="font-serif text-xl leading-tight break-words text-ink md:text-2xl">{habit.name}</h1>
          <p className="text-xs text-ink-soft">
            {habit.category} · {habit.target_per_week === 7 ? "every day" : `${habit.target_per_week} days a week`}
            {habit.archived && " · archived"}
          </p>
        </div>
        <ActionMenu
          label={`More actions for ${habit.name}`}
          actions={[
            { label: "Edit", icon: Pencil, onSelect: () => openEditHabitModal(habit) },
            {
              label: habit.archived ? "Restore" : "Archive",
              icon: habit.archived ? ArchiveRestore : Archive,
              onSelect: () => toggleArchived(habit),
            },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px]">
        <dl className="grid grid-cols-2 gap-px border-b border-hairline bg-hairline lg:order-2 lg:self-start">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse justify-end bg-paper px-4 py-4 md:px-6">
              <dt className="text-xs text-ink-soft">{label}</dt>
              <dd className="font-serif text-2xl text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-b border-hairline lg:border-r">
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            today={today}
            habits={[habit]}
            logIndex={logIndex}
            onSelectDate={(date) => {
              const iso = toISODate(date);
              toggleLog.mutate({ habitId: habit.id, date: iso, nextCompleted: !dates?.has(iso) });
            }}
          />
        </div>
      </div>
    </>
  );
}
