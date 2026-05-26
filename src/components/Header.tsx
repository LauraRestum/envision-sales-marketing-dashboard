import { appConfig } from "@/data/config";
import { projects } from "@/data/projects";

const PILLAR_DOTS: { label: string; color: string }[] = [
  { label: "Employment", color: "var(--brand-blue)" },
  { label: "Rehabilitation", color: "var(--brand-bright-blue)" },
  { label: "Research", color: "var(--brand-green)" },
  { label: "Outreach", color: "var(--brand-goldenrod)" },
  { label: "Education", color: "var(--brand-violet)" },
];

function splitHeadline(title: string): { lead: string; tail: string } {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return { lead: "", tail: title };
  return { lead: words.slice(0, -1).join(" "), tail: words[words.length - 1] };
}

export function Header() {
  const activeCount = projects.filter((p) => !p.archived).length;
  const totalCount = projects.length;
  const { lead, tail } = splitHeadline(appConfig.title);

  return (
    <header className="sticky top-0 z-30">
      <div className="hero-dark hero-grid hero-orbs border-b border-[rgba(255,255,255,0.08)]">
        <div className="accent-bar-animated" />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pb-7 pt-7 sm:px-6 sm:pb-9 sm:pt-9 lg:px-8">
          {/* Eyebrow row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="spectrum-bar" aria-hidden="true" />
              <p
                data-on-color="true"
                className="text-[0.7rem] font-bold uppercase tracking-[0.28em] text-white/85"
              >
                Envision &middot; Sales &amp; marketing
              </p>
            </div>

            {/* Live projects chip */}
            <div
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md sm:inline-flex"
              role="status"
              aria-label={`${activeCount} live projects`}
              data-on-color="true"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                  style={{ background: "var(--brand-green)" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{
                    background: "var(--brand-green)",
                    boxShadow: "0 0 10px rgba(120, 190, 33, 0.9)",
                  }}
                />
              </span>
              <span data-numeric="true" className="text-sm font-bold text-white">
                {activeCount}
              </span>
              <span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/80">
                Live
              </span>
              <span aria-hidden="true" className="text-white/30">
                /
              </span>
              <span data-numeric="true" className="text-xs font-semibold text-white/70">
                {totalCount}
              </span>
            </div>
          </div>

          {/* Display headline */}
          <h1 className="mt-4 text-[2.25rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-white sm:text-[2.75rem] lg:text-[3.25rem]">
            {lead && <span className="text-white/95">{lead} </span>}
            <span className="text-spectrum">{tail}</span>
          </h1>

          {/* Subhead */}
          <p className="mt-3 max-w-2xl text-sm text-white/75 sm:text-base">
            {appConfig.description}
          </p>

          {/* Pillar legend strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {PILLAR_DOTS.map((p) => (
              <span
                key={p.label}
                className="inline-flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/70"
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{
                    background: p.color,
                    boxShadow: `0 0 8px ${p.color}`,
                  }}
                  aria-hidden="true"
                />
                {p.label}
              </span>
            ))}
          </div>

          {/* Mobile live chip */}
          <div className="mt-4 sm:hidden">
            <div
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md"
              role="status"
              aria-label={`${activeCount} live projects`}
              data-on-color="true"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                  style={{ background: "var(--brand-green)" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ background: "var(--brand-green)" }}
                />
              </span>
              <span data-numeric="true" className="text-sm font-bold text-white">
                {activeCount}
              </span>
              <span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-white/80">
                Live projects
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
