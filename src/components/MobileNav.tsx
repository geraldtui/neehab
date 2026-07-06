"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, BuildIcon, HistoryIcon } from "@/components/icons";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/build", label: "Build", Icon: BuildIcon },
  { href: "/history", label: "History", Icon: HistoryIcon },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="absolute left-0 right-0 bottom-0 h-[76px] flex items-start justify-around px-[30px] pt-[11px] bg-[rgba(10,9,15,.9)] backdrop-blur-xl border-t border-white/[.06] md:hidden">
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        const color = active ? "#c3b8fb" : "#615f70";
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-[5px]"
          >
            <Icon color={color} />
            <span className="font-semibold text-[10px]" style={{ color }}>
              {label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
