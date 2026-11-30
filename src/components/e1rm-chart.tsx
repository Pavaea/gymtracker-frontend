import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ErrorMessage from "@/components/error-message";
import { api, type E1rmPoint, type PersonalRecord } from "@/lib/api";
import { formatDay, formatListDate, formatWeight } from "@/lib/format";

const BIG_THREE = ["Back Squat", "Bench Press", "Deadlift"];

const axisTick = { fill: "var(--text-muted)", fontSize: 12 };

export default function E1rmChart({ records }: { records: PersonalRecord[] }) {
  const lifts = records.filter((r) => r.bestE1rm);
  const [exerciseId, setExerciseId] = useState(
    () => (lifts.find((r) => BIG_THREE.includes(r.exerciseName)) ?? lifts[0])?.exerciseId ?? "",
  );
  const [points, setPoints] = useState<E1rmPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!exerciseId) return;
    let current = true;
    setPoints(null);
    setError(null);
    api<E1rmPoint[]>(`/api/stats/exercises/${exerciseId}/e1rm`)
      .then((p) => current && setPoints(p))
      .catch(() => current && setError("Couldn't load the chart."));
    return () => {
      current = false;
    };
  }, [exerciseId]);

  const best = lifts.find((r) => r.exerciseId === exerciseId)?.bestE1rm;

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:col-span-2 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Estimated 1RM</h2>
        {lifts.length > 0 && (
          <select
            aria-label="Exercise"
            value={exerciseId}
            onChange={(e) => setExerciseId(e.target.value)}
            className="h-11 min-w-0 rounded-control border border-border bg-surface-2 px-3 text-base text-fg outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold-subtle lg:h-10"
          >
            {lifts.map((r) => (
              <option key={r.exerciseId} value={r.exerciseId}>
                {r.exerciseName}
              </option>
            ))}
          </select>
        )}
      </div>

      {!best ? (
        <p className="mt-3 text-sm text-fg-secondary">Log a working set to see your estimated 1RM.</p>
      ) : (
        <>
          <p className="mt-3">
            <span className="font-mono text-[32px] leading-10 font-semibold tabular-nums">
              {formatWeight(best.value)}
            </span>{" "}
            <span className="text-sm text-fg-secondary">kg best</span>
          </p>
          <p className="text-sm text-fg-secondary">
            <span className="font-mono tabular-nums">
              {formatWeight(best.weight)} × {best.reps}
            </span>{" "}
            on {formatDay(best.date)}
          </p>

          <div className="mt-4 h-60">
            {error ? (
              <ErrorMessage message={error} />
            ) : !points ? (
              <div className="h-full animate-pulse rounded-control bg-surface-2 motion-reduce:animate-none" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDay}
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--border-strong)" }}
                    isAnimationActive={false}
                    content={({ active, payload }) => {
                      const p = payload?.[0]?.payload as E1rmPoint | undefined;
                      if (!active || !p) return null;
                      return (
                        <div className="rounded-control border border-border-strong bg-surface-2 px-3 py-2 text-sm">
                          <p className="text-fg-secondary">{formatListDate(`${p.date}T00:00`)}</p>
                          <p>
                            <span className="font-mono tabular-nums">{formatWeight(p.e1rm)}</span>{" "}
                            <span className="text-fg-secondary">kg e1RM</span>
                          </p>
                          <p className="font-mono text-fg-secondary tabular-nums">
                            {formatWeight(p.weight)} × {p.reps}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Line
                    dataKey="e1rm"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--surface-1)", strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: "var(--chart-1)", stroke: "var(--surface-1)", strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </section>
  );
}
