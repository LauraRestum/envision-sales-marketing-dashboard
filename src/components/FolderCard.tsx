"use client";

import { useState } from "react";
import type { Project } from "@/types";
import { ProjectCard } from "./ProjectCard";
import { StatusBadge } from "./StatusBadge";

function FolderIcon() {
  return (
    <svg
      className="h-5 w-5 text-[var(--brand-navy)]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"
      />
    </svg>
  );
}

interface FolderCardProps {
  name: string;
  projects: Project[];
  onOpen: (p: Project) => void;
}

export function FolderCard({ name, projects, onOpen }: FolderCardProps) {
  // Collapsed by default to keep the board tidy.
  const [open, setOpen] = useState(false);
  const bodyId = `folder-${name.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left cursor-pointer"
        aria-expanded={open}
        aria-controls={bodyId}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-tinted)]">
          <FolderIcon />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-base font-semibold text-[var(--color-text)]">
              {name}
            </span>
            <span
              data-numeric="true"
              className="rounded-full bg-[var(--color-surface-tinted)] px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums text-[var(--color-text-secondary)]"
            >
              {projects.length}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[0.75rem] text-[var(--color-text-secondary)]">
            {projects.map((p) => p.projectName).join(" · ")}
          </span>
        </span>

        {/* Compact status preview (hidden on small screens) */}
        <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
          {projects.map((p) => (
            <StatusBadge key={p.id} status={p.status} variant="soft" />
          ))}
        </span>

        <svg
          className={`h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform duration-[var(--duration-base)] ${
            open ? "rotate-180" : ""
          }`}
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
        id={bodyId}
        className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ul
            role="list"
            aria-label={`${name} decks`}
            className="grid grid-cols-1 gap-4 border-t border-[var(--color-border)] bg-[var(--color-surface-tinted)]/40 p-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
