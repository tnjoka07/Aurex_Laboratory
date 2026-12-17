import type { ReactNode } from "react";

export type IconName =
  | "target"
  | "shield"
  | "gear"
  | "globe"
  | "bars"
  | "atom"
  | "mountain"
  | "building"
  | "flask"
  | "check";

export function Icon({ name, size = 36 }: { name: IconName; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const shapes: Record<IconName, ReactNode> = {
    target: <><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="7" /><path d="M24 4v8M24 36v8M4 24h8M36 24h8" /></>,
    shield: <><path d="M24 4 39 10v11c0 10-6 18-15 23C15 39 9 31 9 21V10l15-6Z" /><path d="m17 24 5 5 10-12" /></>,
    gear: <><circle cx="24" cy="24" r="7" /><path d="m20 5-1 6-5 2-5-3-4 7 5 4v6l-5 4 4 7 6-3 5 2 1 6h8l1-6 5-2 5 3 4-7-5-4v-6l5-4-4-7-6 3-5-2-1-6h-8Z" /></>,
    globe: <><circle cx="24" cy="24" r="19" /><path d="M5 24h38M24 5c6 5 9 12 9 19s-3 14-9 19c-6-5-9-12-9-19s3-14 9-19ZM9 14h30M9 34h30" /></>,
    bars: <><path d="M7 34h34l-4 7H11l-4-7ZM12 16h12l-3 6H9l3-6Zm15-8h12l-3 6H24l3-6Z" /><path d="m8 31 8-10 8 10 8-10 8 10" /></>,
    atom: <><circle cx="24" cy="24" r="3" fill="currentColor" /><ellipse cx="24" cy="24" rx="19" ry="8" /><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(60 24 24)" /><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(120 24 24)" /></>,
    mountain: <><path d="m4 39 14-24 7 12 5-8 14 20H4Z" /><path d="m14 22 4 4 3-4M27 25l3 3 3-4" /></>,
    building: <><path d="M7 40h34M11 36h26M14 18v18M22 18v18M30 18v18M38 18v18M9 15h30L24 6 9 15Z" /></>,
    flask: <><path d="M18 5h12M21 5v14L9 39c-1 2 1 4 3 4h24c2 0 4-2 3-4L27 19V5" /><path d="M15 32h18" /></>,
    check: <><circle cx="24" cy="24" r="19" /><path d="m15 24 6 6 13-14" /></>,
  };

  return <svg {...props} aria-hidden="true">{shapes[name]}</svg>;
}
