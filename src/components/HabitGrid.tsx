import { habits } from "../data/mockData";
import { HabitCard } from "./HabitCard";

export function HabitGrid() {
  return (
    <section>
      <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
        <h2 className="font-serif text-2xl text-ink">Your Habits</h2>
        <button className="text-sm font-medium text-accent hover:underline">+ Add habit</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 border-l border-t sm:border-t-0 border-hairline">
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} />
        ))}
      </div>
    </section>
  );
}
