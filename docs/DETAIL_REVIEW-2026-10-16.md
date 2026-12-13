# Detail review · 2026-10-16

This supersedes broad acceptance language in earlier notes. It is **not complete visual acceptance** and does not authorize publishing. The user's new screenshots identified genuine gaps in the earlier pass.

## Repairs driven by the screenshots

| Issue | Shared repair | Evidence status |
| --- | --- | --- |
| Progress fill/track geometry | Use the actual Web Awesome `--track-height` contract; one inherited radius, no competing clip paths; native progress/meter geometry follows the same contract | Installed dependency source checked; final browser comparison pending |
| Empty space beside tall cards | Replace round-robin columns with measured shortest-column placement. Keep DOM/focus order and observe card height changes | Regression exercises automatic reflow and confirms no reparenting |
| Undo/Redo alignment | Align toolbar controls to the bottom of the labelled input; remove field margins inside the toolbar | Source fixed; browser pending |
| Misleading history controls | Disable Undo/Redo when the engine has no corresponding history; update after edit/undo/redo and remove listeners on teardown | Installed Tabulator event/API contract checked; browser pending |
| Header checkbox clipping | Give the selection column 52px, center its checkbox without ordinary title padding, prevent moving that column, and center header title content | Source fixed; browser pending |
| Headers sticking to the page | Remove viewport sticky positioning from both semantic and engine headers. Scroll only bounded body rows, with independent synchronized horizontal header content | Source fixed; scrolling/focus behavior must be checked in the browser |
| Menu and close-button radii | Default menu/option radii 28px/14px; add independent `closeButton:'pill'` geometry and an actual X preview. Existing explicit shape preferences remain user-owned | Source and theme tests pass; live geometry pending |
| Calendar navigation | Separate clickable year/month captions; bounded year pages, month choices and day selection; retain Gregorian value semantics across locale captions | Lifecycle test selects year, month and day and verifies no early commit |
| Time picker | Fixed-center hour/minute/optional-second wheels with scroll snapping; read-only main display and no default typing field | Tests cover centering, step constraints, unchanged-value snapback, Apply, reset and timer cleanup |
| Grid/list feedback | Stable item identities and shared layout transitions; shape selection background and buttons use the tab family; reduced-motion bypass | Existing exclusivity/keyboard tests pass; movement/reduced-motion browser check pending |
| Missing Solid symbol | Replace empty swatches with actual shared Sparkles/Grid SVG symbols | Source fixed; visual check pending |
| Slider shape and jumping | Common inset thumb and continuous visual preview for native and Web Awesome sliders. Native values stay on their valid grid; release animates to that value | Tests cover no jump on press, continuous preview, valid source values, cancel, teardown and interval span |
| Range endpoint errors | Clamp range movement in whole step increments when maximum is off-grid | Regression verifies `[2,6]` remains `[4,8]` at a maximum of 9 and step 2 |
| Sidebar scrollbar outside panel | Remove negative navigation margins; retain inset padding, an internal gutter and a separate external resize grip | Source fixed; pointer/keyboard resize and actual scrollbar position pending |
| Sidebar content beneath the brand | Preserve brand/footer flex size, retain the sidebar gap and inset the scroll viewport; suppress native scrollbar arrow buttons | Source fixed; scrolled visual comparison pending |

## Deeper code review performed

- Reviewed the actual installed Web Awesome progress/slider implementation rather than assuming old custom-property names. Thumb dimensions now use `--thumb-width` / `--thumb-height`; progress uses `--track-height`.
- Separated the slider's visual pointer position from its form value. Smooth dragging does not temporarily change an application's step or expose invalid step values to its input handlers.
- Checked pointer capture release, pointer cancellation, disabled/readonly interaction, single and interval sliders, off-grid bounds, source value bridges, keyboard behavior and teardown.
- Checked time-wheel invalid positions, coupled hour/minute constraints, draft-versus-committed values, scrolling timers and closed/detached overlays.
- Checked layout changes after content resizes, retained DOM/focus order, nested tab event ownership and layout-animation transform origins.
- Kept the table selection column first and preserved normal application row-data ownership and engine history boundaries.
- Updated public API/design documentation for changed scrolling and time-entry behavior. The shape registry now has 19 families, including independent close controls.

## Verification and limits

Staged and canonical repository checks: **79 tests passed, zero failed/skipped**, contract check passed, production build passed and Git diff whitespace check passed. All nine CSS source/demo files parsed. Relevant lifecycle tests exercise real controllers with only the browser boundary stubbed; they do not prove CSS rendering. The 32 changed/new files were synchronized with before/after SHA-256 checks and backups; no repository files were deleted.

Browser-control calls timed out when selecting the existing in-app browser, after the user reopened the local page, and when trying an independent Chrome review tab. The user confirmed that the website itself remains usable. No new browser screenshot or actual pointer observation has been obtained for this repair pass. Previous screenshots must not be presented as proof that these changes look correct.

Before acceptance, revisit all 18 routes, click all 112 directory links in saved small batches, and test the repaired cases above in dark/light, liquid/solid, desktop/phone and pointer/keyboard modes. Include actual internal table scrolling, sidebar scrolling/resize, progressive card placement after content changes, year/month navigation, time-wheel momentum, slider release/cancel/RTL and reduced-motion grid/list transitions.

No commit, push, deployment, tag or release belongs to this pass. The bookmark application's dependency has not been updated by these repairs.
