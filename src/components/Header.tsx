"use client";

import { forwardRef } from "react";
import { projects } from "@/data/projects";
import { appConfig } from "@/data/config";
import { SearchBar } from "./SearchBar";

interface HeaderProps {
  query: string;
  onQueryChange: (q: string) => void;
}

function BrandLockup() {
  return (
    <div className="flex flex-col items-start leading-none">
      <img
        src="/brand/envision-logo-white.png"
        alt="Envision"
        className="block h-7 w-auto select-none sm:h-8"
        draggable={false}
      />
      <span
        className="mt-2 text-[0.7rem] font-bold uppercase sm:text-[0.75rem]"
        style={{
          color: "var(--brand-green)",
          letterSpacing: "0.2em",
          textShadow: "0 0 1px rgba(124, 179, 66, 0.35)",
        }}
      >
        Innovation Business Solutions
      </span>
    </div>
  );
}

function FilterIcon() {
  return (
    <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
    </svg>
  );
}

export const Header = forwardRef<HTMLInputElement, HeaderProps>(function Header(
  { query, onQueryChange },
  searchRef
) {
  const activeCount = projects.filter((p) => !p.archived).length;
  const totalCount = projects.length;

  return (
    <header className="sticky top-0 z-30">
      <div
        className="border-b border-white/5"
        style={{ background: "var(--brand-navy-deep)", color: "var(--color-text-on-dark)" }}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand lockup */}
          <div className="flex items-center gap-3">
            <BrandLockup />
            <span
              aria-hidden="true"
              className="hidden h-8 w-px bg-white/15 sm:block"
            />
            <span className="hidden text-[0.875rem] font-semibold text-white sm:inline">
              {appConfig.title}
            </span>
          </div>

          {/* Search center */}
          <div className="mx-1 flex flex-1 justify-center">
            <div className="w-full max-w-xl">
              <SearchBar ref={searchRef} value={query} onChange={onQueryChange} variant="dark" />
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <div
              className="hidden items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2.5 py-1.5 sm:inline-flex"
              role="status"
              aria-label={`${activeCount} active projects of ${totalCount} total`}
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span
                  className="absolute inline-flex h-full w-full rounded-full opacity-60"
                  style={{ background: "var(--brand-green)", animation: "pulse-soft 1.8s ease-in-out infinite" }}
                />
                <span
                  className="relative inline-flex h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--brand-green)" }}
                />
              </span>
              <span data-numeric="true" className="text-[0.75rem] font-semibold tabular-nums text-white">
                {activeCount}
              </span>
              <span className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-white/65">
                Active
              </span>
            </div>

            <button
              type="button"
              data-on-color="true"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-[0.75rem] font-semibold text-white/85 transition-colors hover:bg-white/10 cursor-pointer"
              aria-label="Open filters"
            >
              <FilterIcon />
              <span className="hidden sm:inline">Filters</span>
            </button>

            <span
              aria-label={`Signed in as ${appConfig.currentUser}`}
              title={appConfig.currentUser}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[0.75rem] font-semibold text-white"
              style={{ background: "var(--brand-blue)" }}
            >
              {appConfig.currentUser.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
});
