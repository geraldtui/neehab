"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { streakOf } from "@/lib/history";
import { HomeIcon, BuildIcon, HistoryIcon } from "@/components/icons";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/build", label: "Build session", Icon: BuildIcon },
  { href: "/history", label: "History", Icon: HistoryIcon },
];

export function Sidebar() {
  const pathname = usePathname();
  const { history } = useApp();
  const streak = streakOf(history);

  return (
    <aside className="hidden md:flex w-[252px] flex-none h-full flex-col px-[18px] py-[26px] bg-[rgba(13,12,20,.55)] border-r border-white/[.06]">
      <div className="flex items-center gap-[11px] px-2 pt-1 pb-6">
        <div className="grid grid-cols-3 gap-[2.5px] w-[26px] h-[26px]">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="rounded-[2.5px]"
              style={{ background: i % 2 === 0 ? "#8b7bf7" : "rgba(139,123,247,.35)" }}
            />
          ))}
        </div>
        <span className="font-extrabold text-[20px] tracking-[-.5px] text-[#f4f2fb]">
          Neehab
        </span>
      </div>

      <nav className="flex flex-col gap-[5px]">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-[13px] px-[14px] py-[12px] rounded-[14px] font-semibold text-[14.5px] transition-colors"
              style={{
                background: active ? "rgba(139,123,247,.15)" : "transparent",
                color: active ? "#c9bffb" : "#8f8d9c",
              }}
            >
              <Icon color="currentColor" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div
        className="mt-auto rounded-[18px] p-4 border"
        style={{
          background:
            "linear-gradient(155deg,rgba(139,123,247,.16),rgba(139,123,247,.04))",
          borderColor: "rgba(139,123,247,.2)",
        }}
      >
        <div className="flex items-center gap-2 text-[#c3b8fb] font-semibold text-xs">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2c1 3.5-1.5 4.5-1.5 7 0 1.4 1 2.3 1.5 2.8.5-.6 1-1.2 1-2.3C13 12 16 13 16 16.5 16 19.5 13.8 22 12 22S8 19.8 8 16.5c0-2.8 2.2-3.8 2.2-6.3"
              stroke="#c9bffb"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          Current streak
        </div>
        <div className="flex items-baseline gap-1.5 mt-1.5">
          <span className="font-bold text-[30px] font-display text-[#f6f4ff]">
            {streak}
          </span>
          <span className="font-semibold text-[13px] text-[#b0a6d4]">days strong</span>
        </div>
      </div>
    </aside>
  );
}
