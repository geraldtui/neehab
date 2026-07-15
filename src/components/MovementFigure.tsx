import { CATEGORY_COLORS, findStretch } from "@/data/stretches";
import { getFigureData } from "@/illustrations/figures";

function DemoBadge({ color }: { color: string }) {
  return (
    <div className="absolute top-3.5 left-3.5 z-2 flex items-center gap-[7px] bg-black/40 backdrop-blur-[6px] px-[11px] py-1.5 rounded-[9px] font-bold text-[10px] tracking-[.6px] uppercase text-white">
      <span className="w-1.5 h-1.5 rounded-full flex-none" style={{ background: color }} />
      Demonstration
    </div>
  );
}

/** Bottom-left overlay chips naming the working muscle and the form cue to watch. */
function FigureCaptionBar({
  muscle,
  cue,
  accent,
  compact,
}: {
  muscle: string;
  cue: string;
  accent: string;
  compact: boolean;
}) {
  return (
    <div
      className={`absolute z-2 flex items-center bg-black/38 backdrop-blur-[6px] rounded-lg ${
        compact ? "bottom-2 left-[9px] gap-3 px-2.5 py-[5px]" : "bottom-[11px] left-3.5 gap-3.5 px-3 py-[7px]"
      }`}
    >
      <span className="flex items-center gap-1.5">
        <span
          className={`rounded-[3px] flex-none ${compact ? "w-[13px] h-1" : "w-4 h-[5px]"}`}
          style={{ background: accent }}
        />
        <span className={`font-semibold text-white/88 ${compact ? "text-[10px]" : "text-[10.5px]"}`}>
          {muscle}
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <span
          className={`rounded-full flex-none border-[#2dd4bf] ${
            compact ? "w-2 h-2 border-2" : "w-[9px] h-[9px] border-[2.5px]"
          }`}
        />
        <span className={`font-semibold text-white/88 ${compact ? "text-[10px]" : "text-[10.5px]"}`}>{cue}</span>
      </span>
    </div>
  );
}

/**
 * Renders a stretch's hand-authored line-art movement figure, copied exactly
 * from the original Neehab prototype (see src/illustrations/figures.ts).
 *
 * `variant="full"` shows the "Demonstration" video card (badge, looping
 * figure, muscle/cue overlay) plus the stretch name and target/measure
 * badges below it — used on the session's pre-stretch explanation screen.
 *
 * `variant="compact"` renders just the video card at a fixed 150px height,
 * intended to be shown on hover as a preview in the stretch browser.
 */
export function MovementFigure({
  stretchId,
  variant,
  value,
  sets,
  className = "",
}: {
  stretchId: string;
  variant: "full" | "compact";
  value?: number;
  sets?: number;
  className?: string;
}) {
  const stretch = findStretch(stretchId);
  const fig = getFigureData(stretchId);
  if (!stretch || !fig) return null;
  const cat = CATEGORY_COLORS[stretch.target];

  if (variant === "compact") {
    return (
      <div
        className={`relative rounded-[14px] overflow-hidden border border-white/8 nh-animate-fade ${className}`}
        style={{
          background: `radial-gradient(120% 130% at 30% 12%, rgba(${cat.rgb},.28), rgba(${cat.rgb},.03))`,
        }}
      >
        <div className="absolute inset-x-1 inset-y-0.5" dangerouslySetInnerHTML={{ __html: fig.svg }} />
        <FigureCaptionBar muscle={fig.muscle} cue={fig.cue} accent={cat.color} compact />
      </div>
    );
  }

  const targetValue = value ?? stretch.def;
  const measure = stretch.type === "hold" ? `Hold ${targetValue}s` : `${targetValue} reps`;

  return (
    <div className={className}>
      <div
        className="relative w-full aspect-video rounded-[22px] overflow-hidden border border-white/9 flex items-center justify-center"
        style={{
          background: `radial-gradient(120% 130% at 30% 12%, rgba(${cat.rgb},.42), rgba(${cat.rgb},.05))`,
        }}
      >
        <DemoBadge color={cat.color} />
        <div className="absolute inset-0 pt-1.5 px-1.5" dangerouslySetInnerHTML={{ __html: fig.svg }} />
        <FigureCaptionBar muscle={fig.muscle} cue={fig.cue} accent={cat.color} compact={false} />
      </div>
      <div className="font-bold text-[23px] text-[#f0eef7] mt-[22px]">{stretch.name}</div>
      <div className="flex gap-2 flex-wrap mt-[13px]">
        <span
          className="font-bold text-[11px] tracking-[.3px] px-3 py-1.5 rounded-[9px]"
          style={{ background: `rgba(${cat.rgb},.16)`, color: cat.color }}
        >
          {stretch.target}
        </span>
        <span className="font-semibold text-[11px] px-3 py-1.5 rounded-[9px] bg-white/6 text-[#c9c4d6]">
          {measure}
        </span>
        {sets !== undefined && sets > 1 && (
          <span className="font-semibold text-[11px] px-3 py-1.5 rounded-[9px] bg-white/6 text-[#c9c4d6]">
            {sets} sets
          </span>
        )}
      </div>
    </div>
  );
}
