# Changelog

## 0.3.0-rc.1 — 2026-12-23 (local release candidate)

- Unified every circular loading indicator across React, WebGL glass controls, and DOM (`CircularProgress` indeterminate, `Spinner`, `GlassButton loading`, `GlassActionButton`, `GlassSlideToConfirm`, `GlassToast`, `Suspense` fallbacks, and DOM `.tblu-spinner`) onto one shared `pathLength="100"` 1.45s orbital breathing sweep; added `FormField` & `Kbd` primitives and replaced remaining ad-hoc Studio avatars, alerts, empty states, and form fields with exported `@tblu/ui` primitives.
- Added first-class React primitives (`Alert`, `EmptyState`, `Avatar` with Latin/CJK `avatarInitials`, `GlassTooltip`, and compact `RangeSlider` `size="xs"`), added full `@tblu/ui/dom` TypeScript declarations (`library/types/dom/index.d.ts`) and DOM CSS parity for `SectionTitle`/`ListGroup`/`ListRow`/`FloatingToolbar`/`Alert`/`EmptyState`/`Kbd`/`FormField`, unified glass rim lighting across shell and control heights, and fixed `DataTable` header backdrop skipping & straight inset dividers.
- Removed `@awesome.me/webawesome` completely from `src/dom/`, dependencies, CSS, and notices; replaced anchored overlays, tooltips, switches, color pickers, tabs, and tree selection with lightweight dependency-free native DOM primitives (`src/dom/anchor-popup.js`, shrinking `library/dom-styles.css` from ~122 kB to ~64 kB) while preserving 100% of `@tblu/ui/dom` public APIs.
- Added Miuix-inspired ergonomic primitives (`SectionTitle`, `ListGroup`, `ListRow`, `FloatingToolbar`, `Switch`/`ColorField` `hideLabel`) and integrated them into Studio Settings and Collections bulk actions.
- Added cohesive progress & loading primitives (`Progress` determinate/indeterminate bar, `CircularProgress` ring gauge/indeterminate loader, `Spinner`, `Skeleton`, and `GlassButton` `loading`/`loadingLabel`) with reduced-motion support across React and DOM layers; removed legacy `tblu-next` attribute/class/storage residue and `.settings-popover`.
- Removed `next/` directory layout and migrated package root to `@tblu/ui` (`src/`, `licenses/`, unified `package.json`, `package-lock.json`, CI workflow, and unified `test/` suite).
- Unified `'liquid' | 'frosted' | 'solid'` material support across DOM and React (including DOM toasts and reduced-transparency/forced-colors fallbacks).
- Reproducible library packaging (`@import "tailwindcss" source(".")`), LF-normalized `library/engines.css`, `@ui-sdk/core` DOM externalization, `@tblu/ui/dom/view-switch` TypeScript declarations, recursive `src/` contract checks, and clean Studio vendor chunk splitting.
- Shared UI & interaction fixes from full 55-section live browser audit: spring sub-stepping on slow WebGL frames, stronger `GlassDialog` modal scrim/contrast, ghost-free static `GlassBadge` optics, `GlassSearch` `showAllWhenEmpty` + completion alignment + single-layer `Escape`, persistent triggers for `MultiSelect`/split/context menus and `GlassPopover` (`Tour`), and mobile-stacked CodeMirror MergeView.
- Independent studio pages, directory-to-example navigation and browser history; no single long component page.
- Remove empty renderer grid cells and prevent table minimum widths from expanding cards into their neighbours.
- Center wrapped search icons; separate material reset actions by 20px; add gallery navigation arrows.
- Consistent left aligned sidebar options, quiet inactive states, rounded rectangle default and an invisible draggable edge.
- Eighteen independently configurable component radius families with live examples and browser persistence.
- Preserve control accessible names when attaching tooltip descriptions.
- All GitHub Releases withdrawn at the owner's request. No new release has been created.

## 0.2.0-beta.1 — 2026-10-15

- Research-backed directory: 112 consolidated types in nine families, website scenarios, live evidence and explicit specialist boundaries.
- Shared date/time pickers, form validation, autocomplete/tokens, cascader/tree/transfer and coarse-period recipes.
- Dialog/toast/tooltip lifecycle, contextual navigation, command palette, notification and recovery patterns.
- Collection selection/filter/sort/grid/list, independent floating table headers and pointer/keyboard sidebar resizing.
- Transport-owned file queue, local gallery/viewer/comparison/player, messaging, threads, timeline, wizard and direct-drag Kanban.
- Accessible bounded SVG charts with data-table fallback, metrics, safe Markdown and editor primitives; specialist adapter lifecycle.
- Shared free Web Component skins, soft keyboard focus, pill options, single-layer textarea/switch and stronger foreground popup contrast.
- Material studio with blur, contrast, content size, density and reset. Screenshot documentation and pre-1.0 prerelease enforcement.

## 0.1.1 — prerelease

- Correct opaque material fill and document scrollbar theming.

## 0.1.0 — prerelease

- Initial tokens, liquid/solid materials, native control bridge, icons, motion, overlays and component studio.

### Local interaction review, 2026-10-15 (unpublished)

- Shared native-select/action-menu panels, with modal-safe portal positioning and directional keyboard navigation.
- Visible sidebar resize grip, neighbouring selection light, hierarchical disclosure, reusable collapsed file paths.
- Separate sidebar, layout/text, motion and overlay contract pages; all 23 routes checked at desktop and narrow widths.
- Intrinsic rating hit area, bar range thumbs, span-preserving band movement, circular color preview, explicit file picker buttons and whole-card file navigation.
- English/Simplified Chinese studio registry and localized calendars; common motion and overflow controls.
- 62 tests pass. Local screenshots and remaining gaps are recorded in `docs/LOCAL_REVIEW.md`. No push, deployment or release.

### Local visual follow-up, 2026-10-16 (unpublished)

- Offset sidebar resize grip by 8px; retain pointer and keyboard resizing.
- Compact 48px floating headers; separate their scrolling content from the optical rim.
- Apply overlay, toast and icon-action shapes by component role instead of elevation.
- Replace text-only view toggles with the shared sliding two-icon control; make narrow example grids genuinely multi-column and retain selection across view changes.
- 63 passing tests plus browser verification at desktop, 589px and 390px widths. No push or release.
