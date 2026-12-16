import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import type { DayLog } from "../data/types";

interface WeeklyBarChartProps {
  weekLog: DayLog[];
}

export function WeeklyBarChart({ weekLog }: WeeklyBarChartProps) {
  const data = weekLog.map((d) => ({ ...d, rate: d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0 }));

  return (
    <section className="border-b border-hairline px-4 py-5 md:border-r md:p-6">
      <h2 className="mb-4 font-serif text-xl text-ink">This week</h2>
      <ResponsiveContainer width="100%" height={200}>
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
            formatter={(value) => [`${value}%`, "Completed"]}
            itemStyle={{ color: "var(--color-paper)" }}
          />
          <Bar isAnimationActive={false} dataKey="rate" fill="var(--color-good)" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
