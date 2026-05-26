"use client";

import type { ProjectStatus } from "@/types";

const statuses: Array<ProjectStatus | "All"> = [
  "All",
  "Draft",
  "In Progress",
  "Ready",
  "In Production",
  "Published",
  "Presented",
];

const dotColor: Record<ProjectStatus | "All", string> = {
  All: "var(--brand-navy)",
  Draft: "var(--status-draft-bg)",
  "In Progress": "var(--status-progress-bg)",
  Ready: "var(--status-ready-bg)",
  "In Production": "var(--status-production-bg)",
  Published: "var(--status-published-bg)",
  Presented: "var(--status-presented-bg)",
};

interface StatusFilterProps {
  active: ProjectStatus | "All";
  onChange: (status: ProjectStatus | "All") => void;
}

export function StatusFilter({ active, onChange }: StatusFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
      {statuses.map((s) => {
        const isActive = s === active;
        return (
          <button
            key={s}
            role="tab"
            aria-selected={isActive}
            aria-label={`Filter by ${s}`}
            onClick={() => onChange(s)}
            className={
              isActive
                ? "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-text)] bg-[var(--color-text)] px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.10em] text-white transition-colors duration-[var(--duration-base)] cursor-pointer"
                : "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.10em] text-[var(--color-text-secondary)] transition-colors duration-[var(--duration-base)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)] cursor-pointer"
            }
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: isActive ? "#ffffff" : dotColor[s] }}
              aria-hidden="true"
            />
            {s}
          </button>
        );
      })}
    </div>
  );
}
