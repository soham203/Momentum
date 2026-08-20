interface CategoryBreakdownProps {
  data: { category: string; rate: number }[];
}

export function CategoryBreakdown({ data }: CategoryBreakdownProps) {
  return (
    <section className="p-8">
      <h2 className="mb-6 font-serif text-2xl text-ink">This Week by Category</h2>
      {data.length === 0 ? (
        <p className="text-sm text-ink-soft">Add some habits to see a breakdown.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {data.map((d) => (
            <div key={d.category}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-ink">{d.category}</span>
                <span className="text-ink-soft">{d.rate}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.min(100, d.rate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
