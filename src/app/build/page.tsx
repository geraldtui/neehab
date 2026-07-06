"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { STRETCHES } from "@/data/stretches";
import { estimateSeconds } from "@/lib/history";
import { StretchCard } from "@/components/StretchCard";
import { BackIcon, PlayIcon } from "@/components/icons";
import type { TargetCategory } from "@/types";

const FILTERS: Array<TargetCategory | "All"> = ["All", "Strength", "Mobility", "Stretch"];

export default function BuildPage() {
  const { plan, toggleStretch, adjustValue, adjustSets, startSession } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const library = STRETCHES.filter((s) => filter === "All" || s.target === filter);
  const count = plan.length;
  const estimateMinutes = Math.round(estimateSeconds(plan) / 60);
  const canStart = count > 0;

  const selectedSummary = count
    ? `${count} stretch${count > 1 ? "es" : ""} selected`
    : "Pick stretches to begin";
  const estBig = canStart ? `~${estimateMinutes} min` : "No stretches yet";
  const estSub = canStart
    ? `${count} stretch${count > 1 ? "es" : ""} · voice guided`
    : "Add stretches to start";

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-5 pt-[18px] md:px-10 md:pt-7 max-w-[980px] mx-auto w-full">
        <div className="flex items-center gap-3.5">
          <Link
            href="/"
            aria-label="Back to home"
            className="w-10 h-10 rounded-[13px] border border-white/[.08] bg-[#141019] flex items-center justify-center flex-none"
          >
            <BackIcon />
          </Link>
          <div>
            <div className="font-extrabold text-[22px] tracking-[-.5px] text-[#f2f0f8]">
              Build session
            </div>
            <div className="font-medium text-[13px] text-[#8a8a97]">{selectedSummary}</div>
          </div>
        </div>

        <div className="flex gap-2 mt-4 flex-wrap">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="rounded-full px-4 py-2 font-semibold text-[13px] cursor-pointer border"
                style={{
                  background: active ? "rgba(139,123,247,.16)" : "#141019",
                  borderColor: active ? "rgba(139,123,247,.45)" : "rgba(255,255,255,.08)",
                  color: active ? "#c3b8fb" : "#8a8a97",
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      <div className="nh-scroll flex-1 overflow-y-auto">
        <div className="max-w-[980px] mx-auto w-full px-5 py-3 md:px-10 md:py-4 pb-[30px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[11px]">
            {library.map((stretch) => {
              const planItem = plan.find((p) => p.id === stretch.id);
              return (
                <StretchCard
                  key={stretch.id}
                  stretch={stretch}
                  planItem={planItem}
                  onToggle={toggleStretch}
                  onValueInc={(id) => adjustValue(id, 1)}
                  onValueDec={(id) => adjustValue(id, -1)}
                  onSetsInc={(id) => adjustSets(id, 1)}
                  onSetsDec={(id) => adjustSets(id, -1)}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-none border-t border-white/[.06] bg-[rgba(10,9,15,.85)] backdrop-blur-2xl">
        <div className="max-w-[980px] mx-auto w-full px-[22px] pt-[14px] pb-[90px] md:pb-[14px] flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-bold text-[15px] text-[#f0eef7] font-display">{estBig}</div>
            <div className="font-medium text-xs text-[#8a8a97]">{estSub}</div>
          </div>
          <button
            onClick={startSession}
            disabled={!canStart}
            className="rounded-[15px] px-[26px] py-[15px] flex items-center justify-center gap-[9px] font-bold text-[14.5px] border-none"
            style={{
              cursor: canStart ? "pointer" : "default",
              background: canStart
                ? "linear-gradient(135deg,#a394fb,#7b46e8)"
                : "#1c1728",
              color: canStart ? "#fff" : "#5c566b",
              boxShadow: canStart ? "0 10px 26px -8px rgba(123,70,232,.6)" : "none",
            }}
          >
            <PlayIcon size={17} />
            {canStart ? "Start session" : "Select stretches"}
          </button>
        </div>
      </div>
    </div>
  );
}
