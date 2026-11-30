const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const detailDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatListDate(iso: string) {
  const date = new Date(iso);
  return `${weekday.format(date)}, ${dayMonth.format(date)}`;
}

export function formatDetailDate(iso: string) {
  return detailDate.format(new Date(iso));
}

export function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export function formatWeight(kg: number) {
  return Number(kg.toFixed(1)).toLocaleString("en-GB");
}

export function formatDay(date: string) {
  return dayMonth.format(new Date(`${date}T00:00`));
}

export function formatMuscle(muscle: string) {
  const words = muscle.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
