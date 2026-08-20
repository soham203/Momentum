interface LeaderboardItem {
  id: string;
  name: string;
  category: string;
  streak: number;
  weekRate: number;
}

interface StreakLeadersProps {
  items: LeaderboardItem[];
  title?: string;
  mode?: "best" | "worst";
}

export function StreakLeaders({ items, title = "Streak Leaders", mode = "best" }: StreakLeadersProps) {
  return (
    <div className="border-b border-hairline">
      <div className="flex items-center gap-2 px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent">{title}</span>
      </div>
      {items.length === 0 ? (
        <p className="px-6 pb-4 text-sm text-ink-soft">Nothing to show yet.</p>
      ) : (
        <ol className="divide-y divide-hairline">
          {items.map((h, i) => (
            <li key={h.id} className="flex items-start gap-4 px-6 py-4">
              <span
                className="font-serif text-2xl text-hairline"
                style={{ color: i === 0 ? "var(--color-accent)" : undefined }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="font-serif text-base leading-snug text-ink">{h.name}</p>
                <p className="mt-1 text-xs text-ink-soft">
                  {mode === "best"
                    ? `${h.streak} day streak · ${h.category}`
                    : `${Math.round(h.weekRate * 100)}% this week · ${h.category}`}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
