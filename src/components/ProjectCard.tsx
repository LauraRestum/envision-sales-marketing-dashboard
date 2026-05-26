"use client";

import { useState } from "react";
import type { Project } from "@/types";
import { StatusBadge } from "./StatusBadge";
import { Monogram } from "./Monogram";

function microlinkThumbnail(url: string): string {
  const encoded = encodeURIComponent(url);
  return `https://api.microlink.io/?url=${encoded}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=1280&viewport.height=800&waitForTimeout=600`;
}

function daysBetween(iso: string): number {
  const then = new Date(iso + "T00:00:00").getTime();
  return Math.max(0, Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24)));
}

function formatRelative(iso: string): string {
  const days = daysBetween(iso);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.round(days / 7)}w ago`;
  if (days < 365) return `${Math.round(days / 30)}mo ago`;
  return `${Math.round(days / 365)}y ago`;
}

const AVATAR_COLORS = [
  { bg: "#003087", fg: "#FFFFFF" },
  { bg: "#4A90A4", fg: "#FFFFFF" },
  { bg: "#7CB342", fg: "#FFFFFF" },
  { bg: "#334155", fg: "#FFFFFF" },
  { bg: "#2C6C7F", fg: "#FFFFFF" },
  { bg: "#475569", fg: "#FFFFFF" },
];

function avatarFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function Avatar({ name, size = "sm" }: { name: string; size?: "xs" | "sm" }) {
  const c = avatarFor(name);
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const dims = size === "xs" ? "h-5 w-5 text-[0.625rem]" : "h-6 w-6 text-[0.6875rem]";
  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white ${dims}`}
      style={{ background: c.bg, color: c.fg }}
    >
      {initial}
    </span>
  );
}

const NOTE_VARIANTS: Record<NonNullable<Project["statusNoteVariant"]>, { bg: string; color: string; dot: string }> = {
  amber:  { bg: "rgba(180, 83, 9, 0.10)",  color: "#92400E", dot: "#B45309" },
  blue:   { bg: "var(--status-presented-bg-soft)", color: "var(--status-presented-text-soft)", dot: "var(--status-presented-bg)" },
  purple: { bg: "rgba(109, 40, 217, 0.10)", color: "#5B21B6", dot: "#7C3AED" },
  green:  { bg: "var(--status-ready-bg-soft)", color: "var(--status-ready-text-soft)", dot: "var(--status-ready-bg)" },
};

function StatusNoteChip({
  label,
  variant = "blue",
}: {
  label: string;
  variant?: NonNullable<Project["statusNoteVariant"]>;
}) {
  const v = NOTE_VARIANTS[variant];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[0.6875rem] font-semibold"
      style={{ background: v.bg, color: v.color }}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: v.dot }} />
      {label}
    </span>
  );
}

function AssetChip({ label, available }: { label: string; available: boolean }) {
  return (
    <span
      className={
        available
          ? "inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-tinted)] px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)]"
          : "inline-flex items-center gap-1 rounded-md border border-dashed border-[var(--color-border)] bg-transparent px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-text-muted)]"
      }
    >
      {available && (
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[var(--brand-green)]" />
      )}
      {label}
    </span>
  );
}

function ExternalIcon() {
  return (
    <svg className="h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
    </svg>
  );
}

export function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: (project: Project) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const liveUrl = project.assets.publishedApplication.url;
  const hasLive = Boolean(liveUrl);
  const daysSinceUpdate = daysBetween(project.lastUpdated);
  const stale = project.status === "Draft" && daysSinceUpdate > 14;

  const assignees = Array.isArray(project.assignee)
    ? project.assignee
    : project.assignee
    ? [project.assignee]
    : [];

  const statusNotes = project.statusNote
    ? Array.isArray(project.statusNote)
      ? project.statusNote
      : [project.statusNote]
    : [];

  const assets = [
    { label: "SOP", available: Boolean(project.assets.sop.url || project.assets.sop.downloadUrl) },
    { label: "Internal", available: Boolean(project.assets.internalBrief.url || project.assets.internalBrief.downloadUrl) },
    { label: "External", available: Boolean(project.assets.externalBrief.url || project.assets.externalBrief.downloadUrl) },
    { label: "HTML draft", available: Boolean(project.assets.draftedHtml.url || project.assets.draftedHtml.downloadUrl) },
  ];

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-all duration-[var(--duration-base)] hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-[var(--shadow-md)] cursor-pointer"
      onClick={() => onOpen(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(project);
        }
      }}
      aria-label={`Open ${project.projectName} details`}
    >
      {/* Header: monogram + status pill */}
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <Monogram seed={project.id} label={project.projectName} />
        <StatusBadge status={project.status} />
      </div>

      {/* Title + description */}
      <div className="px-4 pt-3">
        <h3 className="text-base font-semibold leading-snug text-[var(--color-text)]">
          {project.projectName}
        </h3>
        {project.description && (
          <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-snug text-[var(--color-text-secondary)]">
            {project.description}
          </p>
        )}
        {statusNotes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {statusNotes.map((note, i) => (
              <StatusNoteChip key={i} label={note} variant={project.statusNoteVariant} />
            ))}
          </div>
        )}
      </div>

      {/* Live link thumbnail */}
      <div className="mt-3 px-4">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-tinted)]">
          {hasLive && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={microlinkThumbnail(liveUrl!)}
              alt={`Live preview of ${project.projectName}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[var(--color-text-muted)]">
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.10em]">
                No live link yet
              </span>
            </div>
          )}
          {hasLive && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open ${project.projectName} live link in a new tab`}
              className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-[var(--brand-navy)]/90 px-2 py-1 text-[0.6875rem] font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity duration-[var(--duration-base)] group-hover:opacity-100 hover:bg-[var(--brand-navy)]"
            >
              <ExternalIcon />
              Open
            </a>
          )}
        </div>
      </div>

      {/* Metadata strip */}
      <div className="mt-3 flex items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-1.5">
          {assignees.length > 0 ? (
            <>
              <div className="flex -space-x-1.5">
                {assignees.slice(0, 3).map((a) => (
                  <Avatar key={a} name={a} />
                ))}
              </div>
              <span className="text-[0.75rem] font-semibold text-[var(--color-text-secondary)]">
                {assignees.length === 1 ? assignees[0] : `${assignees.length} assigned`}
              </span>
            </>
          ) : (
            <span className="text-[0.75rem] font-semibold text-[var(--color-text-muted)]">
              {project.owner}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[0.75rem] font-semibold text-[var(--color-text-secondary)]">
          {stale && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-tinted)] px-2 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)]"
              title={`In draft for ${daysSinceUpdate} days`}
            >
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--brand-slate-500)" }}
              />
              {daysSinceUpdate}d in draft
            </span>
          )}
          <span data-numeric="true" className="tabular-nums">
            {formatRelative(project.lastUpdated)}
          </span>
        </div>
      </div>

      {/* Asset chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-[var(--color-border)] bg-[var(--color-surface-tinted)]/60 px-4 py-3">
        {assets.map((a) => (
          <AssetChip key={a.label} label={a.label} available={a.available} />
        ))}
      </div>
    </article>
  );
}
