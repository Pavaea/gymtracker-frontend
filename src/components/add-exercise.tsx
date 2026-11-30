import { useEffect, useState } from "react";
import ErrorMessage from "@/components/error-message";
import { Button } from "@/components/ui/button";
import { api, type Exercise, type Session } from "@/lib/api";

type Props = {
  sessionId: string;
  onAdded: (session: Session) => void;
};

export default function AddExercise({ sessionId, onAdded }: Props) {
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [exerciseId, setExerciseId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Exercise[]>("/api/exercises")
      .then(setExercises)
      .catch(() => setError("Couldn't load exercises."));
  }, []);

  async function add() {
    setBusy(true);
    setError(null);
    try {
      onAdded(
        await api<Session>(`/api/sessions/${sessionId}/exercises`, {
          method: "POST",
          body: JSON.stringify({ exerciseId }),
        }),
      );
      setExerciseId("");
    } catch {
      setError("Couldn't add the exercise.");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorMessage message={error} />;
  if (!exercises) return null;
  if (exercises.length === 0) {
    return <p className="text-sm text-fg-secondary">No exercises in the library yet.</p>;
  }

  return (
    <div className="flex gap-2">
      <select
        aria-label="Exercise"
        value={exerciseId}
        onChange={(e) => setExerciseId(e.target.value)}
        className="h-11 min-w-0 flex-1 rounded-control border border-border bg-surface-2 px-3 text-base text-fg outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold-subtle"
      >
        <option value="">Choose exercise</option>
        {exercises.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </select>
      <Button variant="secondary" onClick={add} disabled={!exerciseId || busy}>
        Add exercise
      </Button>
    </div>
  );
}
