import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatWeight } from "@/lib/format";
import { PLATES, platesPerSide } from "@/lib/plates";

const numberInput = "font-mono text-lg tabular-nums";

export default function PlateCalculatorPage() {
  const [target, setTarget] = useState("100");
  const [bar, setBar] = useState("20");

  const targetKg = Number(target);
  const barKg = Number(bar);
  const valid = target !== "" && bar !== "" && targetKg >= barKg;
  const { plates, remainder } = platesPerSide(targetKg, barKg);

  return (
    <main className="mx-auto max-w-[1200px] space-y-3 p-4 lg:space-y-4 lg:p-8">
      <Link
        to="/workout"
        className="-ml-1 inline-flex h-11 items-center gap-1 rounded-control pr-2 text-sm text-fg-secondary outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-gold"
      >
        <ChevronLeft className="size-5" strokeWidth={1.75} />
        Workout
      </Link>
      <h1 className="text-2xl font-semibold">Plate calculator</h1>

      <div className="grid gap-3 lg:grid-cols-[320px_1fr] lg:items-start lg:gap-4">
        <div className="grid grid-cols-2 gap-3 rounded-card border border-border bg-surface-1 p-4 lg:grid-cols-1 lg:p-6">
          <div className="space-y-2">
            <Label htmlFor="target">Target (kg)</Label>
            <Input
              id="target"
              type="number"
              inputMode="decimal"
              min={0}
              step={2.5}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className={numberInput}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bar">Bar (kg)</Label>
            <Input
              id="bar"
              type="number"
              inputMode="decimal"
              min={0}
              step={2.5}
              value={bar}
              onChange={(e) => setBar(e.target.value)}
              className={numberInput}
            />
          </div>
        </div>

        <section className="rounded-card border border-border bg-surface-1 p-4 lg:p-6">
          <h2 className="text-lg font-semibold">Per side</h2>
          {!valid ? (
            <p className="mt-2 text-sm text-fg-secondary">Target must be at least the bar weight.</p>
          ) : plates.length === 0 ? (
            <p className="mt-2 text-sm text-fg-secondary">Just the bar.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {plates.map((plate, i) => (
                <li
                  key={i}
                  className="flex h-9 items-center rounded-control bg-surface-3 px-3 font-mono text-sm tabular-nums"
                  style={{ width: `${Math.max(20, (plate / PLATES[0]) * 100)}%` }}
                >
                  {plate}
                </li>
              ))}
            </ul>
          )}
          {valid && remainder > 0 && (
            <p className="mt-3 text-sm text-fg-secondary">
              <span className="font-mono tabular-nums text-fg">{formatWeight(remainder)}</span> kg can't be loaded
              with standard plates.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
