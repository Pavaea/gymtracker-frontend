import { useState } from "react";
import { Check, Plus, Timer } from "lucide-react";
import ErrorMessage from "@/components/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, type PerformedExercise, type Session, type WorkoutSet } from "@/lib/api";
import { formatWeight } from "@/lib/format";
import { formatClock, formatRest, REST_OPTIONS } from "@/lib/rest-times";
import { cn } from "@/lib/utils";

type Props = {
  sessionId: string;
  exercise: PerformedExercise;
  previous?: WorkoutSet[];
  restSeconds: number;
  onRestChange: (seconds: number) => void;
  onChange: (session: Session) => void;
  onSetLogged: (restSeconds: number) => void;
};

type Draft = { key: number; weight: string; reps: string; rir: string; warmup: boolean };

let nextKey = 0;

type DraftValues = { weight: number | string; reps: number | string; rir: number | string | null; warmup: boolean };

function draftFrom(values?: DraftValues): Draft {
  return {
    key: nextKey++,
    weight: values ? String(values.weight) : "",
    reps: values ? String(values.reps) : "",
    rir: values?.rir != null ? String(values.rir) : "",
    warmup: values?.warmup ?? false,
  };
}

function initialDrafts(saved: WorkoutSet[], previous: WorkoutSet[] = []) {
  if (saved.length === 0 && previous.length === 0) return [draftFrom()];
  return previous.slice(saved.length).map(draftFrom);
}

const grid = "grid grid-cols-[36px_1fr_64px_52px_48px_44px] items-center gap-1.5";
const cellInput =
  "h-11 px-1 text-center font-mono tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

export default function ExerciseCard({ sessionId, exercise, previous, restSeconds, onRestChange, onChange, onSetLogged }: Props) {
  const saved = exercise.sets;
  const [drafts, setDrafts] = useState(() => initialDrafts(saved, previous));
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

  function updateDraft(key: number, field: "weight" | "reps" | "rir", value: string) {
    setDrafts((ds) => ds.map((d) => (d.key === key ? { ...d, [field]: value } : d)));
  }

  async function complete(draft: Draft) {
    const weight = Number(draft.weight);
    const reps = Number(draft.reps);
    if (draft.weight === "" || draft.reps === "" || weight < 0 || reps < 1) {
      setError("Enter weight and reps first.");
      return;
    }
    const ok = await send(
      () =>
        api<Session>(setsPath, {
          method: "POST",
          body: JSON.stringify({
            weight,
            reps,
            rir: draft.rir === "" ? null : Number(draft.rir),
            warmup: draft.warmup,
          }),
        }),
      "Couldn't save the set.",
    );
    if (!ok) return;
    setDrafts((ds) => ds.filter((d) => d.key !== draft.key));
    onSetLogged(restSeconds);
  }

  async function undo(set: WorkoutSet) {
    const ok = await send(() => api<Session>(`${setsPath}/${set.id}`, { method: "DELETE" }), "Couldn't undo the set.");
    if (ok) setDrafts((ds) => [draftFrom(set), ...ds]);
  }

  function toggleWarmup(key: number) {
    setDrafts((ds) => ds.map((d) => (d.key === key ? { ...d, warmup: !d.warmup } : d)));
  }

  function addRow() {
    setDrafts((ds) => [...ds, draftFrom(ds.at(-1) ?? saved.at(-1))]);
  }

  let working = 0;

  return (
    <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
      <h2 className="text-lg font-semibold">{exercise.exerciseName}</h2>

      <div className={cn(grid, "mt-3 text-xs font-medium text-fg-muted")}>
        <span>Set</span>
        <span>Previous</span>
        <span className="text-center">kg</span>
        <span className="text-center">Reps</span>
        <span className="text-center">RIR</span>
        <Check className="mx-auto size-4" strokeWidth={1.75} aria-label="Done" />
      </div>

      {Array.from({ length: saved.length + drafts.length }, (_, i) => {
        const set = saved[i];
        const draft = drafts[i - saved.length];
        const prev = previous?.[i];
        const warmup = set ? set.warmup : draft.warmup;
        const label = warmup ? "W" : String(++working);
        const rested = restBetween(set, saved[i + 1]);
        return (
          <div key={set ? set.id : `draft-${draft.key}`}>
            <div className={cn(grid, "mt-1 rounded-control py-0.5", set && "bg-surface-2", warmup && "text-fg-secondary")}>
              {set ? (
                <SetLabel label={label} warmup={warmup} />
              ) : (
                <button
                  type="button"
                  aria-label={warmup ? `Make set ${i + 1} a working set` : `Make set ${i + 1} a warm-up set`}
                  onClick={() => toggleWarmup(draft.key)}
                  className="flex h-11 items-center rounded-control outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <SetLabel label={label} warmup={warmup} />
                </button>
              )}
              <span className="truncate font-mono text-xs text-fg-muted tabular-nums lg:text-sm">
                {prev ? `${formatWeight(prev.weight)}×${prev.reps}` : "–"}
              </span>
              {set ? (
                <>
                  <span className="text-center font-mono tabular-nums">{formatWeight(set.weight)}</span>
                  <span className="text-center font-mono tabular-nums">{set.reps}</span>
                  <span className="text-center font-mono tabular-nums">{set.rir ?? "–"}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-success hover:text-success"
                    aria-label={`Undo set ${i + 1}`}
                    onClick={() => undo(set)}
                    disabled={busy}
                  >
                    <Check strokeWidth={2.5} />
                  </Button>
                </>
              ) : (
                <>
                  <Input
                    aria-label={`Set ${i + 1} weight in kg`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={2.5}
                    value={draft.weight}
                    onChange={(e) => updateDraft(draft.key, "weight", e.target.value)}
                    className={cellInput}
                  />
                  <Input
                    aria-label={`Set ${i + 1} reps`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={draft.reps}
                    onChange={(e) => updateDraft(draft.key, "reps", e.target.value)}
                    className={cellInput}
                  />
                  <Input
                    aria-label={`Set ${i + 1} RIR`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={10}
                    value={draft.rir}
                    onChange={(e) => updateDraft(draft.key, "rir", e.target.value)}
                    className={cellInput}
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`Complete set ${i + 1}`}
                    onClick={() => complete(draft)}
                    disabled={busy}
                  >
                    <Check strokeWidth={1.75} />
                  </Button>
                </>
              )}
            </div>
            {rested !== null ? (
              <ActualRest seconds={rested} />
            ) : (
              <RestDivider seconds={restSeconds} onChange={onRestChange} label={`Rest time for ${exercise.exerciseName}`} />
            )}
          </div>
        );
      })}

      <Button variant="secondary" className="w-full" onClick={addRow}>
        <Plus strokeWidth={1.75} />
        Add set
      </Button>

      {error && (
        <div className="mt-3">
          <ErrorMessage message={error} />
        </div>
      )}
    </section>
  );
}

function SetLabel({ label, warmup }: { label: string; warmup: boolean }) {
  return warmup ? (
    <span className="ml-1 rounded-full bg-surface-3 px-2 text-xs font-medium text-fg-secondary">W</span>
  ) : (
    <span className="pl-2 font-mono text-fg-secondary tabular-nums">{label}</span>
  );
}

function restBetween(set?: WorkoutSet, next?: WorkoutSet) {
  if (!set?.loggedAt || !next?.loggedAt) return null;
  return Math.max(0, Math.round((Date.parse(next.loggedAt) - Date.parse(set.loggedAt)) / 1000));
}

function ActualRest({ seconds }: { seconds: number }) {
  return (
    <div className="flex h-8 items-center gap-2">
      <span className="h-px flex-1 bg-border" />
      <span className="flex items-center gap-1 px-3 font-mono text-xs text-fg-secondary tabular-nums">
        <Timer className="size-3.5" strokeWidth={1.75} aria-hidden />
        <span className="sr-only">Rested </span>
        {formatClock(seconds)}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

type RestDividerProps = {
  seconds: number;
  onChange: (seconds: number) => void;
  label: string;
};

function RestDivider({ seconds, onChange, label }: RestDividerProps) {
  return (
    <div className="flex h-8 items-center gap-2">
      <span className="h-px flex-1 bg-border" />
      <label className="relative flex h-8 items-center rounded-full px-3 font-mono text-xs text-fg-muted tabular-nums focus-within:ring-2 focus-within:ring-gold hover:text-fg-secondary">
        {formatRest(seconds)}
        <select
          aria-label={label}
          value={seconds}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {REST_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === 0 ? "No rest timer" : `${formatRest(s)} rest`}
            </option>
          ))}
        </select>
      </label>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
