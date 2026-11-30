import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ExerciseCard from "./exercise-card";
import type { PerformedExercise, Session, WorkoutSet } from "@/lib/api";
import { fakeToken } from "@/test/token";

function set(overrides: Partial<WorkoutSet> = {}): WorkoutSet {
  return {
    id: "set-1",
    setNumber: 1,
    weight: 100,
    reps: 5,
    rir: 2,
    warmup: false,
    loggedAt: null,
    personalRecord: false,
    ...overrides,
  };
}

function exercise(sets: WorkoutSet[] = []): PerformedExercise {
  return { id: "pe-1", exerciseId: "ex-1", exerciseName: "Back Squat", orderInSession: 1, volume: 0, sets };
}

function session(sets: WorkoutSet[]): Session {
  return { id: "s-1", startTime: "", endTime: null, durationSeconds: 0, totalVolume: 0, exercises: [exercise(sets)] };
}

function renderCard(sets: WorkoutSet[] = [], previous?: WorkoutSet[]) {
  const onChange = vi.fn();
  const onSetLogged = vi.fn();
  render(
    <ExerciseCard
      sessionId="s-1"
      exercise={exercise(sets)}
      previous={previous}
      restSeconds={120}
      onRestChange={vi.fn()}
      onChange={onChange}
      onSetLogged={onSetLogged}
    />,
  );
  return { onChange, onSetLogged };
}

describe("ExerciseCard", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    localStorage.setItem("jwt", fakeToken());
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it("logs a set and starts the rest timer", async () => {
    const saved = session([set({ weight: 102.5 })]);
    fetchMock.mockResolvedValue(new Response(JSON.stringify(saved), { status: 201 }));
    const { onChange, onSetLogged } = renderCard();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Set 1 weight in kg"), "102.5");
    await user.type(screen.getByLabelText("Set 1 reps"), "5");
    await user.click(screen.getByRole("button", { name: "Complete set 1" }));

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/sessions\/s-1\/exercises\/pe-1\/sets$/);
    expect(JSON.parse(init.body)).toEqual({ weight: 102.5, reps: 5, rir: null, warmup: false });
    expect(onChange).toHaveBeenCalledWith(saved);
    expect(onSetLogged).toHaveBeenCalledWith(120);
  });

  it("sends warmup: true after tapping the set number", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(session([])), { status: 201 }));
    renderCard([], [set({ weight: 60, reps: 8, rir: null })]);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Make set 1 a warm-up set" }));
    expect(screen.getByRole("button", { name: "Make set 1 a working set" }).textContent).toBe("W");

    await user.click(screen.getByRole("button", { name: "Complete set 1" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ weight: 60, reps: 8, warmup: true });
  });

  it("does not send a set without weight and reps", async () => {
    renderCard();
    await userEvent.setup().click(screen.getByRole("button", { name: "Complete set 1" }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Enter weight and reps first.");
  });

  it("shows a PR badge only on record sets", () => {
    renderCard([set({ id: "a", personalRecord: true }), set({ id: "b", setNumber: 2 })]);

    expect(screen.getAllByText("PR")).toHaveLength(1);
  });
});
