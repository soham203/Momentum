import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Target, X } from "lucide-react";
import { Popover } from "./Popover";
import { iconMap } from "./icons";
import type { GoalRow, HabitRow } from "../data/types";

interface SearchBarProps {
  habits: HabitRow[];
  goals: GoalRow[];
}

export function SearchBar(props: SearchBarProps) {
  return (
    <Popover label="Search" icon={<Search size={20} />}>
      {(close) => <SearchPanel {...props} onClose={close} />}
    </Popover>
  );
}

function SearchPanel({ habits, goals, onClose }: SearchBarProps & { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return [
      ...habits
        .filter((h) => h.name.toLowerCase().includes(q))
        .map((h) => ({ id: h.id, name: h.name, kind: "Habit", to: `/habits/${h.id}`, Icon: iconMap[h.icon] ?? Target })),
      ...goals
        .filter((g) => g.title.toLowerCase().includes(q))
        .map((g) => ({ id: g.id, name: g.title, kind: "Goal", to: "/goals", Icon: Target })),
    ].slice(0, 8);
  }, [query, habits, goals]);

  return (
    <>
      <div className="flex items-center border-b border-hairline pl-4">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search habits and goals"
          placeholder="Search habits and goals…"
          className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-soft md:text-sm"
        />
        {query && (
          <button onClick={() => setQuery("")} aria-label="Clear search" className="icon-btn">
            <X size={16} />
          </button>
        )}
      </div>
      {results.length === 0 ? (
        <p className="px-4 py-6 text-sm break-words text-ink-soft">
          {query.trim() ? `No matches for "${query}".` : "Start typing to search your habits and goals."}
        </p>
      ) : (
        <ul className="divide-y divide-hairline">
          {results.map(({ id, name, kind, to, Icon }) => (
            <li key={id}>
              <button
                onClick={() => {
                  navigate(to);
                  onClose();
                }}
                className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-accent-soft/40"
              >
                <Icon size={16} className="shrink-0 text-ink-soft" />
                <span className="min-w-0 flex-1 break-words text-ink">{name}</span>
                <span className="text-xs text-ink-soft">{kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
