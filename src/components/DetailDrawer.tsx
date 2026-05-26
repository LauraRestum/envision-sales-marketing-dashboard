"use client";

import { useEffect, useState } from "react";
import type { Asset, AssetKey, Project } from "@/types";
import { appConfig } from "@/data/config";
import { StatusBadge } from "./StatusBadge";
import { Monogram } from "./Monogram";

const ASSET_ORDER: AssetKey[] = [
  "sop",
  "internalBrief",
  "externalBrief",
  "draftedHtml",
];

function microlinkThumbnail(url: string): string {
  const encoded = encodeURIComponent(url);
  return `https://api.microlink.io/?url=${encoded}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=1440&viewport.height=900&waitForTimeout=600`;
}

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function buildFeedbackMailto(projectName: string, liveUrl?: string): string {
  const subject = encodeURIComponent(`Feedback on ${projectName}`);
  const linkLine = liveUrl ? `\n\nLink:\n${liveUrl}` : "";
  const body = encodeURIComponent(`I am giving feedback on ${projectName}.${linkLine}\n\nFeedback:\n`);
  return `mailto:${appConfig.feedbackEmail}?subject=${subject}&body=${body}`;
}

function CloseIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

interface AssetItemProps {
  label: string;
  asset: Asset;
  projectName: string;
}

function AssetItem({ label, asset, projectName }: AssetItemProps) {
  const available = Boolean(asset.url) || Boolean(asset.downloadUrl);
  return (
    <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-[0.8125rem] font-semibold text-[var(--color-text)]">{label}</p>
        <p className="truncate text-[0.6875rem] text-[var(--color-text-muted)]">
          {available ? asset.description : "Not yet added"}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {asset.url && (
          <a
            href={asset.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2 py-1 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)]"
            aria-label={`Open ${label} for ${projectName} in a new tab`}
          >
            <ExternalIcon />
            Open
          </a>
        )}
        {asset.downloadUrl && (
          <a
            href={asset.downloadUrl}
            download
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2 py-1 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)]"
            aria-label={`Download ${label} for ${projectName}`}
          >
            <DownloadIcon />
            Download
          </a>
        )}
      </div>
    </div>
  );
}

interface DetailDrawerProps {
  project: Project | null;
  onClose: () => void;
}

export function DetailDrawer({ project, onClose }: DetailDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setCopied(false);
    setImgFailed(false);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project) return null;

  const liveUrl = project.assets.publishedApplication.url;
  const hasLive = Boolean(liveUrl);
  const assignees = Array.isArray(project.assignee)
    ? project.assignee
    : project.assignee
    ? [project.assignee]
    : [];

  const noteEntries: { label: string; type: "update" | "status" | "extra" }[] = [];
  if (project.statusNote) {
    const arr = Array.isArray(project.statusNote) ? project.statusNote : [project.statusNote];
    arr.forEach((n) => noteEntries.push({ label: n, type: "status" }));
  }
  if (project.updateNote) noteEntries.push({ label: project.updateNote, type: "update" });
  if (project.extraNote) noteEntries.push({ label: project.extraNote, type: "extra" });
  noteEntries.push({
    label: `Last updated ${formatDate(project.lastUpdated)}`,
    type: "update",
  });

  const handleCopyLink = async () => {
    if (!liveUrl) return;
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${project.projectName} details`}>
      <div
        className="animate-overlay-in absolute inset-0 bg-[rgba(15,23,42,0.45)] backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="animate-drawer-in absolute right-0 top-0 flex h-full w-full flex-col bg-[var(--color-bg)] shadow-[var(--shadow-xl)] sm:w-[480px]"
      >
        {/* Dark navy header */}
        <header
          className="flex items-start gap-3 px-5 py-4"
          style={{ background: "var(--brand-navy)", color: "var(--color-text-on-dark)" }}
        >
          <Monogram seed={project.id} label={project.projectName} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <StatusBadge status={project.status} />
            </div>
            <h2 className="mt-1.5 text-lg font-semibold leading-tight text-white">
              {project.projectName}
            </h2>
            <p className="mt-0.5 text-[0.75rem] text-white/70">
              {assignees.length > 0 ? assignees.join(", ") : project.owner}
              <span className="mx-1.5 text-white/40">·</span>
              <span data-numeric="true">{formatDate(project.lastUpdated)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-on-color="true"
            className="rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close detail panel"
          >
            <CloseIcon />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Live preview */}
          <div className="px-5 pt-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-tinted)]">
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
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[var(--color-text-muted)]">
                  <p className="label">No live link yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Primary actions */}
          <div className="grid grid-cols-[1fr_auto] gap-2 px-5 pt-3">
            {hasLive ? (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-on-color="true"
                className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--brand-navy)] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--brand-navy-deep)] cursor-pointer"
              >
                <ExternalIcon />
                Open live link
              </a>
            ) : (
              <div className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm font-semibold text-[var(--color-text-muted)]">
                Live link not yet available
              </div>
            )}
            <button
              type="button"
              onClick={handleCopyLink}
              disabled={!hasLive}
              className="inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-border-hover)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              aria-label={copied ? "Link copied" : "Copy live link"}
            >
              {copied ? (
                <>
                  <CheckIcon />
                  Copied
                </>
              ) : (
                <>
                  <LinkIcon />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Activity timeline */}
          <section className="px-5 pt-6" aria-label="Activity">
            <h3 className="label mb-3 text-[var(--color-text-secondary)]">Activity</h3>
            <ol className="relative ml-3 space-y-3.5 border-l border-[var(--color-border)] pl-4">
              {noteEntries.map((entry, i) => (
                <li key={i} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.40rem] top-1 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]"
                  >
                    {entry.type === "status" ? <NoteIcon /> : <ClockIcon />}
                  </span>
                  <p className="text-[0.8125rem] font-semibold text-[var(--color-text)]">
                    {entry.label}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Assets */}
          <section className="px-5 pt-6 pb-3" aria-label="Assets">
            <h3 className="label mb-3 text-[var(--color-text-secondary)]">Assets</h3>
            <div className="flex flex-col gap-2">
              {ASSET_ORDER.map((key) => {
                const labelMap: Record<AssetKey, string> = {
                  sop: "SOP",
                  internalBrief: "Internal brief",
                  externalBrief: "External brief",
                  draftedHtml: "Drafted HTML",
                  publishedApplication: "Published application",
                };
                return (
                  <AssetItem
                    key={key}
                    label={labelMap[key]}
                    asset={project.assets[key]}
                    projectName={project.projectName}
                  />
                );
              })}
              {project.extras?.map((extra, i) => (
                <AssetItem
                  key={`extra-${i}`}
                  label={extra.label}
                  asset={extra}
                  projectName={project.projectName}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Footer action: feedback */}
        <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3">
          <a
            href={buildFeedbackMailto(project.projectName, liveUrl)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--brand-blue)] bg-white px-3.5 py-2.5 text-sm font-semibold text-[var(--brand-blue-deep)] transition-colors hover:bg-[var(--color-surface-tinted)] cursor-pointer"
          >
            <MailIcon />
            Give feedback
          </a>
        </footer>
      </aside>
    </div>
  );
}
