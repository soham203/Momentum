import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { iconMap } from "./icons";
import type { GoalRow, HabitRow } from "../data/types";

interface SearchResult {
  id: string;
  kind: "habit" | "goal";
  name: string;
  category: string;
  icon?: string;
}

interface SearchBarProps {
  habits: HabitRow[];
  goals: GoalRow[];
}

export function SearchBar({ habits, goals }: SearchBarProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  function close() {
    setOpen(false);
    setQuery("");
  }

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const habitResults: SearchResult[] = habits
      .filter((h) => !h.archived && h.name.toLowerCase().includes(q))
      .map((h) => ({ id: h.id, kind: "habit", name: h.name, category: h.category, icon: h.icon }));
    const goalResults: SearchResult[] = goals
      .filter((g) => g.title.toLowerCase().includes(q))
      .map((g) => ({ id: g.id, kind: "goal", name: g.title, category: g.category }));
    return [...habitResults, ...goalResults].slice(0, 8);
  }, [query, habits, goals]);

  function handleSelect(result: SearchResult) {
    navigate(result.kind === "habit" ? "/habits" : "/goals");
    close();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Search habits and goals"
        className="text-ink-soft transition-colors hover:text-ink"
      >
        <Search size={18} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-3 w-80 border border-hairline bg-paper text-left">
          <div className="flex items-center gap-2 border-b border-hairline px-3 py-2">
            <Search size={14} className="text-ink-soft" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search habits and goals…"
              className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search" className="text-ink-soft hover:text-ink">
                <X size={14} />
              </button>
            )}
          </div>
          {query.trim() === "" ? (
            <p className="px-4 py-6 text-sm text-ink-soft">Start typing to search your habits and goals.</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-soft">No matches for "{query}".</p>
          ) : (
            <ul className="divide-y divide-hairline">
              {results.map((r) => {
                const Icon = r.icon ? iconMap[r.icon] : undefined;
                return (
                  <li key={`${r.kind}-${r.id}`}>
                    <button
                      onClick={() => handleSelect(r)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-accent-soft/40"
                    >
                      {Icon && <Icon size={15} className="text-ink-soft" />}
                      <span className="flex-1 text-ink">{r.name}</span>
                      <span className="text-xs uppercase tracking-wide text-ink-soft">
                        {r.kind === "habit" ? "Habit" : "Goal"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
