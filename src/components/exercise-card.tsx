import type { PerformedExercise } from "@/lib/api";

export default function ExerciseCard({ exercise }: { exercise: PerformedExercise }) {
  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <h2 className="text-lg font-semibold">{exercise.exerciseName}</h2>
      {exercise.sets.length > 0 && (
        <table className="mt-3 w-full text-left">
          <thead className="text-xs font-medium text-fg-muted">
            <tr>
              <th className="py-1 font-medium">Set</th>
              <th className="py-1 font-medium">kg</th>
              <th className="py-1 font-medium">Reps</th>
              <th className="py-1 font-medium">RIR</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {exercise.sets.map((set) => (
              <tr key={set.id} className="h-11">
                <td className="text-fg-secondary">{set.setNumber}</td>
                <td>{set.weight}</td>
                <td>{set.reps}</td>
                <td>{set.rir ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
