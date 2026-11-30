import { useState, type FormEvent } from "react";
import { Timer, Trash2 } from "lucide-react";
import ErrorMessage from "@/components/error-message";
import SetTable from "@/components/set-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type PerformedExercise, type Session } from "@/lib/api";
import { formatRest, getRestSeconds, REST_OPTIONS, saveRestSeconds } from "@/lib/rest-times";

type Props = {
  sessionId: string;
  exercise: PerformedExercise;
  onChange: (session: Session) => void;
  onSetLogged: (restSeconds: number) => void;
};

const numberInput = "h-11 px-2 text-center font-mono text-lg tabular-nums placeholder:font-sans placeholder:text-sm";

export default function ExerciseCard({ sessionId, exercise, onChange, onSetLogged }: Props) {
  const last = exercise.sets.at(-1);
  const [weight, setWeight] = useState(last ? String(last.weight) : "");
  const [reps, setReps] = useState(last ? String(last.reps) : "");
  const [rir, setRir] = useState(last?.rir != null ? String(last.rir) : "");
  const [restSeconds, setRestSeconds] = useState(() => getRestSeconds(exercise.exerciseId));
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setsPath = `/api/sessions/${sessionId}/exercises/${exercise.id}/sets`;

  async function send(request: () => Promise<Session>, failure: string) {
    setBusy(true);
    setError(null);
    try {
      onChange(await request());
      return true;
    } catch {
      setError(failure);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addSet(e: FormEvent) {
    e.preventDefault();
    const saved = await send(
      () =>
        api<Session>(setsPath, {
          method: "POST",
          body: JSON.stringify({
            weight: Number(weight),
            reps: Number(reps),
            rir: rir === "" ? null : Number(rir),
          }),
        }),
      "Couldn't save the set.",
    );
    if (saved) onSetLogged(restSeconds);
  }

  function deleteSet(setId: string) {
    setConfirmId(null);
    send(() => api<Session>(`${setsPath}/${setId}`, { method: "DELETE" }), "Couldn't delete the set.");
  }

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{exercise.exerciseName}</h2>
        <label className="relative flex h-11 items-center gap-1 rounded-control px-2 text-sm text-fg-secondary transition-colors duration-150 ease-out focus-within:ring-2 focus-within:ring-gold hover:bg-surface-2">
          <Timer className="size-5" strokeWidth={1.75} />
          <span className="font-mono tabular-nums">{formatRest(restSeconds)}</span>
          <select
            aria-label={`Rest time for ${exercise.exerciseName}`}
            value={restSeconds}
            onChange={(e) => {
              const seconds = Number(e.target.value);
              setRestSeconds(seconds);
              saveRestSeconds(exercise.exerciseId, seconds);
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {REST_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === 0 ? "No rest timer" : `${formatRest(s)} rest`}
              </option>
            ))}
          </select>
        </label>
      </div>

      {exercise.sets.length > 0 && (
        <SetTable
          sets={exercise.sets}
          action={(set) =>
            confirmId === set.id ? (
              <Button variant="destructive" onClick={() => deleteSet(set.id)} disabled={busy}>
                Delete?
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete set ${set.setNumber}`}
                onClick={() => setConfirmId(set.id)}
              >
                <Trash2 strokeWidth={1.75} />
              </Button>
            )
          }
        />
      )}

      <form onSubmit={addSet} className="mt-3 grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
        <Input
          aria-label="Weight in kg"
          type="number"
          inputMode="decimal"
          min={0}
          step={2.5}
          placeholder="kg"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className={numberInput}
          required
        />
        <Input
          aria-label="Reps"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          placeholder="Reps"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          className={numberInput}
          required
        />
        <Input
          aria-label="RIR"
          type="number"
          inputMode="numeric"
          min={0}
          max={10}
          step={1}
          placeholder="RIR"
          value={rir}
          onChange={(e) => setRir(e.target.value)}
          className={numberInput}
        />
        <Button type="submit" variant="secondary" disabled={busy}>
          Add set
        </Button>
      </form>

      {error && (
        <div className="mt-3">
          <ErrorMessage message={error} />
        </div>
      )}
    </section>
  );
}
