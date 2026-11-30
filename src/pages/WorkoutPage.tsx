import { Button } from "@/components/ui/button";

export default function WorkoutPage() {
  return (
    <main className="mx-auto max-w-[1200px] p-4 lg:p-8">
      <h1 className="text-2xl font-semibold">Workout</h1>
      <div className="mt-4 flex flex-col items-start gap-4 rounded-card border border-border bg-surface-1 p-4 lg:p-6">
        <p className="text-fg-secondary">No workouts yet.</p>
        <Button>Start workout</Button>
      </div>
    </main>
  );
}
