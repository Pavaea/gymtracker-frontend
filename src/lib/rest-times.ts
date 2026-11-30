const DEFAULT_SECONDS = 180;

export const REST_OPTIONS = [0, 30, 60, 90, 120, 150, 180, 240, 300];

const key = (exerciseId: string) => `rest:${exerciseId}`;

export function getRestSeconds(exerciseId: string) {
  const stored = localStorage.getItem(key(exerciseId));
  return stored === null ? DEFAULT_SECONDS : Number(stored);
}

export function saveRestSeconds(exerciseId: string, seconds: number) {
  localStorage.setItem(key(exerciseId), String(seconds));
}

export function formatRest(seconds: number) {
  return seconds === 0 ? "Off" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
