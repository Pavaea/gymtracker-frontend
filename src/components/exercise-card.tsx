import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import ErrorMessage from "@/components/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type PerformedExercise, type Session } from "@/lib/api";

type Props = {
  sessionId: string;
  exercise: PerformedExercise;
  onChange: (session: Session) => void;
};

const numberInput = "h-11 px-2 text-center font-mono text-lg tabular-nums placeholder:font-sans placeholder:text-sm";

export default function ExerciseCard({ sessionId, exercise, onChange }: Props) {
  const last = exercise.sets.at(-1);
  const [weight, setWeight] = useState(last ? String(last.weight) : "");
  const [reps, setReps] = useState(last ? String(last.reps) : "");
  const [rir, setRir] = useState(last?.rir != null ? String(last.rir) : "");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setsPath = `/api/sessions/${sessionId}/exercises/${exercise.id}/sets`;

  async function send(request: () => Promise<Session>, failure: string) {
    setBusy(true);
    setError(null);
    try {
      onChange(await request());
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  function addSet(e: FormEvent) {
    e.preventDefault();
    send(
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
  }

  function deleteSet(setId: string) {
    setConfirmId(null);
    send(() => api<Session>(`${setsPath}/${setId}`, { method: "DELETE" }), "Couldn't delete the set.");
  }

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <h2 className="text-lg font-semibold">{exercise.exerciseName}</h2>

      {exercise.sets.length > 0 && (
        <table className="mt-3 w-full text-left">
          <thead className="text-xs text-fg-muted">
            <tr>
              <th className="py-1 font-medium">Set</th>
              <th className="py-1 font-medium">kg</th>
              <th className="py-1 font-medium">Reps</th>
              <th className="py-1 font-medium">RIR</th>
              <th />
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {exercise.sets.map((set) => (
              <tr key={set.id} className="h-11">
                <td className="text-fg-secondary">{set.setNumber}</td>
                <td>{set.weight}</td>
                <td>{set.reps}</td>
                <td>{set.rir ?? "–"}</td>
                <td className="text-right font-sans">
                  {confirmId === set.id ? (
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
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
