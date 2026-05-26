"use client";

export type SavedView = "all" | "mine" | "feedback" | "presentedQ";

const VIEW_LABELS: Record<SavedView, string> = {
  all: "All",
  mine: "My projects",
  feedback: "Awaiting feedback",
  presentedQ: "Presented this quarter",
};

interface SavedViewsProps {
  active: SavedView;
  onChange: (next: SavedView) => void;
  counts: Record<SavedView, number>;
}

export function SavedViews({ active, onChange, counts }: SavedViewsProps) {
  return (
    <div role="tablist" aria-label="Saved views" className="flex flex-wrap items-center gap-1.5">
      {(Object.keys(VIEW_LABELS) as SavedView[]).map((v) => {
        const isActive = active === v;
        return (
          <button
            key={v}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(v)}
            className={
              isActive
                ? "inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-navy)] bg-[var(--brand-navy)] px-3 py-1.5 text-[0.75rem] font-semibold text-white shadow-[var(--shadow-xs)] transition-colors duration-[var(--duration-base)] cursor-pointer"
                : "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-[0.75rem] font-semibold text-[var(--color-text-secondary)] transition-colors duration-[var(--duration-base)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)] cursor-pointer"
            }
          >
            {VIEW_LABELS[v]}
            <span
              data-numeric="true"
              className={
                isActive
                  ? "rounded-full bg-white/15 px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums"
                  : "rounded-full bg-[var(--color-surface-tinted)] px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums text-[var(--color-text-secondary)]"
              }
            >
              {counts[v]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
