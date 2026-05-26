import type { ProjectStatus } from "@/types";

const fillStyles: Record<ProjectStatus, { bg: string }> = {
  Draft: { bg: "var(--status-draft-bg)" },
  "In Progress": { bg: "var(--status-progress-bg)" },
  Ready: { bg: "var(--status-ready-bg)" },
  "In Production": { bg: "var(--status-production-bg)" },
  Published: { bg: "var(--status-published-bg)" },
  Presented: { bg: "var(--status-presented-bg)" },
};

const softStyles: Record<ProjectStatus, { bg: string; color: string }> = {
  Draft: { bg: "var(--status-draft-bg-soft)", color: "var(--status-draft-text-soft)" },
  "In Progress": { bg: "var(--status-progress-bg-soft)", color: "var(--status-progress-text-soft)" },
  Ready: { bg: "var(--status-ready-bg-soft)", color: "var(--status-ready-text-soft)" },
  "In Production": { bg: "var(--status-production-bg-soft)", color: "var(--status-production-text-soft)" },
  Published: { bg: "var(--status-published-bg-soft)", color: "var(--status-published-text-soft)" },
  Presented: { bg: "var(--status-presented-bg-soft)", color: "var(--status-presented-text-soft)" },
};

interface StatusBadgeProps {
  status: ProjectStatus;
  variant?: "filled" | "soft";
}

export function StatusBadge({ status, variant = "filled" }: StatusBadgeProps) {
  if (variant === "soft") {
    const s = softStyles[status];
    return (
      <span
        className="status-pill"
        style={{ background: s.bg, color: s.color }}
      >
        <span className="sr-only">Status: </span>
        {status}
      </span>
    );
  }

  const s = fillStyles[status];
  return (
    <span className="status-pill" style={{ background: s.bg }}>
      <span className="sr-only">Status: </span>
      {status}
    </span>
  );
}
