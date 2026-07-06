import type { PresetIcon } from "@/types";

export function HomeIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9.5z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BuildIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 4v16M4 12h16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

export function HistoryIcon({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20V10M9.5 20V4M15 20v-7M20.5 20V8"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlayIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M7 4.5v15l13-7.5-13-7.5z" fill="currentColor" />
    </svg>
  );
}

export function PlusIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ color = "#0c0b12" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 6L9 17l-5-5"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M15 6l-6 6 6 6"
        stroke="#c9c4d6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="#c9c4d6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PrevIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M18 6L9 12l9 6V6zM6 5v14"
        stroke="#c9c4d6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SkipIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 6l9 6-9 6V6zM18 5v14"
        stroke="#c9c4d6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PauseIcon({ paused }: { paused: boolean }) {
  if (paused) {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
        <path d="M8 5v14l11-7L8 5z" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="#fff" />
    </svg>
  );
}

export function VoiceIcon({ on }: { on: boolean }) {
  const color = on ? "#c3b8fb" : "#615f70";
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
      <path d="M11 5L6 9H3v6h3l5 4V5z" fill={color} />
      {on ? (
        <path
          d="M15.5 8.5a5 5 0 010 7M18 6a8 8 0 010 12"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path d="M16 9l5 6M21 9l-5 6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function CheckBadgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" fill="rgba(139,123,247,.16)" />
      <path
        d="M17 9l-6 6-3-3"
        stroke="#c3b8fb"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PresetIconGlyph({ icon, color }: { icon: PresetIcon; color: string }) {
  if (icon === "heart") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 20s-6.5-4.2-9-8C1.3 9.2 3 6 6.2 6c1.9 0 3 1 5.8 3.6C14.8 7 15.9 6 17.8 6 21 6 22.7 9.2 21 12c-2.5 3.8-9 8-9 8z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (icon === "dumbbell") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M6.5 6.5v11M17.5 6.5v11"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4 9.5v5M20 9.5v5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M6.5 12h11" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20c0-8 6-14 16-14 0 10-6 14-16 14z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 20c4-6 8-8 12-9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
