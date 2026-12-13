# Verification notes

Latest evidence is in the [October 30–31 slider, time, drawer and media review](REVIEW-2026-10-31.md): 124 passing tests, a successful build, and actual desktop/narrow-browser checks. It also records remaining environment and localization coverage limits.

Current local evidence is in [the October 29–30 navigation and menu review](REVIEW-2026-10-30.md): 121 passing tests and real checks of responsive sidebar focus, keyboard menus, dialog-contained selects and English/dark plus Chinese/light layouts. The [October 22 interaction review](REVIEW-2026-10-22.md) retains calendar selection/drag/resize and media playback evidence. The [October 20 code and browser review](REVIEW-2026-10-20.md) retains the earlier 18-route visual matrices, 112 actual directory clicks and measured table scrolling. Each record states its coverage boundaries. The original browser channel recovered; the October 16 browser-blocked status is historical.

The counts and screenshots below describe older baselines, not the current acceptance result.

Historical preview target: `0.2.0-beta.1` (GitHub Release withdrawn). For the unpushed fixes and current verification, see [local review](LOCAL_REVIEW.md).

## Automated

- 56 meaningful tests passed locally on Node.js 23.11.0: native value bridges, temporal constraints, overlays, feedback, geometry, sidebar resizing, floating headers, ordered collections, DST, async drafts, chart gaps, engine teardown and release policy.
- Production demo built with Vite 8.3.0, free Web Awesome 3.14.0 and Motion 13.4.0.
- Browser-boundary tests use documented stubs and do not replace real browser inspection.

## Browser evidence

The actual local studio was checked in the Codex in-app browser:

- Dark/light × liquid/solid theme combinations; solid surfaces are opaque and have no backdrop filter.
- Select options are pill shaped with a soft selected fill; no visible thick pointer-focus outline.
- Textarea has one matching 20 px outer/inner radius; switch has an unpainted wrapper and one compact track.
- Skip link stays hidden until keyboard focus. Sidebar width responds to keyboard resize and exposes the new ARIA width.
- Date calendar opens with 42 date cells, a selected day and round day actions; selecting a day changes the original native source.
- Time menu only enables valid min/max/step choices; applying `09:45` updates the native time source.
- Message composer sends a local message and clears its draft; simulated reply is labelled locally.
- Directory search for `timeline` shows the matching type and opens its timeline/activity page.

README images are screenshots of the running studio, not concept images.

## Current working-tree audit

[2026-10-16 audit](AUDIT-2026-10-16.md) records the page matrix, repaired bugs, browser evidence and outstanding checks. Earlier counts and screenshots below describe their dated baseline; they are not updated acceptance claims.

## Limits

This working tree is under local review. Optional grid/scheduler/editor engines are integrated; no real message delivery, file upload service, full screen-reader matrix, browser/device matrix or exhaustive RTL/touch certification is claimed. See `COVERAGE.md` for the per-type boundary. The application consumer has its own integration checks.
