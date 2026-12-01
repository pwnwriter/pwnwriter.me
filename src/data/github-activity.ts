import snapshot from "./github-activity.json";

type Day = { date: string; count: number; level: number };

const dateString = (value: Date) => value.toISOString().slice(0, 10);
const snapshotStart = Date.parse(`${snapshot.start}T00:00:00Z`);
const savedDays: Day[] = snapshot.counts.map((count, index) => ({
  date: dateString(new Date(snapshotStart + index * 86_400_000)),
  count,
  level: Number(snapshot.levels[index]),
}));

function isDay(value: unknown): value is Day {
  if (typeof value !== "object" || value === null) return false;
  const { date, count, level } = value as Partial<Day>;
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && typeof count === "number" && Number.isInteger(count) && count >= 0
    && typeof level === "number" && Number.isInteger(level) && level >= 0 && level <= 4;
}

export async function githubActivity(now = new Date()) {
  const today = dateString(now);
  const year = now.getUTCFullYear();
  try {
    const response = await fetch(`https://github-contributions-api.jogruber.de/v4/pwnwriter?y=${year}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (response.ok) {
      const { contributions } = await response.json();
      if (Array.isArray(contributions) && contributions.every(isDay)) {
        const days = contributions
          .filter(({ date }) => date >= `${year}-01-01` && date <= today)
          .sort((a, b) => a.date.localeCompare(b.date));
        const expected = Math.round((Date.parse(today) - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
        if (days.length === expected && new Set(days.map(({ date }) => date)).size === expected) return days;
      }
    }
  } catch {
    // The last verified calendar remains available on offline builds.
  }
  return savedDays.filter(({ date }) => date <= today);
}
