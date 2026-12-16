import type { ReactNode } from "react";
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { TrendPoint } from "../lib/stats";

interface ConsistencyLineChartProps {
  data: TrendPoint[];
  controls: ReactNode;
}

const tick = { fill: "var(--color-ink-soft)", fontSize: 12 };

export function ConsistencyLineChart({ data, controls }: ConsistencyLineChartProps) {
  // The week in progress is plotted but left out of the comparison.
  const finished = data.filter((d) => !d.current && d.rate !== null);
  const delta = finished.length >= 2 ? finished[finished.length - 1].rate! - finished[0].rate! : null;

  return (
    <section className="border-b border-hairline px-4 py-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl text-ink md:text-2xl">Consistency</h2>
          <p className="text-xs text-ink-soft">
            {delta === null ? (
              "How much of your weekly targets you hit"
            ) : (
              <>
                <span className={`font-medium ${delta >= 0 ? "text-good" : "text-accent"}`}>
                  {delta > 0 ? "+" : ""}
                  {delta} points
                </span>{" "}
                since the week of {finished[0].week}
              </>
            )}
          </p>
        </div>
        <div className="flex gap-1.5">{controls}</div>
      </div>
      <div className="mt-4">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-hairline)" />
            <XAxis
              dataKey="week"
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
              tick={tick}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={42}
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={tick}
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
              itemStyle={{ color: "var(--color-paper)" }}
              labelFormatter={(label) => `Week of ${label}`}
              formatter={(value) => [`${value}%`, "Of weekly targets"]}
            />
            <Line
              type="monotone"
              dataKey="rate"
              stroke="var(--color-good)"
              strokeWidth={2.5}
              dot={data.length > 12 ? false : { r: 3, fill: "var(--color-good)", strokeWidth: 0 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
