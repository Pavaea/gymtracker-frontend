import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  endsAt: number;
  total: number;
  onAdjust: (seconds: number) => void;
  onDone: () => void;
};

function beep() {
  const audio = new AudioContext();
  const tone = audio.createOscillator();
  tone.frequency.value = 880;
  tone.connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.3);
  tone.onended = () => audio.close();
}

function format(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function RestTimer({ endsAt, total, onAdjust, onDone }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining > 0) return;
    navigator.vibrate?.(300);
    beep();
    onDone();
  }, [remaining, onDone]);

  return (
    <section
      aria-label="Rest timer"
      className="fixed inset-x-0 bottom-16 z-10 border-t border-border bg-surface-1 lg:sticky lg:top-8 lg:bottom-auto lg:rounded-card lg:border"
    >
      <div className="h-1 bg-surface-3 lg:mx-6 lg:mt-6 lg:rounded-full">
        <div
          className="h-full bg-gold transition-[width] duration-250 ease-out motion-reduce:transition-none lg:rounded-full"
          style={{ width: `${(remaining / total) * 100}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-2 lg:flex-col lg:items-stretch lg:gap-4 lg:p-6">
        <div className="flex items-baseline gap-2 lg:justify-between">
          <span className="text-sm text-fg-secondary">Rest</span>
          <span
            role="timer"
            className={cn("font-mono text-[32px] leading-10 font-semibold tabular-nums", remaining <= 10 && "text-gold")}
          >
            {format(remaining)}
          </span>
        </div>
        <div className="flex gap-1 lg:grid lg:grid-cols-3 lg:gap-2">
          <Button variant="ghost" onClick={() => onAdjust(-15)}>
            −15s
          </Button>
          <Button variant="ghost" onClick={() => onAdjust(15)}>
            +15s
          </Button>
          <Button variant="secondary" onClick={onDone}>
            Skip
          </Button>
        </div>
      </div>
    </section>
  );
}
