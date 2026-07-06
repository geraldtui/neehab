"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { buildHeatmapWeeks, streakOf } from "@/lib/history";
import { MONTHS } from "@/lib/date";

const LEGEND_COLORS = [
  "rgba(255,255,255,.05)",
  "rgba(139,123,247,.32)",
  "rgba(139,123,247,.58)",
  "rgba(139,123,247,.82)",
  "#8b7bf7",
];

const HEATMAP_WEEKS = 26;

export default function HistoryPage() {
  const { history } = useApp();
  const [range, setRange] = useState<"week" | "month">("week");
  const isWeek = range === "week";

  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - (isWeek ? 6 : 29));

  const inRange = history.filter((h) => new Date(`${h.date}T12:00`) >= cutoff);
  const statSessions = inRange.length;
  const statMinutes = inRange.reduce((a, b) => a + b.minutes, 0);
  const statStreak = streakOf(history);

  const weeks = buildHeatmapWeeks(history, HEATMAP_WEEKS);
  const historyList = [...inRange]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((x) => {
      const d = new Date(`${x.date}T12:00`);
      return {
        day: String(d.getDate()),
        mon: MONTHS[d.getMonth()],
        name: x.name,
        sub: `${x.stretches} stretches · ${x.sets} sets`,
        mins: `${x.minutes} min`,
        key: x.date + x.name,
      };
    });

  return (
    <div className="nh-scroll flex-1 overflow-y-auto">
      <div className="max-w-[980px] mx-auto w-full px-5 pt-5 pb-[100px] md:px-10 md:pt-[34px] md:pb-[44px]">
        <div className="font-extrabold text-[26px] tracking-[-.6px] text-[#f4f2fb] mb-[3px]">
          History
        </div>
        <div className="font-medium text-[13px] text-[#8a8a97] mb-5">
          Your consistency, at a glance
        </div>

        <div className="inline-flex bg-[#131219] border border-white/[.07] rounded-[13px] p-[3px] mb-5">
          <button
            onClick={() => setRange("week")}
            className="border-none rounded-[10px] px-[22px] py-2 font-semibold text-[13px] cursor-pointer"
            style={{
              background: isWeek ? "linear-gradient(135deg,#a394fb,#7b46e8)" : "transparent",
              color: isWeek ? "#fff" : "#8a8a97",
            }}
          >
            This week
          </button>
          <button
            onClick={() => setRange("month")}
            className="border-none rounded-[10px] px-[22px] py-2 font-semibold text-[13px] cursor-pointer"
            style={{
              background: !isWeek ? "linear-gradient(135deg,#a394fb,#7b46e8)" : "transparent",
              color: !isWeek ? "#fff" : "#8a8a97",
            }}
          >
            This month
          </button>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap">
          <div
            className="flex-1 min-w-[130px] rounded-[18px] p-[18px] border"
            style={{
              background:
                "linear-gradient(155deg,rgba(139,123,247,.18),rgba(139,123,247,.04))",
              borderColor: "rgba(139,123,247,.22)",
            }}
          >
            <div className="font-bold text-[28px] text-[#f6f2ff] font-display">
              {statSessions}
            </div>
            <div className="font-semibold text-[11px] text-[#b0a6d4] mt-0.5 uppercase tracking-[.4px]">
              Sessions
            </div>
          </div>
          <div className="flex-1 min-w-[130px] bg-[#141019] border border-white/[.07] rounded-[18px] p-[18px]">
            <div className="font-bold text-[28px] text-[#c3b8fb] font-display">
              {statMinutes}
            </div>
            <div className="font-semibold text-[11px] text-[#8a8a97] mt-0.5 uppercase tracking-[.4px]">
              Minutes
            </div>
          </div>
          <div className="flex-1 min-w-[130px] bg-[#141019] border border-white/[.07] rounded-[18px] p-[18px]">
            <div className="font-bold text-[28px] text-[#c3b8fb] font-display">
              {statStreak}
            </div>
            <div className="font-semibold text-[11px] text-[#8a8a97] mt-0.5 uppercase tracking-[.4px]">
              Day streak
            </div>
          </div>
        </div>

        <div className="bg-[#131219] border border-white/[.07] rounded-[22px] p-5 mb-6">
          <div className="font-bold text-sm text-[#cfc9dc] mb-4">Activity map</div>
          <div className="nh-scroll flex gap-1 overflow-x-auto">
            {weeks.map((w, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {w.days.map((c, ci) => (
                  <div
                    key={ci}
                    title={c.title}
                    className="w-[13px] h-[13px] md:w-[15px] md:h-[15px] rounded-[4px] flex-none"
                    style={{ background: c.background }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end gap-1.5 mt-4">
            <span className="font-medium text-[10px] text-[#6f6982]">Less</span>
            {LEGEND_COLORS.map((c, i) => (
              <div key={i} className="w-3 h-3 rounded-[3px]" style={{ background: c }} />
            ))}
            <span className="font-medium text-[10px] text-[#6f6982]">More</span>
          </div>
        </div>

        <div className="font-bold text-[15px] text-[#c9c6d6] mx-0.5 mb-3">
          {isWeek ? "This week" : "This month"}
        </div>
        <div className="flex flex-col gap-2">
          {historyList.map((h) => (
            <div
              key={h.key}
              className="flex items-center gap-[14px] bg-[#131219] border border-white/[.06] rounded-2xl px-[15px] py-[13px]"
            >
              <div className="w-[46px] h-[46px] rounded-[13px] flex-none bg-[rgba(139,123,247,.1)] border border-[rgba(139,123,247,.18)] flex flex-col items-center justify-center">
                <span className="font-bold text-[16px] text-[#c3b8fb] leading-none font-display">
                  {h.day}
                </span>
                <span className="font-semibold text-[9px] text-[#8f7fb0] uppercase">
                  {h.mon}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-[#e8e6f0]">{h.name}</div>
                <div className="font-medium text-xs text-[#7c7a89] mt-0.5">{h.sub}</div>
              </div>
              <div className="font-semibold text-[13px] text-[#a7a3bb] font-display">
                {h.mins}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
