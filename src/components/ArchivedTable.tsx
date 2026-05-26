"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types";
import { StatusBadge } from "./StatusBadge";

type SortKey = "name" | "status" | "assignee" | "updated";
type SortDir = "asc" | "desc";

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function ExternalIcon() {
  return (
    <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
    </svg>
  );
}

function SortArrow({ dir }: { dir: SortDir | null }) {
  if (dir === null) {
    return (
      <span aria-hidden="true" className="ml-1 inline-block h-3 w-3 text-[var(--color-text-muted)]/40">
        <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4M8 15l4 4 4-4" />
        </svg>
      </span>
    );
  }
  return (
    <svg className="ml-1 inline-block h-3 w-3 text-[var(--brand-navy)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
      {dir === "asc" ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="m18 15-6-6-6 6" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
      )}
    </svg>
  );
}

interface ArchivedTableProps {
  projects: Project[];
  onOpen: (p: Project) => void;
}

export function ArchivedTable({ projects, onOpen }: ArchivedTableProps) {
  const [open, setOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(() => {
    const arr = [...projects];
    const dir = sortDir === "asc" ? 1 : -1;
    arr.sort((a, b) => {
      let av = "";
      let bv = "";
      switch (sortKey) {
        case "name":
          av = a.projectName;
          bv = b.projectName;
          break;
        case "status":
          av = a.status;
          bv = b.status;
          break;
        case "assignee": {
          const aa = Array.isArray(a.assignee) ? a.assignee.join(",") : a.assignee ?? a.owner;
          const bb = Array.isArray(b.assignee) ? b.assignee.join(",") : b.assignee ?? b.owner;
          av = aa;
          bv = bb;
          break;
        }
        case "updated":
          av = a.lastUpdated;
          bv = b.lastUpdated;
          break;
      }
      return av.localeCompare(bv) * dir;
    });
    return arr;
  }, [projects, sortKey, sortDir]);

  if (projects.length === 0) return null;

  const headerBtn = (label: string, key: SortKey, alignRight = false) => {
    const isSorted = sortKey === key;
    const dir: SortDir | null = isSorted ? sortDir : null;
    return (
      <button
        type="button"
        onClick={() => {
          if (isSorted) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
          else {
            setSortKey(key);
            setSortDir("desc");
          }
        }}
        className={`label inline-flex items-center text-[var(--color-text-secondary)] hover:text-[var(--color-text)] cursor-pointer ${alignRight ? "justify-end" : ""}`}
      >
        {label}
        <SortArrow dir={dir} />
      </button>
    );
  };

  return (
    <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-4 py-3 text-left cursor-pointer"
        aria-expanded={open}
        aria-controls="archived-table-body"
      >
        <svg className="h-4 w-4 text-[var(--color-text-secondary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
        </svg>
        <span className="label text-[var(--color-text-secondary)]">Archived</span>
        <span
          data-numeric="true"
          className="rounded-full bg-[var(--color-surface-tinted)] px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums text-[var(--color-text-secondary)]"
        >
          {projects.length}
        </span>
        <span className="flex-1" />
        <svg
          className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform duration-[var(--duration-base)] ${open ? "rotate-180" : ""}`}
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
        id="archived-table-body"
        className={`grid transition-[grid-template-rows] duration-[var(--duration-slow)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[var(--color-border)]">
            {/* Header */}
            <div className="hidden grid-cols-[1.6fr_0.8fr_1fr_0.6fr_0.4fr] items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-tinted)] px-4 py-2 sm:grid">
              <div>{headerBtn("Project", "name")}</div>
              <div>{headerBtn("Status", "status")}</div>
              <div>{headerBtn("Assignee", "assignee")}</div>
              <div className="text-right">{headerBtn("Updated", "updated", true)}</div>
              <div className="text-right">
                <span className="label text-[var(--color-text-secondary)]">Live</span>
              </div>
            </div>

            {/* Rows */}
            <ul role="list" className="divide-y divide-[var(--color-border)]">
              {sorted.map((p) => {
                const live = p.assets.publishedApplication.url;
                const assignees = Array.isArray(p.assignee)
                  ? p.assignee.join(", ")
                  : p.assignee ?? p.owner;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(p)}
                      className="grid w-full grid-cols-[1.6fr_0.8fr_1fr_0.6fr_0.4fr] items-center gap-3 px-4 py-2.5 text-left transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-surface-tinted)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[0.8125rem] font-semibold text-[var(--color-text)]">
                          {p.projectName}
                        </p>
                        <p className="truncate text-[0.6875rem] text-[var(--color-text-muted)] sm:hidden">
                          {assignees} · {formatDate(p.lastUpdated)}
                        </p>
                      </div>
                      <div className="hidden sm:block">
                        <StatusBadge status={p.status} variant="soft" />
                      </div>
                      <div className="hidden truncate text-[0.75rem] font-semibold text-[var(--color-text-secondary)] sm:block">
                        {assignees}
                      </div>
                      <div className="hidden text-right text-[0.75rem] font-semibold tabular-nums text-[var(--color-text-secondary)] sm:block" data-numeric="true">
                        {formatDate(p.lastUpdated)}
                      </div>
                      <div className="hidden text-right sm:block">
                        {live ? (
                          <a
                            href={live}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[var(--brand-blue)] hover:text-[var(--brand-navy)]"
                            aria-label={`Open ${p.projectName} live link in a new tab`}
                          >
                            <ExternalIcon />
                          </a>
                        ) : (
                          <span className="text-[var(--color-text-muted)]" aria-hidden="true">
                            –
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
