"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/MobileNav";

const MOBILE_NAV_ROUTES = new Set(["/", "/build", "/history"]);

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showSidebar = pathname !== "/session";
  const showMobileNav = MOBILE_NAV_ROUTES.has(pathname);

  return (
    <div
      className="h-dvh flex overflow-hidden text-[#ededf2] relative"
      style={{
        background:
          "radial-gradient(140% 100% at 100% 0%,#12101c 0%,#08080b 55%)",
      }}
    >
      {showSidebar && <Sidebar />}
      <main className="flex-1 min-w-0 h-full flex flex-col relative">
        {children}
      </main>
      {showMobileNav && <MobileNav />}
    </div>
  );
}
