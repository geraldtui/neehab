export type StretchType = "reps" | "hold";
export type TargetCategory = "Strength" | "Mobility" | "Stretch";
export type PresetIcon = "heart" | "dumbbell" | "leaf";

export interface Stretch {
  id: string;
  name: string;
  target: TargetCategory;
  type: StretchType;
  def: number;
  instruction: string;
}

export interface Preset {
  id: string;
  name: string;
  desc: string;
  ids: string[];
  color: string;
  rgb: string;
  icon: PresetIcon;
}

export interface PlanItem {
  id: string;
  type: StretchType;
  value: number;
  sets: number;
}

export interface SessionSegment {
  id: string;
  name: string;
  instruction: string;
  type: StretchType;
  value: number;
  setNo: number;
  sets: number;
}

export type SessionPhase = "ready" | "countdown" | "work";

export interface SessionState {
  segs: SessionSegment[];
  i: number;
  phase: SessionPhase;
  timeLeft: number;
  rep: number;
  paused: boolean;
  startedAt: number;
}

export interface SummaryNameDetail {
  name: string;
  detail: string;
}

export interface SessionSummary {
  minutes: number;
  stretches: number;
  sets: number;
  names: SummaryNameDetail[];
  name: string;
  encouragement: string;
}

export interface HistoryEntry {
  date: string;
  minutes: number;
  stretches: number;
  sets: number;
  name: string;
}
