import type { Stretch, TargetCategory } from "@/types";

export const STRETCHES: Stretch[] = [
  {
    id: "quadset",
    name: "Quad Sets",
    target: "Strength",
    type: "reps",
    def: 12,
    instruction:
      "Tighten your thigh muscle and press the back of your knee down. Hold briefly, then release.",
  },
  {
    id: "slr",
    name: "Straight-Leg Raise",
    target: "Strength",
    type: "reps",
    def: 10,
    instruction:
      "Keep your knee locked straight and lift the leg to the height of the opposite knee.",
  },
  {
    id: "heelslide",
    name: "Heel Slides",
    target: "Mobility",
    type: "reps",
    def: 12,
    instruction:
      "Slide your heel toward your hips, bending the knee, then slowly straighten it back out.",
  },
  {
    id: "kneeext",
    name: "Seated Knee Extension",
    target: "Strength",
    type: "reps",
    def: 12,
    instruction:
      "Sitting tall, straighten your knee fully and pause at the top before lowering.",
  },
  {
    id: "stepup",
    name: "Step-Ups",
    target: "Strength",
    type: "reps",
    def: 10,
    instruction:
      "Step up onto a low platform, then lower back down with slow, steady control.",
  },
  {
    id: "bridge",
    name: "Glute Bridge",
    target: "Strength",
    type: "reps",
    def: 12,
    instruction:
      "Lying on your back, press through your heels and lift your hips into a straight line.",
  },
  {
    id: "hamstring",
    name: "Hamstring Stretch",
    target: "Stretch",
    type: "hold",
    def: 30,
    instruction:
      "Extend your leg and gently hinge forward until you feel a stretch behind the thigh.",
  },
  {
    id: "calf",
    name: "Calf Stretch",
    target: "Stretch",
    type: "hold",
    def: 30,
    instruction:
      "With your back leg straight, press the heel down against the floor and lean into the wall.",
  },
  {
    id: "quadstretch",
    name: "Standing Quad Stretch",
    target: "Stretch",
    type: "hold",
    def: 30,
    instruction:
      "Pull your heel toward your glutes, keeping your knees together and hips level.",
  },
  {
    id: "wallsit",
    name: "Wall Sit",
    target: "Strength",
    type: "hold",
    def: 25,
    instruction:
      "Slide down a wall until your knees bend toward 90 degrees, and hold the seated position.",
  },
];

export const CATEGORY_COLORS: Record<TargetCategory, { color: string; rgb: string }> = {
  Strength: { color: "#8b7bf7", rgb: "139,123,247" },
  Mobility: { color: "#2dd4bf", rgb: "45,212,191" },
  Stretch: { color: "#f5a544", rgb: "245,165,68" },
};

export function findStretch(id: string): Stretch | undefined {
  return STRETCHES.find((s) => s.id === id);
}
