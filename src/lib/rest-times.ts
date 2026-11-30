export const DEFAULT_REST_SECONDS = 180;

export const REST_OPTIONS = [0, 30, 60, 90, 120, 150, 180, 240, 300];

export function formatClock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatRest(seconds: number) {
  return seconds === 0 ? "Off" : formatClock(seconds);
}
