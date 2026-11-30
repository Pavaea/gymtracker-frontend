import { clearToken, getToken } from "@/lib/auth";

export type WorkoutSet = {
  id: string;
  setNumber: number;
  weight: number;
  reps: number;
  rir: number | null;
  warmup: boolean;
  loggedAt: string | null;
  personalRecord: boolean;
};

export type PerformedExercise = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderInSession: number;
  volume: number;
  sets: WorkoutSet[];
};

export type Session = {
  id: string;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  totalVolume: number;
  exercises: PerformedExercise[];
};

export type Exercise = {
  id: string;
  name: string;
  equipment: string | null;
  movementPattern: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
};

export type RestTime = {
  exerciseId: string;
  restSeconds: number;
};

export type PersonalRecord = {
  exerciseId: string;
  exerciseName: string;
  bestE1rm: { value: number; weight: number; reps: number; date: string } | null;
  heaviest: { weight: number; reps: number; date: string };
};

export type E1rmPoint = {
  date: string;
  sessionId: string;
  e1rm: number;
  weight: number;
  reps: number;
};

export type WeeklyStats = {
  weekStart: string;
  totalVolume: number;
  workSets: number;
  setsPerMuscle: Record<string, number>;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number) {
    super(`Request failed (${status})`);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...init.headers,
    },
  });

  if (res.status === 401) {
    clearToken();
    window.location.assign(`${import.meta.env.BASE_URL}login`);
  }
  if (!res.ok) throw new ApiError(res.status);
  return res.json() as Promise<T>;
}
