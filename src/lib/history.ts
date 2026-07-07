import type { HistoryEntry, PlanItem } from "@/types";
import { keyOf, MONTHS } from "@/lib/date";

const SECONDS_PER_REP = 3;
const COUNTDOWN_SECONDS = 3;
// Segments now transition through an untimed "ready" screen the user
// dismisses manually, so there's no fixed rest/prep duration to sum for a
// duration estimate. This assumes a typical real-world pause for reading the
// explanation and getting into position, for display purposes only.
const ASSUMED_READY_SECONDS = 8;

export const TIMING = {
  SECONDS_PER_REP,
  COUNTDOWN_SECONDS,
  ASSUMED_READY_SECONDS,
};

export function estimateSeconds(plan: PlanItem[]): number {
  let total = 0;
  let segments = 0;
  plan.forEach((p) => {
    const one = p.type === "hold" ? p.value : p.value * SECONDS_PER_REP;
    total += one * p.sets;
    segments += p.sets;
  });
  return total + segments * (ASSUMED_READY_SECONDS + COUNTDOWN_SECONDS);
}

export function streakOf(history: HistoryEntry[]): number {
  const dates = new Set(history.map((h) => h.date));
  let count = 0;
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!dates.has(keyOf(d))) d.setDate(d.getDate() - 1);
  while (dates.has(keyOf(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

export function minutesByDate(history: HistoryEntry[]): Record<string, number> {
  const map: Record<string, number> = {};
  history.forEach((h) => {
    map[h.date] = (map[h.date] || 0) + h.minutes;
  });
  return map;
}

export function levelOf(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (!minutes) return 0;
  if (minutes <= 8) return 1;
  if (minutes <= 14) return 2;
  if (minutes <= 22) return 3;
  return 4;
}

const CELL_COLORS = [
  "rgba(255,255,255,.05)",
  "rgba(139,123,247,.32)",
  "rgba(139,123,247,.58)",
  "rgba(139,123,247,.82)",
  "#8b7bf7",
];

export function cellColor(level: number): string {
  return CELL_COLORS[level] ?? CELL_COLORS[0];
}

export interface PresetGridDay {
  active: boolean;
}

export interface PresetGridWeek {
  days: PresetGridDay[];
}

export function presetGrid(
  history: HistoryEntry[],
  presetName: string,
): { weeks: PresetGridWeek[]; count: number } {
  const dates = new Set(
    history.filter((h) => h.name === presetName).map((h) => h.date),
  );
  const end = new Date();
  end.setHours(12, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 34);

  const weeks: PresetGridWeek[] = [];
  let count = 0;
  for (let w = 0; w < 5; w++) {
    const days: PresetGridDay[] = [];
    for (let dd = 0; dd < 7; dd++) {
      const d = new Date(start);
      d.setDate(d.getDate() + w * 7 + dd);
      const active = dates.has(keyOf(d)) && d <= end;
      if (active) count++;
      days.push({ active });
    }
    weeks.push({ days });
  }
  return { weeks, count };
}

export interface HeatmapCell {
  background: string;
  title: string;
}

export interface HeatmapWeek {
  days: HeatmapCell[];
}

export function buildHeatmapWeeks(
  history: HistoryEntry[],
  weeksCount: number,
): HeatmapWeek[] {
  const byDate = minutesByDate(history);
  const now = new Date();
  const end = new Date(now);
  end.setHours(12, 0, 0, 0);
  end.setDate(end.getDate() + (6 - end.getDay()));

  const weeks: HeatmapWeek[] = [];
  for (let w = weeksCount - 1; w >= 0; w--) {
    const days: HeatmapCell[] = [];
    for (let dd = 0; dd < 7; dd++) {
      const d = new Date(end);
      d.setDate(d.getDate() - w * 7 + (dd - 6));
      d.setHours(12, 0, 0, 0);
      const future = d > now;
      const minutes = byDate[keyOf(d)] || 0;
      const level = future ? 0 : levelOf(minutes);
      days.push({
        background: future ? "transparent" : cellColor(level),
        title: future ? "" : `${MONTHS[d.getMonth()]} ${d.getDate()} · ${minutes} min`,
      });
    }
    weeks.push({ days });
  }
  return weeks;
}
