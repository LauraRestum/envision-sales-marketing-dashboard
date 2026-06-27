# UX/UI Audit — Sales Asset Hub (Revision 2)

**Audit date:** 2026-06-27
**Branch:** `claude/ux-audit-deck-org-w3gpgt`
**Scope:** All client-facing surfaces in `src/app/` and `src/components/`, the data model in `src/data/` + `src/types/`, and design tokens in `src/app/globals.css`.
**Supersedes:** `UX_UI_AUDIT.md` (2026-05-08). Findings from that audit that are now fixed are listed in §6; still-open items are carried forward below.

---

## 1. Executive summary

The Sales Asset Hub remains a calm, well-tokenized internal dashboard (Trust Blue / navy, Plus Jakarta Sans, 4px rhythm). Since the last audit the product has matured: the loud `glow/blink` status animations are gone, the card→modal flow was replaced by a cleaner right-side **DetailDrawer**, and the board gained a **PipelineStrip**, **YtdStrip**, **SavedViews**, and a sortable **ArchivedTable**.

This revision also lands the requested **deck organization** work:

- The three Capabilities & Services decks (**Master Deck → Wichita → Dallas**) are now grouped into a single collapsible **folder card** on the active board.
- The active board is reorganized into three **lifecycle subsections** — **Active / In Progress**, **Ongoing**, **Completed** — driven by a per-project `lifecycle` field.

The new structure is reviewed in §2. The remaining issues are mostly **polish, accessibility, and dead-code cleanup** rather than user-visible bugs.

Severity tiers: **P0** = visible bug / a11y blocker · **P1** = clear UX regression worth fixing this sprint · **P2** = polish / consistency · **P3** = strategic / future-state.

---

## 2. Review of the new deck organization

### What shipped
- `src/types/index.ts` — new `Lifecycle` union (`"Active / In Progress" | "Ongoing" | "Completed"`) and two optional `Project` fields: `folder` and `lifecycle`.
- `src/data/projects.ts` — the three decks now carry `folder: "Capabilities & Services"`; deck names shortened to `Master Deck`, `Wichita`, `Dallas` (the folder supplies the shared context). Per-deck lifecycle assigned; `massif-dashboard` and `bosch` annotated too.
- `src/components/FolderCard.tsx` — new collapsible folder card (collapsed by default, status preview chips in the header, members render as a nested card grid).
- `src/components/Dashboard.tsx` — active list is grouped into folders + standalone units, then bucketed into the three lifecycle subsections in fixed order; a folder inherits the lifecycle of its first (primary) member.

### Assessment — works well
- **Folder ordering is deterministic.** Members sort by source index, so Master → Wichita → Dallas holds regardless of the board's updated-date sort. Good.
- **The folder is one logical unit.** It occupies a single lifecycle slot (its primary deck's), so a folder is never split across subsections — which would have broken the "same folder" intent.
- **Subsection counts tally to the board total** because folders count their members individually (3 + Bosch = 4 under "Active / In Progress").
- Visual language matches the existing card system (radius, shadow, surface-tinted nesting, chevron rotation identical to `ArchivedTable`).

### Findings on the new feature

**N1. The "Completed" subsection is permanently empty with current data. (P2)**
No active project maps to `Completed` (all shipped work is `archived` and lives in the Archived table). The empty-state copy "Nothing in this stage right now." is fine, but a persistently empty stage reads as dead weight. Options: (a) hide a lifecycle subsection when it is empty *and* no filter is active; (b) have `Completed` surface recently-presented work or link down to Archived ("Shipped work lives in Archived ↓"); (c) leave as-is and let the operator promote a deck to `Completed` when it ships.

**N2. Folder defaults to collapsed — members become invisible to search/scan. (P2)**
`FolderCard` starts collapsed, so Wichita/Dallas cards are not visible until the user expands. The header mitigates this (it lists "Master Deck · Wichita · Dallas" and shows each deck's status chip), but a text search that matches "Wichita" will *not* auto-open the folder. Consider auto-expanding the folder when (a) a search query matches a hidden member, or (b) the active filter would otherwise show 0 standalone cards.

**N3. A folder's lifecycle silently follows its primary member only. (P3)**
Master is `Active / In Progress` while Wichita/Dallas are `Ongoing`, yet the whole folder sits under "Active / In Progress". This is the intended rule, but it means a deck's own `lifecycle` value is ignored for placement once it is inside a folder. Surface this in the folder body (e.g. a small lifecycle chip per deck) or document it so a future editor isn't surprised that changing Wichita's lifecycle has no board effect.

**N4. Lifecycle vs. StatusFilter can look contradictory. (P3)**
The top `StatusFilter` filters by detailed `status`, while subsections group by `lifecycle`. Filtering to `Draft` shows Wichita/Dallas (inside a folder placed under "Active / In Progress") even though their lifecycle is "Ongoing". Not wrong, but the two taxonomies can read as conflicting. Consider a short legend or unifying on one axis long-term.

---

## 3. Bugs & lint (P0 / P1)

**B1. `set-state-in-effect` lint error in `SearchBar`. (P1)**
`src/components/SearchBar.tsx:21` — `setIsMac(...)` is called synchronously inside `useEffect`, which the project's ESLint config flags as an error (`react-hooks/set-state-in-effect`), so `npm run lint` currently fails. Platform detection like this is better derived during render with `useSyncExternalStore`, or guarded so it only sets when the value actually changes. (`npm run build` passes — this is lint-only, but it blocks a clean CI lint gate.)

**B2. `DetailDrawer` calls `setState` synchronously in an effect too. (P2)**
`src/components/DetailDrawer.tsx:159` — `setCopied(false)` / `setImgFailed(false)` on open. Same lint rule fires (reported as a warning here). Reset on the `project` prop change via a `key` or derive instead.

No user-visible functional bugs were found in this pass. (The previous audit's `…` placeholder bug, B1, is fixed — see §6.)

---

## 4. Dead code / maintainability (P2)

**D1. `AssetRow` and `DocumentViewer` are orphaned.**
`DocumentViewer` is imported only by `AssetRow`, and `AssetRow` is imported by nothing — the card-expand asset flow was superseded by `DetailDrawer`. ~250 lines of unused, unmaintained UI (including the document modal that still lacks a focus trap). Recommend deleting both, or, if a document-preview modal is still wanted, wiring `DocumentViewer` into `DetailDrawer`'s asset rows and fixing its a11y (see A1).

**D2. README is stale.** `README.md` documents a status set of `Draft | In Progress | Ready | Published` and a "card accordion" UI that no longer exists (it's now a drawer). It lists neither `In Production`/`Presented`, nor the new `folder`/`lifecycle` fields. Update the "Managing Projects" section so a non-technical editor can add a deck to a folder.

---

## 5. Accessibility

**A1. `DocumentViewer` modal has no focus management. (P0 — but currently unreachable)**
`src/components/DocumentViewer.tsx` — no initial focus, no focus trap, `aria-label` instead of `aria-labelledby` (a real `<h3>` exists at line 60), and the iframe has no `sandbox`/`referrerPolicy` (it can load the third-party `docs.google.com/gview`). This only matters if the component is re-wired (see D1); if deleted, the finding closes.

**A2. `DetailDrawer` lacks a focus trap. (P1)**
`src/components/DetailDrawer.tsx` — Escape-to-close and scroll-lock are handled, but focus is never moved into the drawer on open, and Tab can escape to the dimmed page behind it. Move initial focus to the close button, trap Tab/Shift+Tab while open, and restore focus to the trigger on close. WCAG 2.4.3 / 2.1.2.

**A3. Folder & lifecycle structure is sound; one gap.** `FolderCard` uses a labeled disclosure (`aria-expanded` + `aria-controls`) and the nested list has `aria-label`. Good. The lifecycle subsections use `<section aria-label>` + `<h3>`. The only gap: the folder header's status-preview chips are `StatusBadge` soft pills that repeat inside on expand — harmless but slightly chatty for screen readers; consider `aria-hidden` on the collapsed preview row since the same info is announced in the body.

**A4. Sub-44px touch targets persist. (P2)**
`SearchBar` clear button (`p-1`, ~24px) and `DetailDrawer` close button (`p-1.5`, ~32px) are below the 44px target the README still promises. Wrap glyphs in `min-h-11 min-w-11` hit areas.

---

## 6. Fixed since the 2026-05-08 audit

Worth acknowledging — these prior findings are resolved:

- **B1 (placeholder `…`)** — `SearchBar` now uses a default prop string, rendered correctly.
- **H3 (glowing/blinking status pills)** — `animate-glow-blue`/`animate-blink-blue` removed; status notes are now static `StatusNoteChip`s with a colored dot.
- **H1 (two competing primary buttons)** — the card-expand panel is gone; primary actions now live once each in the `DetailDrawer`.
- **A5 (section landmarks)** — active/archived now use `<section aria-labelledby>` + headings.
- **Reduced-motion** support is still correctly implemented (`globals.css:283`).

---

## 7. What's working well

- Token system remains clean and consistent; new components reuse it verbatim.
- `PipelineStrip` + `YtdStrip` give strong at-a-glance situational awareness.
- `DetailDrawer` is a better pattern than the old in-card accordion for this dataset.
- Status badges are color **and** text **and** dot — robust beyond color-only.
- The new folder/lifecycle grouping is data-driven: an operator adds a deck to a folder by setting two fields in `projects.ts`, no component changes needed.

---

## 8. Quick-win checklist

Rough order of effort vs. impact:

1. **[1 line]** Fix `set-state-in-effect` in `SearchBar` so `npm run lint` is green (B1).
2. **[delete]** Remove orphaned `AssetRow.tsx` + `DocumentViewer.tsx` (D1).
3. **[~10 lines]** Add a focus trap + initial focus to `DetailDrawer` (A2).
4. **[~6 lines]** Auto-expand the folder when search matches a hidden member (N2).
5. **[~4 lines]** Hide empty lifecycle subsections unless a filter is active (N1).
6. **[~5 lines]** Bump `SearchBar`/`DetailDrawer` close hit areas to 44×44 (A4).
7. **[docs]** Refresh README status list + document `folder`/`lifecycle` (D2).

---

*End of audit.*
