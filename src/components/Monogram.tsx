/**
 * Colored monogram tile derived deterministically from project id.
 * Used as a logo fallback on cards and in the detail drawer.
 */

const PALETTE: { bg: string; fg: string }[] = [
  { bg: "linear-gradient(135deg, #003087 0%, #2E5BA6 100%)", fg: "#F8FAFC" },
  { bg: "linear-gradient(135deg, #4A90A4 0%, #6FA9BC 100%)", fg: "#FFFFFF" },
  { bg: "linear-gradient(135deg, #3D6817 0%, #7CB342 100%)", fg: "#FFFFFF" },
  { bg: "linear-gradient(135deg, #334155 0%, #64748B 100%)", fg: "#F8FAFC" },
  { bg: "linear-gradient(135deg, #002855 0%, #003087 100%)", fg: "#F8FAFC" },
  { bg: "linear-gradient(135deg, #2C6C7F 0%, #4A90A4 100%)", fg: "#FFFFFF" },
  { bg: "linear-gradient(135deg, #475569 0%, #94A3B8 100%)", fg: "#F8FAFC" },
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function initialsFor(name: string): string {
  const tokens = name
    .replace(/[:\-_]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return "•";
  if (tokens.length === 1) {
    const t = tokens[0];
    return (t[0] + (t[1] ?? "")).toUpperCase();
  }
  return (tokens[0][0] + tokens[1][0]).toUpperCase();
}

interface MonogramProps {
  seed: string;
  label: string;
  size?: "sm" | "md" | "lg";
}

export function Monogram({ seed, label, size = "md" }: MonogramProps) {
  const palette = PALETTE[hashString(seed) % PALETTE.length];
  const dims =
    size === "sm" ? "h-9 w-9 text-[0.7rem]" : size === "lg" ? "h-14 w-14 text-base" : "h-11 w-11 text-sm";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-[var(--radius-md)] font-semibold tracking-tight shadow-[var(--shadow-xs)] ${dims}`}
      style={{ background: palette.bg, color: palette.fg }}
    >
      {initialsFor(label)}
    </span>
  );
}
