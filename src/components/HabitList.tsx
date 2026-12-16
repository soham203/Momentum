import { HabitRow } from "./HabitRow";
import { useArchiveWithUndo } from "../hooks/useArchiveWithUndo";
import { useToggleHabitLog } from "../hooks/useHabitLogs";
import { useModal } from "../context/ModalContext";
import { toISODate } from "../lib/dateUtils";
import type { HabitWithStats } from "../data/types";

interface HabitListProps {
  habits: HabitWithStats[];
  today: Date;
  /** Called as well as saving the check-off */
  onToggled?: (habit: HabitWithStats, nextCompleted: boolean) => void;
  onDelete?: (habit: HabitWithStats) => void;
}

export function HabitList({ habits, today, onToggled, onDelete }: HabitListProps) {
  const toggleLog = useToggleHabitLog();
  const toggleArchived = useArchiveWithUndo();
  const { openEditHabitModal } = useModal();

  return (
    <ul className="grid grid-cols-1 xl:grid-cols-2 xl:[&>li:nth-child(odd)]:border-r">
      {habits.map((h) => (
        <HabitRow
          key={h.id}
          habit={h}
          today={today}
          onToggleToday={(habit, nextCompleted) => {
            toggleLog.mutate({ habitId: habit.id, date: toISODate(today), nextCompleted });
            onToggled?.(habit, nextCompleted);
          }}
          onEdit={openEditHabitModal}
          onArchive={toggleArchived}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
