import type { HistoryEntry, Preset } from "@/types";
import { keyOf } from "@/lib/date";
import { estimateSeconds } from "@/lib/history";
import { findStretch } from "@/data/stretches";

export const PRESETS: Preset[] = [
  {
    id: "beginner",
    name: "Beginner Recovery",
    desc: "Gentle reactivation",
    ids: ["quadset", "heelslide", "slr", "hamstring"],
    color: "#2dd4bf",
    rgb: "45,212,191",
    icon: "heart",
  },
  {
    id: "strength",
    name: "Strength Builder",
    desc: "Progressive loading",
    ids: ["slr", "bridge", "stepup", "wallsit", "kneeext"],
    color: "#8b7bf7",
    rgb: "139,123,247",
    icon: "dumbbell",
  },
  {
    id: "mobility",
    name: "Daily Mobility",
    desc: "Loosen & lengthen",
    ids: ["heelslide", "hamstring", "calf", "quadstretch"],
    color: "#f5a544",
    rgb: "245,165,68",
    icon: "leaf",
  },
];

export function findPreset(name: string): Preset | undefined {
  return PRESETS.find((p) => p.name === name);
}

export function estimatePresetSeconds(preset: Preset): number {
  const planItems = preset.ids.map((id) => {
    const s = findStretch(id)!;
    return { id, type: s.type, value: s.def, sets: 1 };
  });
  return estimateSeconds(planItems);
}

export function seedHistory(): HistoryEntry[] {
  const out: HistoryEntry[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const offsets = [
    1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 14, 15, 16, 17, 18, 20, 21, 23, 25, 26, 28,
    29, 31, 32, 35, 36, 38, 39, 42, 44,
  ];
  const names = [
    "Daily Mobility",
    "Beginner Recovery",
    "Custom session",
    "Strength Builder",
    "Daily Mobility",
  ];
  offsets.forEach((offset, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    out.push({
      date: keyOf(d),
      minutes: 8 + ((offset * 3) % 12),
      stretches: 4 + (offset % 3),
      sets: 6 + (offset % 5),
      name: names[i % names.length],
    });
  });
  return out;
}
