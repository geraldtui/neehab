import type { ReactNode } from "react";

const RADIUS = 112;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProgressRing({
  offset,
  animate,
  children,
}: {
  offset: number;
  animate: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative w-[240px] h-[240px] md:w-[270px] md:h-[270px] flex items-center justify-center ${
        animate ? "nh-animate-breathe" : ""
      }`}
    >
      <svg
        viewBox="0 0 250 250"
        className="absolute inset-0 w-full h-full"
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle cx="125" cy="125" r={RADIUS} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="10" />
        <circle
          cx="125"
          cy="125"
          r={RADIUS}
          fill="none"
          stroke="url(#neehab-ring-gradient)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .95s linear" }}
        />
        <defs>
          <linearGradient id="neehab-ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c3b3ff" />
            <stop offset="1" stopColor="#7b46e8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-center">{children}</div>
    </div>
  );
}
