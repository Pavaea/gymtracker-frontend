import type { ReactNode } from "react";
import type { WorkoutSet } from "@/lib/api";
import PrBadge from "@/components/pr-badge";
import { formatWeight } from "@/lib/format";

type Props = {
  sets: WorkoutSet[];
  action?: (set: WorkoutSet) => ReactNode;
};

export default function SetTable({ sets, action }: Props) {
  let working = 0;
  return (
    <table className="mt-3 w-full text-left">
      <thead className="text-xs text-fg-muted">
        <tr>
          <th className="py-1 font-medium">Set</th>
          <th className="py-1 font-medium">kg</th>
          <th className="py-1 font-medium">Reps</th>
          <th className="py-1 font-medium">RIR</th>
          <th />
          {action && <th />}
        </tr>
      </thead>
      <tbody className="font-mono tabular-nums">
        {sets.map((set) => (
          <tr key={set.id} className={set.warmup ? "h-11 text-fg-secondary" : "h-11"}>
            <td className="text-fg-secondary">{set.warmup ? "W" : ++working}</td>
            <td>{formatWeight(set.weight)}</td>
            <td>{set.reps}</td>
            <td>{set.rir ?? "–"}</td>
            <td className="text-right">{set.personalRecord && <PrBadge />}</td>
            {action && <td className="text-right font-sans">{action(set)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
