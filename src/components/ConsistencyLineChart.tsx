import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { consistencyTrend } from "../data/mockData";

export function ConsistencyLineChart() {
  const first = consistencyTrend[0].rate;
  const last = consistencyTrend[consistencyTrend.length - 1].rate;
  const delta = last - first;

  return (
    <section className="p-8">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="font-serif text-2xl text-ink">Consistency, Last 12 Weeks</h2>
        <span className={`text-sm font-medium ${delta >= 0 ? "text-good" : "text-accent"}`}>
          {delta >= 0 ? "+" : ""}
          {delta}pts
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={consistencyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-hairline)" />
          <XAxis
            dataKey="week"
            axisLine={false}
            tickLine={false}
            interval={1}
            tick={{ fill: "var(--color-ink-soft)", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={36}
            domain={[0, 100]}
            tick={{ fill: "var(--color-ink-soft)", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ stroke: "var(--color-hairline)" }}
            contentStyle={{
              background: "var(--color-ink)",
              border: "none",
              borderRadius: 0,
              color: "var(--color-paper)",
              fontSize: 12,
            }}
            formatter={(value: number) => [`${value}%`, "Completion"]}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke="var(--color-accent)"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "var(--color-accent)", strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </section>
  );
}
