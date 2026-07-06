"use client";

import type { HistoryEntry, Preset } from "@/types";
import { presetGrid } from "@/lib/history";
import { estimatePresetSeconds } from "@/data/presets";
import { PresetIconGlyph, PlayIcon } from "@/components/icons";

export function PresetCard({
  preset,
  history,
  onStart,
}: {
  preset: Preset;
  history: HistoryEntry[];
  onStart: (preset: Preset) => void;
}) {
  const { weeks, count } = presetGrid(history, preset.name);
  const seconds = estimatePresetSeconds(preset);

  return (
    <button
      onClick={() => onStart(preset)}
      className="text-left cursor-pointer rounded-[22px] p-[18px] flex flex-col gap-[15px] transition-transform hover:-translate-y-0.5 border"
      style={{
        background: `linear-gradient(158deg,rgba(${preset.rgb},.16),rgba(${preset.rgb},.04))`,
        borderColor: `rgba(${preset.rgb},.24)`,
      }}
    >
      <div className="flex items-center gap-[13px]">
        <div
          className="w-11 h-11 rounded-[13px] flex-none flex items-center justify-center"
          style={{ background: `rgba(${preset.rgb},.95)` }}
        >
          <PresetIconGlyph icon={preset.icon} color="#0c0b12" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-[16px] text-[#f2f0f8]">{preset.name}</div>
          <div className="font-medium text-[12.5px] text-[#9a97a8] mt-px">
            {preset.desc}
          </div>
        </div>
        <div
          className="w-[34px] h-[34px] rounded-full flex-none flex items-center justify-center"
          style={{ background: `rgba(${preset.rgb},.18)`, color: preset.color }}
        >
          <PlayIcon />
        </div>
      </div>

      <div className="flex gap-[3px]">
        {weeks.map((w, wi) => (
          <div key={wi} className="flex flex-col gap-[3px] flex-1">
            {w.days.map((c, ci) => (
              <div
                key={ci}
                className="w-full max-w-[15px] aspect-square rounded-[3px]"
                style={{
                  background: c.active ? preset.color : "rgba(255,255,255,.06)",
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="font-semibold text-xs text-[#9a97a8]">
          {count} active days
        </span>
        <span
          className="font-semibold text-xs font-display"
          style={{ color: preset.color }}
        >
          {Math.round(seconds / 60)} min · {preset.ids.length} moves
        </span>
      </div>
    </button>
  );
}
