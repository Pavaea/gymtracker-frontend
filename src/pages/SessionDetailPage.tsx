import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import ErrorMessage from "@/components/error-message";
import SetTable from "@/components/set-table";
import { api, ApiError, type Session } from "@/lib/api";
import { formatDetailDate, formatDuration, formatWeight } from "@/lib/format";

export default function SessionDetailPage() {
  const { id } = useParams();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setSession(await api<Session>(`/api/sessions/${id}`));
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? "Workout not found." : "Couldn't load the workout.");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <Link
        to="/history"
        className="-ml-1 inline-flex h-11 items-center gap-1 rounded-control pr-2 text-sm text-fg-secondary outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-gold"
      >
        <ChevronLeft className="size-5" strokeWidth={1.75} />
        History
      </Link>

      {error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : !session ? (
        <div className="h-32 animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none" />
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-semibold">{formatDetailDate(session.startTime)}</h1>
            <p className="text-sm text-fg-secondary">
              {formatDuration(session.durationSeconds)} ·{" "}
              <span className="font-mono tabular-nums text-fg">{formatWeight(session.totalVolume)}</span> kg volume
            </p>
          </div>
          {session.exercises.map((e) => (
            <section key={e.id} className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
              <h2 className="text-lg font-semibold">{e.exerciseName}</h2>
              {e.sets.length > 0 ? (
                <SetTable sets={e.sets} />
              ) : (
                <p className="mt-2 text-sm text-fg-secondary">No sets logged.</p>
              )}
            </section>
          ))}
        </>
      )}
    </main>
  );
}
