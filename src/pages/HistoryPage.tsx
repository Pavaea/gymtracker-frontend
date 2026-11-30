import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ErrorMessage from "@/components/error-message";
import { Button } from "@/components/ui/button";
import { api, type Session } from "@/lib/api";
import { formatDuration, formatListDate, formatWeight } from "@/lib/format";

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const all = await api<Session[]>("/api/sessions");
      setSessions(all.filter((s) => s.endTime !== null));
    } catch {
      setError("Couldn't load your history.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <h1 className="text-2xl font-semibold">History</h1>

      {error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : !sessions ? (
        <div className="h-24 animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none" />
      ) : sessions.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6">
          <p className="text-fg-secondary">No workouts yet.</p>
          <Button asChild>
            <Link to="/workout">Start workout</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
          {sessions.map((s) => (
            <li key={s.id}>
              <Link
                to={`/history/${s.id}`}
                className="block rounded-card border border-border bg-surface-1 p-4 transition-colors duration-150 ease-out outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-gold lg:p-6"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-lg font-semibold">{formatListDate(s.startTime)}</h2>
                  <span className="text-sm text-fg-secondary">{formatDuration(s.durationSeconds)}</span>
                </div>
                <p className="mt-1 truncate text-sm text-fg-secondary">
                  {s.exercises.map((e) => e.exerciseName).join(", ") || "No exercises"}
                </p>
                <p className="mt-2">
                  <span className="font-mono tabular-nums">{formatWeight(s.totalVolume)}</span>{" "}
                  <span className="text-sm text-fg-secondary">kg volume</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
