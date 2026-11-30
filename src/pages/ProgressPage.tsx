import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import E1rmChart from "@/components/e1rm-chart";
import ErrorMessage from "@/components/error-message";
import MuscleSets from "@/components/muscle-sets";
import { Button } from "@/components/ui/button";
import WeeklyVolume from "@/components/weekly-volume";
import { api, type PersonalRecord, type WeeklyStats } from "@/lib/api";
import { formatDay, formatWeight } from "@/lib/format";

export default function ProgressPage() {
  const [records, setRecords] = useState<PersonalRecord[] | null>(null);
  const [weeks, setWeeks] = useState<WeeklyStats[]>([]);
  const [selectedWeek, setSelectedWeek] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [prs, weekly] = await Promise.all([
        api<PersonalRecord[]>("/api/stats/prs"),
        api<WeeklyStats[]>("/api/stats/weekly?weeks=8"),
      ]);
      setWeeks(weekly);
      setSelectedWeek(weekly[0]?.weekStart ?? "");
      setRecords(prs);
    } catch {
      setError("Couldn't load your progress.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <h1 className="text-2xl font-semibold">Progress</h1>

      {error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : !records ? (
        <div className="h-72 animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none" />
      ) : records.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6">
          <p className="text-fg-secondary">No workouts yet.</p>
          <Button asChild>
            <Link to="/workout">Start workout</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
          <E1rmChart records={records} />
          <WeeklyVolume weeks={weeks} selected={selectedWeek} onSelect={setSelectedWeek} />
          <MuscleSets weeks={weeks} selected={selectedWeek} onSelect={setSelectedWeek} />
          <PersonalRecords records={records} />
        </div>
      )}
    </main>
  );
}

function PersonalRecords({ records }: { records: PersonalRecord[] }) {
  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:col-span-2 lg:p-6">
      <h2 className="text-lg font-semibold">Personal records</h2>
      <table className="mt-3 w-full text-left">
        <thead className="text-xs font-medium text-fg-muted">
          <tr>
            <th className="py-2 font-medium">Exercise</th>
            <th className="py-2 text-right font-medium">Best e1RM, kg</th>
            <th className="py-2 text-right font-medium">Heaviest, kg</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.exerciseId} className="border-t border-border">
              <td className="py-3 pr-3">{r.exerciseName}</td>
              <td className="py-3 text-right">
                {r.bestE1rm ? (
                  <>
                    <span className="font-mono tabular-nums">{formatWeight(r.bestE1rm.value)}</span>
                    <span className="block text-xs text-fg-muted">{formatDay(r.bestE1rm.date)}</span>
                  </>
                ) : (
                  "–"
                )}
              </td>
              <td className="py-3 pl-3 text-right">
                <span className="font-mono tabular-nums">
                  {formatWeight(r.heaviest.weight)} × {r.heaviest.reps}
                </span>
                <span className="block text-xs text-fg-muted">{formatDay(r.heaviest.date)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
