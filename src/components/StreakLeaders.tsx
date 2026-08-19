import { habits } from "../data/mockData";

export function StreakLeaders() {
  const ranked = [...habits].sort((a, b) => b.streak - a.streak).slice(0, 5);

  return (
    <div className="border-b border-hairline">
      <div className="flex items-center gap-2 px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent">Streak Leaders</span>
      </div>
      <ol className="divide-y divide-hairline">
        {ranked.map((h, i) => (
          <li key={h.id} className="flex items-start gap-4 px-6 py-4">
            <span className="font-serif text-2xl text-hairline" style={{ color: i === 0 ? "var(--color-accent)" : undefined }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="font-serif text-base leading-snug text-ink">{h.name}</p>
              <p className="mt-1 text-xs text-ink-soft">{h.streak} day streak &middot; {h.category}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
