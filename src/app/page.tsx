"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { PRESETS, findPreset } from "@/data/presets";
import { PresetCard } from "@/components/PresetCard";
import { PresetIconGlyph, PlusIcon } from "@/components/icons";
import { DAYS_OF_WEEK, MONTHS, relativeDayLabel } from "@/lib/date";

export default function HomePage() {
  const { history, startPreset } = useApp();

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const todayLabel = `${DAYS_OF_WEEK[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const recent = [...history]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <div className="nh-scroll flex-1 overflow-y-auto">
      <div className="max-w-[980px] mx-auto w-full px-5 pt-5 pb-[100px] md:px-10 md:pt-[34px] md:pb-[44px]">
        <div className="flex justify-between items-start mb-6" suppressHydrationWarning>
          <div>
            <div className="font-semibold text-[13px] text-[#8a8a97] tracking-[.2px]">
              {todayLabel}
            </div>
            <div className="font-extrabold text-[27px] md:text-[30px] tracking-[-.8px] text-[#f4f2fb] mt-1">
              {greeting}
            </div>
          </div>
          <div className="w-11 h-11 rounded-[14px] border border-white/[.08] flex items-center justify-center font-bold text-[16px] text-[#c3b8fb] font-display bg-gradient-to-br from-[#2a2440] to-[#171322]">
            N
          </div>
        </div>

        <div className="font-bold text-[15px] text-[#c9c6d6] mx-0.5 mb-[13px]">
          Guided routines
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              history={history}
              onStart={startPreset}
            />
          ))}
        </div>

        <Link
          href="/build"
          className="w-full mt-3.5 border border-dashed border-[rgba(139,123,247,.4)] bg-[rgba(139,123,247,.06)] hover:bg-[rgba(139,123,247,.12)] rounded-[18px] p-4 flex items-center justify-center gap-[9px] cursor-pointer text-[#c3b8fb] font-bold text-sm transition-colors"
        >
          <PlusIcon color="#c3b8fb" />
          Build your own session
        </Link>

        <div className="flex items-center justify-between mt-7 mx-0.5 mb-[13px]">
          <span className="font-bold text-[15px] text-[#c9c6d6]">Recent activity</span>
          <Link
            href="/history"
            className="bg-transparent border-none cursor-pointer font-semibold text-[12.5px] text-[#8b7bf7]"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {recent.map((r, i) => {
            const preset = findPreset(r.name);
            const color = preset?.color ?? "#8b7bf7";
            const rgb = preset?.rgb ?? "139,123,247";
            const icon = preset?.icon ?? "dumbbell";
            return (
              <div
                key={`${r.date}-${i}`}
                className="flex items-center gap-[13px] bg-[#131219] border border-white/[.06] rounded-2xl px-4 py-[14px]"
              >
                <div
                  className="w-[38px] h-[38px] rounded-[11px] flex-none flex items-center justify-center"
                  style={{ background: `rgba(${rgb},.16)` }}
                >
                  <PresetIconGlyph icon={icon} color={color} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[#e8e6f0]">{r.name}</div>
                  <div className="font-medium text-xs text-[#7c7a89] mt-px">
                    {relativeDayLabel(r.date)}
                  </div>
                </div>
                <div className="font-semibold text-[13px] text-[#a7a3bb] font-display">
                  {r.minutes} min
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
