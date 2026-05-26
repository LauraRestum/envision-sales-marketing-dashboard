"use client";

import type { Project } from "@/types";

const DELIVERED_STATUSES = new Set(["Presented", "Published"]);

interface YtdStripProps {
  projects: readonly Project[];
}

interface MonthBucket {
  key: string;
  label: string;
  count: number;
}

function monthLabel(idx: number): string {
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][idx];
}

export function YtdStrip({ projects }: YtdStripProps) {
  const now = new Date();
  const year = now.getFullYear();
  const monthIdx = now.getMonth(); // 0-based

  const delivered = projects.filter(
    (p) => DELIVERED_STATUSES.has(p.status) && p.lastUpdated.startsWith(`${year}`)
  );

  // Build month buckets Jan..current month
  const buckets: MonthBucket[] = [];
  for (let i = 0; i <= monthIdx; i++) {
    const key = `${year}-${String(i + 1).padStart(2, "0")}`;
    buckets.push({
      key,
      label: monthLabel(i),
      count: delivered.filter((p) => p.lastUpdated.startsWith(key)).length,
    });
  }

  const peak = Math.max(1, ...buckets.map((b) => b.count));
  const total = delivered.length;
  const presented = delivered.filter((p) => p.status === "Presented").length;
  const published = delivered.filter((p) => p.status === "Published").length;
  const avgPerMonth = total / Math.max(1, buckets.length);

  return (
    <section
      aria-label={`Deliverables year to date ${year}`}
      className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="grid gap-4 px-4 py-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-6 sm:px-5">
        {/* Headline + total */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div>
            <p className="label text-[var(--color-text-secondary)]">
              Deliverables · YTD {year}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                data-numeric="true"
                className="text-[2rem] font-semibold leading-none tracking-tight tabular-nums text-[var(--color-text)]"
              >
                {total}
              </span>
              <span data-numeric="true" className="text-[0.75rem] font-semibold text-[var(--color-text-muted)]">
                presented or published
              </span>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--brand-blue)" }}
                />
                <span data-numeric="true" className="tabular-nums">{presented}</span> presented
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--brand-navy)" }}
                />
                <span data-numeric="true" className="tabular-nums">{published}</span> published
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--brand-green)" }}
                />
                <span data-numeric="true" className="tabular-nums">{avgPerMonth.toFixed(1)}</span> avg / month
              </span>
            </p>
          </div>
        </div>

        {/* Sparkline-style month bars */}
        <div className="flex h-20 items-end gap-1 sm:gap-1.5">
          {buckets.map((b, i) => {
            const heightPct = b.count === 0 ? 4 : Math.max(8, Math.round((b.count / peak) * 100));
            const isLast = i === buckets.length - 1;
            return (
              <div key={b.key} className="flex flex-1 min-w-0 flex-col items-center gap-1">
                <span
                  aria-hidden="true"
                  data-numeric="true"
                  className={`text-[0.625rem] font-semibold tabular-nums ${
                    b.count > 0 ? "text-[var(--color-text)]" : "text-transparent"
                  }`}
                >
                  {b.count}
                </span>
                <div
                  className="relative w-full overflow-hidden rounded-sm"
                  style={{
                    height: `${heightPct}%`,
                    background: isLast
                      ? "linear-gradient(180deg, var(--brand-blue) 0%, var(--brand-navy) 100%)"
                      : b.count > 0
                      ? "var(--brand-navy-soft)"
                      : "var(--color-border)",
                  }}
                  title={`${b.label}: ${b.count} delivered`}
                  role="img"
                  aria-label={`${b.label}: ${b.count} delivered`}
                />
                <span className="text-[0.625rem] font-semibold uppercase tracking-[0.10em] text-[var(--color-text-muted)]">
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
