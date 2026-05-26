"use client";

import { useState, useMemo } from "react";
import type { ProjectStatus } from "@/types";
import { projects } from "@/data/projects";
import { SearchBar } from "./SearchBar";
import { StatusFilter } from "./StatusFilter";
import { ProjectCard } from "./ProjectCard";

type SortKey = "name" | "updated";

function SortIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
    </svg>
  );
}

function ArchiveIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
  );
}

interface KpiTileProps {
  label: string;
  value: number;
  total?: number;
  tone: "primary" | "emerald" | "amber" | "violet";
  active: boolean;
  onClick: () => void;
  ariaLabel: string;
}

const TONE_STYLES: Record<
  KpiTileProps["tone"],
  {
    edge: string;
    activeBg: string;
    glow: string;
    textColor: string;
    dot: string;
    halo: string;
  }
> = {
  primary: {
    edge: "linear-gradient(135deg, var(--brand-navy) 0%, var(--brand-blue) 50%, var(--brand-bright-blue) 100%)",
    activeBg:
      "linear-gradient(135deg, rgba(0,48,135,0.10) 0%, rgba(65,182,230,0.10) 100%), rgba(255,255,255,0.92)",
    glow: "0 12px 36px -10px rgba(0, 48, 135, 0.45)",
    textColor: "var(--brand-blue)",
    dot: "var(--brand-blue)",
    halo: "rgba(0, 48, 135, 0.55)",
  },
  emerald: {
    edge: "linear-gradient(135deg, var(--brand-forest) 0%, var(--brand-green) 55%, var(--brand-bright-blue) 100%)",
    activeBg:
      "linear-gradient(135deg, rgba(120,190,33,0.14) 0%, rgba(65,182,230,0.10) 100%), rgba(255,255,255,0.92)",
    glow: "0 12px 36px -10px rgba(120, 190, 33, 0.45)",
    textColor: "var(--brand-forest)",
    dot: "var(--brand-green)",
    halo: "rgba(120, 190, 33, 0.6)",
  },
  amber: {
    edge: "linear-gradient(135deg, var(--brand-goldenrod) 0%, var(--brand-terracotta) 100%)",
    activeBg:
      "linear-gradient(135deg, rgba(255,184,28,0.18) 0%, rgba(234,115,61,0.10) 100%), rgba(255,255,255,0.92)",
    glow: "0 12px 36px -10px rgba(255, 184, 28, 0.55)",
    textColor: "#7a4a00",
    dot: "var(--brand-goldenrod)",
    halo: "rgba(255, 184, 28, 0.75)",
  },
  violet: {
    edge: "linear-gradient(135deg, var(--brand-violet) 0%, var(--brand-bright-blue) 100%)",
    activeBg:
      "linear-gradient(135deg, rgba(140,71,153,0.12) 0%, rgba(65,182,230,0.08) 100%), rgba(255,255,255,0.92)",
    glow: "0 12px 36px -10px rgba(140, 71, 153, 0.50)",
    textColor: "var(--brand-violet)",
    dot: "var(--brand-violet)",
    halo: "rgba(140, 71, 153, 0.55)",
  },
};

function KpiTile({ label, value, total, tone, active, onClick, ariaLabel }: KpiTileProps) {
  const t = TONE_STYLES[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      data-active={active ? "true" : "false"}
      className="kpi-neon group relative overflow-hidden px-4 py-3.5 text-left cursor-pointer"
      style={
        {
          "--kpi-edge": t.edge,
          "--kpi-active-bg": t.activeBg,
          "--kpi-glow": t.glow,
        } as React.CSSProperties
      }
    >
      <div className="relative z-[1] flex items-center gap-1.5">
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{
            background: t.dot,
            boxShadow: `0 0 10px ${t.halo}`,
          }}
          aria-hidden="true"
        />
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[var(--color-text-secondary)]">
          {label}
        </p>
      </div>
      <div className="relative z-[1] mt-2 flex items-baseline gap-1.5">
        <span
          data-numeric="true"
          className="text-3xl font-extrabold leading-none tracking-tight"
          style={{ color: t.textColor }}
        >
          {value}
        </span>
        {typeof total === "number" && (
          <span data-numeric="true" className="text-xs font-semibold text-[var(--color-text-muted)]">
            / {total}
          </span>
        )}
      </div>
    </button>
  );
}

function daysBetween(iso: string): number {
  const then = new Date(iso + "T00:00:00").getTime();
  return Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

export function Dashboard() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "All">("All");
  const [sortBy, setSortBy] = useState<SortKey>("updated");
  const [archivedOpen, setArchivedOpen] = useState(false);

  const { active, archived } = useMemo(() => {
    const q = query.toLowerCase().trim();

    const matches = (p: (typeof projects)[number]) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (q && !p.projectName.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      return true;
    };

    const sortFn = (a: (typeof projects)[number], b: (typeof projects)[number]) => {
      if (sortBy === "name") return a.projectName.localeCompare(b.projectName);
      return b.lastUpdated.localeCompare(a.lastUpdated);
    };

    const active = projects.filter((p) => !p.archived && matches(p)).sort(sortFn);
    const archived = projects.filter((p) => p.archived && matches(p)).sort(sortFn);

    return { active, archived };
  }, [query, statusFilter, sortBy]);

  const totalShowing = active.length + archived.length;

  const kpis = useMemo(() => {
    const activeProjects = projects.filter((p) => !p.archived);
    const ready = activeProjects.filter((p) => p.status === "Ready").length;
    const inProgress = activeProjects.filter((p) => p.status === "In Progress").length;
    const recent = activeProjects.filter((p) => daysBetween(p.lastUpdated) <= 30).length;
    return {
      total: activeProjects.length,
      ready,
      inProgress,
      recent,
    };
  }, []);

  const toggleStatus = (s: ProjectStatus) => {
    setStatusFilter((current) => (current === s ? "All" : s));
  };

  return (
    <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* ── Section eyebrow: pipeline ───────────────────────── */}
      <div className="mb-3 flex items-center gap-2.5 animate-rise-in">
        <span className="spectrum-bar" aria-hidden="true" />
        <p className="eyebrow">Pipeline at a glance</p>
      </div>

      {/* ── KPI insight strip ────────────────────────────────── */}
      <section
        aria-label="Project pipeline overview"
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 animate-rise-in"
      >
        <KpiTile
          label="Active"
          value={kpis.total}
          tone="primary"
          active={statusFilter === "All"}
          onClick={() => setStatusFilter("All")}
          ariaLabel={`${kpis.total} active projects. Show all.`}
        />
        <KpiTile
          label="In progress"
          value={kpis.inProgress}
          total={kpis.total}
          tone="amber"
          active={statusFilter === "In Progress"}
          onClick={() => toggleStatus("In Progress")}
          ariaLabel={`${kpis.inProgress} in progress. Filter.`}
        />
        <KpiTile
          label="Ready"
          value={kpis.ready}
          total={kpis.total}
          tone="emerald"
          active={statusFilter === "Ready"}
          onClick={() => toggleStatus("Ready")}
          ariaLabel={`${kpis.ready} ready. Filter.`}
        />
        <KpiTile
          label="Updated 30d"
          value={kpis.recent}
          total={kpis.total}
          tone="violet"
          active={false}
          onClick={() => setSortBy("updated")}
          ariaLabel={`${kpis.recent} updated in the last 30 days. Sort by newest.`}
        />
      </section>

      <hr className="spectrum-divider mb-6" aria-hidden="true" />

      {/* ── Section eyebrow: projects ───────────────────────── */}
      <div className="mb-3 flex items-center gap-2.5">
        <span className="spectrum-bar" aria-hidden="true" />
        <p className="eyebrow">Projects</p>
      </div>

      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 max-w-md">
          <SearchBar value={query} onChange={setQuery} />
        </div>

        <button
          type="button"
          onClick={() => setSortBy((s) => (s === "updated" ? "name" : "updated"))}
          className="inline-flex items-center gap-1.5 self-start rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)] transition-all duration-[var(--duration-base)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)] cursor-pointer"
          aria-label={`Sort by ${sortBy === "updated" ? "name" : "last updated"}`}
        >
          <SortIcon />
          {sortBy === "updated" ? "Newest first" : "A \u2013 Z"}
        </button>
      </div>

      {/* ── Status filter ──────────────────────────────────── */}
      <div className="mt-4">
        <StatusFilter active={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* ── Active project list ─────────────────────────────── */}
      {active.length > 0 ? (
        <ul role="list" aria-label="Active projects" className="mt-6 flex flex-col gap-4">
          {active.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <div
          className="mt-6 flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] py-16 text-center"
          role="status"
          aria-live="polite"
        >
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full"
            style={{ background: "rgba(0, 48, 135, 0.08)" }}
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="var(--brand-blue)"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
          </div>
          <p className="mt-3 text-sm font-bold uppercase tracking-[0.15em] text-[var(--color-text)]">
            Nothing here yet
          </p>
          <p className="mt-1.5 max-w-sm text-sm text-[var(--color-text-secondary)]">
            Adjust your search or filters to find the project you&rsquo;re looking for.
          </p>
        </div>
      )}

      {/* ── Archived folder ─────────────────────────────────── */}
      {archived.length > 0 && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setArchivedOpen((prev) => !prev)}
            className="flex w-full items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-left text-sm font-bold uppercase tracking-[0.15em] text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)] transition-all duration-[var(--duration-base)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)] cursor-pointer"
            aria-expanded={archivedOpen}
            aria-controls="archived-list"
          >
            <ArchiveIcon />
            <span className="flex-1">Archived</span>
            <span data-numeric="true" className="rounded-full bg-[var(--color-bg)] px-2 py-0.5 text-xs font-bold text-[var(--color-text-secondary)]">
              {archived.length}
            </span>
            <svg
              className={`h-4 w-4 transition-transform duration-[var(--duration-base)] ${archivedOpen ? "rotate-180" : ""}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          <div
            id="archived-list"
            className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ${
              archivedOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden">
              <ul role="list" aria-label="Archived projects" className="flex flex-col gap-4 pt-4">
                {archived.map((project) => (
                  <li key={project.id}>
                    <ProjectCard project={project} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ── Result count ───────────────────────────────────── */}
      {totalShowing > 0 && (
        <p className="mt-4 text-xs text-[var(--color-text-muted)]">
          Showing <span data-numeric="true" className="font-semibold text-[var(--color-text-secondary)]">{totalShowing}</span> of <span data-numeric="true">{projects.length}</span> project{projects.length !== 1 ? "s" : ""}
        </p>
      )}
    </main>
  );
}
