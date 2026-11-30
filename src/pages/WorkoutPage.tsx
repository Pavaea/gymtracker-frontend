import { useCallback, useEffect, useState } from "react";
import AddExercise from "@/components/add-exercise";
import ElapsedTime from "@/components/elapsed-time";
import ErrorMessage from "@/components/error-message";
import ExerciseCard from "@/components/exercise-card";
import { Button } from "@/components/ui/button";
import { api, ApiError, type Session } from "@/lib/api";

export default function WorkoutPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sessions = await api<Session[]>("/api/sessions");
      setSession(sessions.find((s) => s.endTime === null) ?? null);
    } catch {
      setError("Couldn't load your workout.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
      await api<Session>(`/api/sessions/${session.id}/close`, { method: "POST" });
      setSession(null);
    }, "Couldn't finish the workout.");

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Workout</h1>
        {session && <ElapsedTime key={session.id} seconds={session.durationSeconds} />}
      </div>

      {error && <ErrorMessage message={error} onRetry={session || loading ? undefined : load} />}

      {loading ? (
        <div className="h-32 animate-pulse rounded-card bg-surface-2 motion-reduce:animate-none" />
      ) : session ? (
        <>
          {session.exercises.map((exercise) => (
            <ExerciseCard key={exercise.id} sessionId={session.id} exercise={exercise} onChange={setSession} />
          ))}
          <AddExercise sessionId={session.id} onAdded={setSession} />
          <Button className="w-full" onClick={finish} disabled={busy}>
            Finish workout
          </Button>
        </>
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
