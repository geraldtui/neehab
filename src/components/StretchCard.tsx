"use client";

import { useState } from "react";
import type { PlanItem, Stretch } from "@/types";
import { CATEGORY_COLORS } from "@/data/stretches";
import { CheckIcon, PlusIcon } from "@/components/icons";
import { MovementFigure } from "@/components/MovementFigure";

export function StretchCard({
  stretch,
  planItem,
  onToggle,
  onValueInc,
  onValueDec,
  onSetsInc,
  onSetsDec,
}: {
  stretch: Stretch;
  planItem: PlanItem | undefined;
  onToggle: (id: string) => void;
  onValueInc: (id: string) => void;
  onValueDec: (id: string) => void;
  onSetsInc: (id: string) => void;
  onSetsDec: (id: string) => void;
}) {
  const selected = !!planItem;
  const cat = CATEGORY_COLORS[stretch.target];
  const value = planItem ? planItem.value : stretch.def;
  const sets = planItem ? planItem.sets : 1;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-[20px] p-4 self-start transition-colors border"
      style={{
        background: selected
          ? `linear-gradient(158deg,rgba(${cat.rgb},.14),rgba(${cat.rgb},.03))`
          : "#131219",
        borderColor: selected ? `rgba(${cat.rgb},.4)` : "rgba(255,255,255,.07)",
      }}
    >
      {hovered && <MovementFigure stretchId={stretch.id} variant="compact" className="h-[150px] mb-[13px]" />}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[15px] text-[#f0eef7]">{stretch.name}</span>
            <span
              className="font-bold text-[9.5px] tracking-[.4px] uppercase px-2 py-[2px] rounded-[6px]"
              style={{ background: `rgba(${cat.rgb},.16)`, color: cat.color }}
            >
              {stretch.target}
            </span>
          </div>
          <div className="font-medium text-[12.5px] leading-[1.45] text-[#8b849c] mt-1.5">
            {stretch.instruction}
          </div>
        </div>
        <button
          onClick={() => onToggle(stretch.id)}
          aria-label={selected ? `Remove ${stretch.name} from session` : `Add ${stretch.name} to session`}
          aria-pressed={selected}
          className="w-[38px] h-[38px] flex-none rounded-xl cursor-pointer flex items-center justify-center border-none"
          style={{
            background: selected ? cat.color : "rgba(255,255,255,.06)",
            color: selected ? "#0c0b12" : "#c3b8fb",
            border: selected ? "none" : "1px solid rgba(255,255,255,.1)",
          }}
        >
          {selected ? <CheckIcon /> : <PlusIcon />}
        </button>
      </div>

      {selected && (
        <div className="flex gap-2.5 mt-3.5 pt-3.5 border-t border-white/[.07]">
          <div className="flex-1 bg-black/25 rounded-[13px] px-[11px] py-2.5 flex items-center justify-between">
            <div>
              <div className="font-bold text-[9.5px] uppercase tracking-[.4px] text-[#7c7a89]">
                {stretch.type === "hold" ? "Hold" : "Reps"}
              </div>
              <div className="font-bold text-[18px] text-[#eae7f2] mt-px font-display">
                {value}
                <span className="font-medium text-[11px] text-[#7c7a89] ml-[3px]">
                  {stretch.type === "hold" ? "sec" : ""}
                </span>
              </div>
            </div>
            <div className="flex gap-1.5">
              <StepperButton label="−" variant="dec" onClick={() => onValueDec(stretch.id)} />
              <StepperButton label="+" variant="inc" onClick={() => onValueInc(stretch.id)} />
            </div>
          </div>
          <div className="flex-1 bg-black/25 rounded-[13px] px-[11px] py-2.5 flex items-center justify-between">
            <div>
              <div className="font-bold text-[9.5px] uppercase tracking-[.4px] text-[#7c7a89]">
                Sets
              </div>
              <div className="font-bold text-[18px] text-[#eae7f2] mt-px font-display">
                {sets}
              </div>
            </div>
            <div className="flex gap-1.5">
              <StepperButton label="−" variant="dec" onClick={() => onSetsDec(stretch.id)} />
              <StepperButton label="+" variant="inc" onClick={() => onSetsInc(stretch.id)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StepperButton({
  label,
  variant,
  onClick,
}: {
  label: string;
  variant: "inc" | "dec";
  onClick: () => void;
}) {
  const inc = variant === "inc";
  return (
    <button
      onClick={onClick}
      aria-label={inc ? "Increase" : "Decrease"}
      className="w-[30px] h-[30px] rounded-[9px] font-semibold text-[17px] cursor-pointer flex items-center justify-center leading-none border"
      style={{
        background: inc ? "rgba(139,123,247,.16)" : "#181321",
        borderColor: inc ? "rgba(139,123,247,.3)" : "rgba(255,255,255,.1)",
        color: inc ? "#c3b8fb" : "#c9c4d6",
      }}
    >
      {label}
    </button>
  );
}
