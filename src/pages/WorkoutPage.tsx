import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calculator } from "lucide-react";
import AddExercise from "@/components/add-exercise";
import ElapsedTime from "@/components/elapsed-time";
import ErrorMessage from "@/components/error-message";
import ExerciseCard from "@/components/exercise-card";
import RestTimer from "@/components/rest-timer";
import { Button } from "@/components/ui/button";
import { api, ApiError, type RestTime, type Session, type WorkoutSet } from "@/lib/api";
import { DEFAULT_REST_SECONDS } from "@/lib/rest-times";
import { cn } from "@/lib/utils";

type Rest = { endsAt: number; total: number };

export default function WorkoutPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [finished, setFinished] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rest, setRest] = useState<Rest | null>(null);
  const [restTimes, setRestTimes] = useState<Record<string, number>>({});

  const previousSets = useMemo(() => {
    const byExercise = new Map<string, WorkoutSet[]>();
    for (const s of finished) {
      for (const e of s.exercises) {
        if (!byExercise.has(e.exerciseId) && e.sets.length > 0) byExercise.set(e.exerciseId, e.sets);
      }
    }
    return byExercise;
  }, [finished]);

  function startRest(seconds: number) {
    setRest(seconds > 0 ? { endsAt: Date.now() + seconds * 1000, total: seconds } : null);
  }
  const endRest = useCallback(() => setRest(null), []);

  function adjustRest(seconds: number) {
    setRest((r) => {
      if (!r) return r;
      const endsAt = r.endsAt + seconds * 1000;
      return { endsAt, total: Math.max(r.total, Math.ceil((endsAt - Date.now()) / 1000)) };
    });
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sessions, rests] = await Promise.all([
        api<Session[]>("/api/sessions"),
        api<RestTime[]>("/api/rest-times").catch(() => []),
      ]);
      setRestTimes(Object.fromEntries(rests.map((r) => [r.exerciseId, r.restSeconds])));
      setSession(sessions.find((s) => s.endTime === null) ?? null);
      setFinished(sessions.filter((s) => s.endTime !== null));
    } catch {
      setError("Couldn't load your workout.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function changeRest(exerciseId: string, seconds: number) {
    const before = restTimes;
    setRestTimes({ ...before, [exerciseId]: seconds });
    try {
      await api<RestTime>(`/api/rest-times/${exerciseId}`, {
        method: "PUT",
        body: JSON.stringify({ restSeconds: seconds }),
      });
    } catch {
      setRestTimes(before);
      setError("Couldn't save the rest time.");
    }
  }

  async function run(action: () => Promise<void>, failure: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        await load();
      } else {
        setError(failure);
      }
    } finally {
      setBusy(false);
    }
  }

  const start = () =>
    run(async () => {
      setSession(await api<Session>("/api/sessions", { method: "POST" }));
    }, "Couldn't start the workout.");

  const finish = () =>
    run(async () => {
      if (!session) return;
      const closed = await api<Session>(`/api/sessions/${session.id}/close`, { method: "POST" });
      setFinished((f) => [closed, ...f]);
      setSession(null);
      setRest(null);
    }, "Couldn't finish the workout.");

  return (
    <main className={cn("mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8", rest && "pb-24 lg:pb-8")}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Workout</h1>
        <div className="flex items-center gap-2">
          {session && <ElapsedTime key={session.id} seconds={session.durationSeconds} />}
          <Button variant="ghost" size="icon" asChild>
            <Link to="/plates" aria-label="Plate calculator">
              <Calculator strokeWidth={1.75} />
            </Link>
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={session || loading ? undefined : load} />}

      {loading ? (
        <div className="h-32 animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none" />
      ) : session ? (
        <div className="grid gap-3 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-4">
          <div className="min-w-0 space-y-3 lg:space-y-4">
            {session.exercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                sessionId={session.id}
                exercise={exercise}
                previous={previousSets.get(exercise.exerciseId)}
                restSeconds={restTimes[exercise.exerciseId] ?? DEFAULT_REST_SECONDS}
                onRestChange={(seconds) => changeRest(exercise.exerciseId, seconds)}
                onChange={setSession}
                onSetLogged={startRest}
              />
            ))}
            <AddExercise sessionId={session.id} onAdded={setSession} />
            <Button className="w-full" onClick={finish} disabled={busy}>
              Finish workout
            </Button>
          </div>
          {rest && <RestTimer endsAt={rest.endsAt} total={rest.total} onAdjust={adjustRest} onDone={endRest} />}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6">
          <p className="text-fg-secondary">No workout in progress.</p>
          <Button onClick={start} disabled={busy}>
            Start workout
          </Button>
        </div>
      )}
    </main>
  );
}
