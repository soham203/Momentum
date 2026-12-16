import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { HabitBadge } from "./HabitBadge";
import { useReorderHabits } from "../hooks/useHabits";
import type { HabitWithStats } from "../data/types";

export function ReorderHabits({ habits }: { habits: HabitWithStats[] }) {
  const reorder = useReorderHabits();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const ids = habits.map((h) => h.id);

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    reorder.mutate(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul>
          {habits.map((h) => (
            <SortableHabit key={h.id} habit={h} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableHabit({ habit }: { habit: HabitWithStats }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: habit.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-3 border-b border-hairline bg-paper py-2 pr-2 pl-4 md:px-6 ${
        isDragging ? "relative z-10 shadow-lg" : ""
      }`}
    >
      <HabitBadge habit={habit} />
      <span className="min-w-0 flex-1 font-serif text-base break-words text-ink">{habit.name}</span>
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Move ${habit.name}`}
        // touch-none stops the page scrolling while a finger drags the handle.
        className="icon-btn h-12 w-12 cursor-grab touch-none"
      >
        <GripVertical size={20} />
      </button>
    </li>
  );
}
