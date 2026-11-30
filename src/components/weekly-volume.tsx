import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { WeeklyStats } from "@/lib/api";
import { formatDay, formatWeight } from "@/lib/format";

const axisTick = { fill: "var(--text-muted)", fontSize: 12 };

type Props = {
  weeks: WeeklyStats[];
  selected: string;
  onSelect: (weekStart: string) => void;
};

export default function WeeklyVolume({ weeks, selected, onSelect }: Props) {
  const data = [...weeks].reverse();
  const week = weeks.find((w) => w.weekStart === selected);

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <h2 className="flex min-h-11 items-center text-lg font-semibold lg:min-h-10">Weekly volume</h2>
      {week && (
        <p className="mt-3">
          <span className="font-mono text-[32px] leading-10 font-semibold tabular-nums">
            {formatWeight(week.totalVolume)}
          </span>{" "}
          <span className="text-sm text-fg-secondary">
            kg in {week.workSets} working {week.workSets === 1 ? "set" : "sets"}, week of {formatDay(week.weekStart)}
          </span>
        </p>
      )}

      <div className="mt-4 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="weekStart"
              tickFormatter={formatDay}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              minTickGap={8}
            />
            <YAxis
              tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              cursor={{ fill: "var(--surface-2)" }}
              isAnimationActive={false}
              content={({ active, payload }) => {
                const w = payload?.[0]?.payload as WeeklyStats | undefined;
                if (!active || !w) return null;
                return (
                  <div className="rounded-control border border-border-strong bg-surface-2 px-3 py-2 text-sm">
                    <p className="text-fg-secondary">Week of {formatDay(w.weekStart)}</p>
                    <p>
                      <span className="font-mono tabular-nums">{formatWeight(w.totalVolume)}</span>{" "}
                      <span className="text-fg-secondary">kg</span>
                    </p>
                    <p className="text-fg-secondary">
                      <span className="font-mono tabular-nums">{w.workSets}</span> working {w.workSets === 1 ? "set" : "sets"}
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="totalVolume"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
              cursor="pointer"
              isAnimationActive={false}
              onClick={(entry) => onSelect((entry.payload as WeeklyStats).weekStart)}
            >
              {data.map((w) => (
                <Cell key={w.weekStart} fill={w.weekStart === selected ? "var(--gold)" : "var(--chart-bar)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
