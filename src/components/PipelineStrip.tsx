"use client";

import type { CSSProperties } from "react";
import type { ProjectStatus } from "@/types";

export type PipelineFilter = ProjectStatus | "All" | "Archived";

interface StageDef {
  key: PipelineFilter;
  label: string;
  count: number;
  accent: string;
}

interface PipelineStripProps {
  active: PipelineFilter;
  onChange: (next: PipelineFilter) => void;
  total: number;
  counts: {
    draft: number;
    inProgress: number;
    ready: number;
    inProduction: number;
    presented: number;
    archived: number;
  };
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      className="hidden h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] sm:block"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  );
}

export function PipelineStrip({ active, onChange, total, counts }: PipelineStripProps) {
  const denominator = Math.max(1, total + counts.archived);

  const stages: StageDef[] = [
    { key: "Draft", label: "Draft", count: counts.draft, accent: "var(--status-draft-bg)" },
    { key: "In Progress", label: "In Progress", count: counts.inProgress, accent: "var(--status-progress-bg)" },
    { key: "Ready", label: "Ready", count: counts.ready, accent: "var(--status-ready-bg)" },
    { key: "In Production", label: "In Production", count: counts.inProduction, accent: "var(--status-production-bg)" },
    { key: "Presented", label: "Presented", count: counts.presented, accent: "var(--status-presented-bg)" },
    { key: "Archived", label: "Archived", count: counts.archived, accent: "var(--brand-slate)" },
  ];

  return (
    <section
      aria-label="Project pipeline"
      className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-wrap items-stretch gap-y-3 px-4 py-4 sm:flex-nowrap sm:gap-0 sm:px-2 sm:py-3">
        {stages.map((stage, idx) => {
          const isActive = active === stage.key;
          const pct = Math.round((stage.count / denominator) * 100);

          const tileStyle: CSSProperties = {
            ["--stage-accent" as string]: stage.accent,
          };

          return (
            <div key={stage.key} className="flex w-1/2 items-stretch sm:w-auto sm:flex-1">
              <button
                type="button"
                onClick={() => onChange(isActive ? "All" : stage.key)}
                aria-pressed={isActive}
                style={tileStyle}
                className={`group flex w-full flex-col gap-2 rounded-[var(--radius-md)] px-3 py-2.5 text-left transition-colors duration-[var(--duration-base)] cursor-pointer ${
                  isActive ? "bg-[var(--color-surface-tinted)]" : "hover:bg-[var(--color-surface-tinted)]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: "var(--stage-accent)" }}
                  />
                  <span className="label text-[var(--color-text-secondary)]">{stage.label}</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span data-numeric="true" className="text-2xl font-semibold leading-none text-[var(--color-text)]">
                    {stage.count}
                  </span>
                  <span data-numeric="true" className="text-[0.7rem] font-semibold text-[var(--color-text-muted)]">
                    / {denominator}
                  </span>
                </div>
                <div
                  className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-surface-tinted)]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-[var(--duration-slow)]"
                    style={{
                      width: `${Math.max(pct, stage.count > 0 ? 4 : 0)}%`,
                      background: "var(--stage-accent)",
                    }}
                  />
                </div>
              </button>
              {idx < stages.length - 1 && (
                <div className="hidden items-center px-1 sm:flex">
                  <Chevron />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Total row */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-tinted)] px-4 py-2.5 rounded-b-[var(--radius-xl)]">
        <p className="label text-[var(--color-text-secondary)]">Pipeline total</p>
        <p data-numeric="true" className="text-xs font-semibold text-[var(--color-text-secondary)]">
          <span className="font-semibold text-[var(--color-text)]">{total}</span> active
          <span className="mx-1 text-[var(--color-text-muted)]">·</span>
          {counts.archived} archived
        </p>
      </div>
    </section>
  );
}
