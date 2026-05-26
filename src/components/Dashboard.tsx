"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Project, ProjectStatus } from "@/types";
import { projects } from "@/data/projects";
import { appConfig } from "@/data/config";
import { Header } from "./Header";
import { PipelineStrip, type PipelineFilter } from "./PipelineStrip";
import { YtdStrip } from "./YtdStrip";
import { SavedViews, type SavedView } from "./SavedViews";
import { StatusFilter } from "./StatusFilter";
import { ProjectCard } from "./ProjectCard";
import { ArchivedTable } from "./ArchivedTable";
import { DetailDrawer } from "./DetailDrawer";

function quarterStart(date: Date): Date {
  const q = Math.floor(date.getMonth() / 3);
  return new Date(date.getFullYear(), q * 3, 1);
}

function isInCurrentQuarter(iso: string): boolean {
  const d = new Date(iso + "T00:00:00");
  const start = quarterStart(new Date());
  return d >= start;
}

function isAssignedTo(p: Project, user: string): boolean {
  if (!p.assignee) return false;
  if (Array.isArray(p.assignee)) return p.assignee.includes(user);
  return p.assignee === user;
}

function matchesSavedView(p: Project, view: SavedView): boolean {
  switch (view) {
    case "all":
      return true;
    case "mine":
      return isAssignedTo(p, appConfig.currentUser);
    case "feedback":
      return p.status === "In Progress" || p.status === "Draft";
    case "presentedQ":
      return p.status === "Presented" && isInCurrentQuarter(p.lastUpdated);
  }
}

function matchesPipeline(p: Project, filter: PipelineFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Archived") return Boolean(p.archived);
  return p.status === filter;
}

function matchesStatus(p: Project, status: ProjectStatus | "All"): boolean {
  if (status === "All") return true;
  return p.status === status;
}

function matchesQuery(p: Project, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    p.projectName.toLowerCase().includes(needle) ||
    p.description.toLowerCase().includes(needle) ||
    (p.owner ?? "").toLowerCase().includes(needle) ||
    (Array.isArray(p.assignee)
      ? p.assignee.some((a) => a.toLowerCase().includes(needle))
      : (p.assignee ?? "").toLowerCase().includes(needle))
  );
}

export function Dashboard() {
  const [query, setQuery] = useState("");
  const [savedView, setSavedView] = useState<SavedView>("all");
  const [pipelineFilter, setPipelineFilter] = useState<PipelineFilter>("All");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "All">("All");
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K to focus search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Pipeline counts ignore the pipeline filter itself (so the strip stays informative)
  const pipelineCounts = useMemo(() => {
    const visible = projects.filter(
      (p) =>
        matchesSavedView(p, savedView) &&
        matchesStatus(p, statusFilter) &&
        matchesQuery(p, query)
    );
    const active = visible.filter((p) => !p.archived);
    return {
      draft: active.filter((p) => p.status === "Draft").length,
      inProgress: active.filter((p) => p.status === "In Progress").length,
      ready: active.filter((p) => p.status === "Ready").length,
      inProduction: active.filter((p) => p.status === "In Production").length,
      presented: active.filter((p) => p.status === "Presented").length,
      archived: visible.filter((p) => p.archived).length,
    };
  }, [query, statusFilter, savedView]);

  const totalActive = useMemo(
    () =>
      projects.filter(
        (p) =>
          !p.archived &&
          matchesSavedView(p, savedView) &&
          matchesStatus(p, statusFilter) &&
          matchesQuery(p, query)
      ).length,
    [query, statusFilter, savedView]
  );

  // Saved view counts (ignore other filters so the badges represent the view definitions)
  const savedViewCounts = useMemo(() => {
    return {
      all: projects.length,
      mine: projects.filter((p) => matchesSavedView(p, "mine")).length,
      feedback: projects.filter((p) => matchesSavedView(p, "feedback")).length,
      presentedQ: projects.filter((p) => matchesSavedView(p, "presentedQ")).length,
    };
  }, []);

  // Apply all filters together
  const { active, archived } = useMemo(() => {
    const matched = projects.filter(
      (p) =>
        matchesSavedView(p, savedView) &&
        matchesPipeline(p, pipelineFilter) &&
        matchesStatus(p, statusFilter) &&
        matchesQuery(p, query)
    );
    const sortByUpdated = (a: Project, b: Project) => b.lastUpdated.localeCompare(a.lastUpdated);
    return {
      active: matched.filter((p) => !p.archived).sort(sortByUpdated),
      archived: matched.filter((p) => p.archived).sort(sortByUpdated),
    };
  }, [query, savedView, pipelineFilter, statusFilter]);

  return (
    <>
      <Header ref={searchRef} query={query} onQueryChange={setQuery} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {/* Year-to-date deliverables */}
        <div className="animate-rise-in">
          <YtdStrip projects={projects} />
        </div>

        {/* Pipeline metrics strip */}
        <div className="mt-5 animate-rise-in">
          <PipelineStrip
            active={pipelineFilter}
            onChange={setPipelineFilter}
            total={totalActive}
            counts={pipelineCounts}
          />
        </div>

        {/* Saved views + status filters */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SavedViews active={savedView} onChange={setSavedView} counts={savedViewCounts} />
          <StatusFilter active={statusFilter} onChange={setStatusFilter} />
        </div>

        {/* Active projects section */}
        <section aria-labelledby="active-heading" className="mt-6">
          <div className="mb-3 flex items-end justify-between gap-2">
            <h2
              id="active-heading"
              className="text-[0.875rem] font-semibold text-[var(--color-text)]"
            >
              Active projects
              <span
                data-numeric="true"
                className="ml-2 rounded-full bg-[var(--color-surface-tinted)] px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums text-[var(--color-text-secondary)]"
              >
                {active.length}
              </span>
            </h2>
          </div>

          {active.length > 0 ? (
            <ul
              role="list"
              aria-label="Active projects"
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {active.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} onOpen={setOpenProject} />
                </li>
              ))}
            </ul>
          ) : (
            <div
              className="flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] py-14 text-center"
              role="status"
              aria-live="polite"
            >
              <p className="label text-[var(--color-text-secondary)]">No active projects match</p>
              <p className="mt-2 max-w-sm text-[0.8125rem] text-[var(--color-text-secondary)]">
                Clear a filter or change the saved view to see more.
              </p>
            </div>
          )}
        </section>

        {/* Archived section */}
        <section aria-labelledby="archived-heading" className="mt-8">
          <h2 id="archived-heading" className="sr-only">
            Archived projects
          </h2>
          <ArchivedTable projects={archived} onOpen={setOpenProject} />
        </section>
      </main>

      <DetailDrawer project={openProject} onClose={() => setOpenProject(null)} />
    </>
  );
}
