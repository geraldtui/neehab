"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { CheckBadgeIcon } from "@/components/icons";

export default function SummaryPage() {
  const router = useRouter();
  const { summary, doneSummary, repeatSession } = useApp();

  // Deliberately empty deps — see the equivalent guard in the session page.
  useEffect(() => {
    if (!summary) router.replace("/");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!summary) return null;

  return (
    <div
      className="nh-scroll flex-1 overflow-y-auto"
      style={{
        background: "radial-gradient(110% 55% at 50% 0%,#1c1236 0%,#08080b 55%)",
      }}
    >
      <div className="max-w-[520px] mx-auto w-full px-6 pt-[34px] pb-10">
        <div className="flex flex-col items-center text-center nh-animate-fade-slow">
          <div
            className="w-[90px] h-[90px] rounded-[26px] flex items-center justify-center nh-animate-pop"
            style={{
              background: "linear-gradient(135deg,#a394fb,#7b46e8)",
              boxShadow: "0 18px 44px -8px rgba(123,70,232,.6)",
            }}
          >
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
              <path
                d="M20 6L9 17l-5-5"
                stroke="#fff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="font-extrabold text-[27px] tracking-[-.5px] text-[#f6f2ff] mt-6">
            Session complete
          </div>
          <div
            className="font-medium text-[15px] leading-[1.5] text-[#a99cc4] mt-2 max-w-[300px]"
            style={{ textWrap: "pretty" }}
          >
            {summary.encouragement}
          </div>
        </div>

        <div className="flex gap-[11px] my-[30px]">
          <StatCard value={summary.minutes} label="Minutes" />
          <StatCard value={summary.stretches} label="Stretches" />
          <StatCard value={summary.sets} label="Sets" />
        </div>

        <div className="font-bold text-sm text-[#cfc9dc] mx-0.5 mb-3">Completed</div>
        <div className="flex flex-col gap-2 mb-[26px]">
          {summary.names.map((n, i) => (
            <div
              key={`${n.name}-${i}`}
              className="flex items-center gap-3 bg-[#131219] border border-white/[.06] rounded-[14px] px-[15px] py-3"
            >
              <CheckBadgeIcon />
              <span className="flex-1 font-semibold text-sm text-[#e8e5f0]">{n.name}</span>
              <span className="font-medium text-[12.5px] text-[#7c7a89]">{n.detail}</span>
            </div>
          ))}
        </div>

        <button
          onClick={doneSummary}
          className="w-full border-none rounded-2xl p-4 cursor-pointer font-bold text-[15px] text-white"
          style={{
            background: "linear-gradient(135deg,#a394fb,#7b46e8)",
            boxShadow: "0 12px 30px -8px rgba(123,70,232,.6)",
          }}
        >
          Done
        </button>
        <button
          onClick={repeatSession}
          className="w-full mt-[11px] border border-white/[.1] rounded-2xl p-[14px] cursor-pointer font-semibold text-sm text-[#c9c4d6] bg-transparent"
        >
          Repeat session
        </button>
      </div>
    </div>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex-1 bg-[#141019] border border-white/[.07] rounded-[18px] px-[14px] py-4 text-center">
      <div className="font-bold text-[26px] text-[#c3b8fb] font-display">{value}</div>
      <div className="font-semibold text-[11px] text-[#8a8a97] mt-[3px] uppercase tracking-[.4px]">
        {label}
      </div>
    </div>
  );
}
