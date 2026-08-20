import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip, Cell } from "recharts";
import type { DayLog } from "../data/types";

interface WeeklyBarChartProps {
  weekLog: DayLog[];
}

export function WeeklyBarChart({ weekLog }: WeeklyBarChartProps) {
  const data = weekLog.map((d) => ({ ...d, rate: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0 }));

  return (
    <section className="border-b sm:border-b-0 sm:border-r border-hairline p-8">
      <h2 className="mb-6 font-serif text-2xl text-ink">This Week</h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barCategoryGap="30%">
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--color-ink-soft)", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "var(--color-hairline)" }}
            contentStyle={{
              background: "var(--color-ink)",
              border: "none",
              borderRadius: 0,
              color: "var(--color-paper)",
              fontSize: 12,
            }}
            formatter={(value: number) => [`${value}%`, "Completed"]}
            labelFormatter={() => ""}
          />
          <Bar dataKey="rate" radius={[2, 2, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.rate === 100 ? "var(--color-good)" : "var(--color-accent)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
