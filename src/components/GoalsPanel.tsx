import { goals } from "../data/mockData";

export function GoalsPanel() {
  return (
    <div className="border-b border-hairline">
      <div className="px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Goals in Progress</span>
      </div>
      <div className="flex flex-col gap-5 px-6 pb-6">
        {goals.map((g) => (
          <div key={g.id}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-medium text-ink">{g.title}</span>
              <span className="text-ink-soft">{g.progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
              <div
                className="h-full rounded-full bg-good"
                style={{ width: `${g.progress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-ink-soft">Due {g.deadline}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
