import type { WeeklyStats } from "@/lib/api";
import { formatDay, formatMuscle } from "@/lib/format";

type Props = {
  weeks: WeeklyStats[];
  selected: string;
  onSelect: (weekStart: string) => void;
};

export default function MuscleSets({ weeks, selected, onSelect }: Props) {
  const week = weeks.find((w) => w.weekStart === selected);
  const muscles = Object.entries(week?.setsPerMuscle ?? {})
    .filter(([, sets]) => sets > 0)
    .sort((a, b) => b[1] - a[1]);
  const max = muscles[0]?.[1] ?? 0;

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Sets per muscle</h2>
        <select
          aria-label="Week"
          value={selected}
          onChange={(e) => onSelect(e.target.value)}
          className="h-11 rounded-control border border-border bg-surface-2 px-3 text-base text-fg outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold-subtle lg:h-10"
        >
          {weeks.map((w) => (
            <option key={w.weekStart} value={w.weekStart}>
              Week of {formatDay(w.weekStart)}
            </option>
          ))}
        </select>
      </div>

      {muscles.length === 0 ? (
        <p className="mt-3 text-sm text-fg-secondary">No working sets this week.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {muscles.map(([muscle, sets]) => (
            <li key={muscle} className="grid grid-cols-[96px_1fr_40px] items-center gap-3">
              <span className="truncate text-sm text-fg-secondary">{formatMuscle(muscle)}</span>
              <span className="h-3 rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-chart-bar" style={{ width: `${(sets / max) * 100}%` }} />
              </span>
              <span className="text-right font-mono text-sm tabular-nums">{sets}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-fg-muted">Secondary muscles count as half a set.</p>
    </section>
  );
}
