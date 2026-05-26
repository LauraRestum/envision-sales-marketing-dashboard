"use client";

import { forwardRef, useEffect, useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  /** Visual variant. `dark` = white-on-navy for the command-center header. */
  variant?: "dark" | "light";
  placeholder?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange, variant = "light", placeholder = "Search projects, clients, assets" },
  ref
) {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsMac(/mac/i.test(navigator.platform) || /mac/i.test(navigator.userAgent));
    }
  }, []);

  const isDark = variant === "dark";

  return (
    <div className="relative w-full">
      <svg
        className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
          isDark ? "text-white/55" : "text-[var(--color-text-muted)]"
        }`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
        />
      </svg>

      <input
        ref={ref}
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-on-color={isDark ? "true" : undefined}
        className={
          isDark
            ? "w-full rounded-[var(--radius-md)] border border-white/15 bg-white/10 py-2 pl-10 pr-20 text-sm font-medium text-white placeholder:text-white/55 backdrop-blur-md transition-[border-color,background-color] duration-[var(--duration-base)] focus:border-white/40 focus:bg-white/15 focus:outline-none"
            : "w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-10 pr-20 text-sm font-medium text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-[var(--duration-base)] focus:border-[var(--brand-blue)] focus:shadow-[0_0_0_3px_rgba(74,144,164,0.18)] focus:outline-none"
        }
      />

      <div
        className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${
          value ? "hidden" : "flex"
        }`}
      >
        <kbd
          className={
            isDark
              ? "rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white/70"
              : "rounded border border-[var(--color-border)] bg-[var(--color-surface-tinted)] px-1.5 py-0.5 text-[0.6875rem] font-semibold text-[var(--color-text-secondary)]"
          }
          aria-label={isMac ? "Command K shortcut" : "Control K shortcut"}
        >
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </div>

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          data-on-color={isDark ? "true" : undefined}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 transition-colors duration-[var(--duration-fast)] cursor-pointer ${
            isDark ? "text-white/70 hover:text-white" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
          }`}
          aria-label="Clear search"
        >
          <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
});
