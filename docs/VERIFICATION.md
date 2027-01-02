# Verification notes

## `0.7.0` three-material craft polish & unified double-ring focus (`main`, 2027-01-02)

- **Liquid Glass control-vs-content optical separation (React + DOM)**:
  - Exported `liquidContentOptics` (`refraction: 0.55, dispersion: 0.04, rim: 0.55, fresnel: 0.38, inner: 0.16, reflection: 0.42, mirror: 0.25`) and `liquidContentTint = 0.78` in `src/glass/liquid-material.ts` (re-exported via `src/glass/index.ts`).
  - Added `surfaceRole?: 'content' | 'chrome'` (`GlassSurfaceRole`, `data-glass-role`) on `GlassCard` (`src/glass/glass-card.tsx`), marked shell chrome (`sidebar`, `topbar`, `drawer`) as `surfaceRole="chrome"` in `src/sidebar.tsx`, and wired DOM content cards (`data-tblu-surface="card"`) in `src/dom/material.js` to apply `liquidContentOptics` + `liquidContentTint` automatically.
  - Replaced hardcoded inline `55.9px` drop shadow on `GlassCard` with `.tblu-glass-card-shadow` governed by material & role CSS (`opacity: 0` in Solid and Frosted content cards, eliminating double shadows on cards and nested `StatCard`s).
- **Frosted satin sheen, Solid precision & unified double-ring `:focus-visible`**:
  - Added shared `--tblu-frost-sheen` (Light 26% / Dark 6% top highlight gradient) and upgraded Frosted `backdrop-filter` saturation to `saturate(1.42)` across `src/styles.css`, `src/dom/tokens.css`, `src/dom/styles.css`, `src/dom/index.js`, and `src/studio/materials.ts`.
  - Upgraded Solid and Frosted interactive controls with `:hover` border brightening (`--tblu-border-strong`) and Solid `:active` press depression (`inset 0 1px 2px rgb(0 0 0 / 0.12)`).
  - Unified double-ring `:focus-visible` (`--tblu-focus-ring: 0 0 0 2px var(--tblu-surface-base), 0 0 0 4px var(--tblu-accent-base)`) across React (`src/styles.css`, `GlassButton`, `glass-tabs.css`) and DOM (`src/dom/tokens.css`, `src/dom/styles.css`), preserving `forced-colors` `Highlight` outline.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (170/170 passing, including `test/design-tokens.test.mjs` optical-separation & token emission assertions and `test/package-contract.test.mjs` `GlassSurfaceRole` `.d.ts` contract), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.7.0.tgz`, 123 files, `879.4 kB`, SHA-256 `064690010ED695E8864DE8C6D7F0884D30C0ED388D3ED290C67D393D8B22B1C7`).
  - Live Chromium visual verification (`http://127.0.0.1:8791/`, `1280×860`, 0 console/page errors) across Liquid Light/Dark (`#/overview`, `#/actions`), Frosted Light/Dark (`#/overview`, `#/content`), and Solid Light/Dark (`#/actions`, `#/content`) confirming `data-glass-role` separation, zero double shadows on content cards/`StatCard`, and crisp `--tblu-focus-ring` double-ring on keyboard `Tab`.

## `0.6.0` unified design token foundation, 4-tier surface depth & WCAG AA contrast contract (`main`, 2027-01-02)

- **Single Source of Truth across React (`src/styles.css`) & DOM (`src/dom/tokens.css`, `src/dom/theme.mjs`)**:
  - Created canonical foundation manifest `src/tokens/foundation.mjs` unifying Light & Dark palettes across React and DOM (`--tblu-surface-canvas / sunken / base / elevated`, `--tblu-ink-primary / secondary / tertiary`, `--tblu-border-subtle / default / strong`, `--tblu-highlight-top`, `--tblu-shadow-1..3`, default accent `#3291ff`, semantic `--tblu-success / warning / danger` + `-soft` / `-border`, type scale `--tblu-text-xs..2xl` + tracking, and asymmetric motion duration tokens `--tblu-duration-press / exit / enter / modal`).
  - Eliminated 14+ duplicated hardcoded semantic hex overrides across `src/styles.css`, `src/dom/patterns.css`, and `src/dom/primitives.css`; upgraded Solid and Frosted surfaces with layered key+ambient shadows, 1px top catchlights, sunken wells (`CodeBlock`, `EmptyState`, `Dropzone`, `Kbd`), and elevated interactive controls (`--tblu-surface-elevated`) inside Solid cards.
- **Automated contract & WCAG 2.1 verification**:
  - Added `test/design-tokens.test.mjs` verifying React/DOM source parity, built CSS token emission, and computed WCAG 2.1 relative luminance contrast ratios (`ink-primary >= 7.0:1 AAA`, `ink-secondary / ink-tertiary / success / warning / danger >= 4.5:1 AA` in both Light and Dark modes).
  - `npm run check`, `npm run build:library`, `npm test` (169/169 passing), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.6.0.tgz`, 123 files, SHA-256 `565818D05836DCCDE316CD2CEFF8F5A5ED4FAE66FD030DBD2820DCA25DB83833`).
  - Live Chromium visual verification (`http://127.0.0.1:8791/`, `1280×860`, 0 console/page errors) across Dark Solid (`#/overview`, `#/feedback`), Light Solid (`#/content` `StatCard` & `CodeBlock`), Light Frosted (`#/workflow`), and Dark Liquid (`#/overview`).

## `0.5.4` liquid glass scroll reflection, lower-card proxy, static fixed-sidebar skip & IO hardening (`main`, 2026-12-30)

- **Liquid glass scroll & DOM adapter improvements (addressing `tblu-bookmark` feedback)**:
  - **Scroll-driven rim reflection (`src/glass/engine.ts`, `src/glass/glass-layer.tsx`, `src/dom/material.js`)**: Added `view.refreshReflection` + `AROUND_SCROLL = 140ms` cadence so fixed/floating glass bars (such as topbars and floating toolbars) dynamically refresh their specular rim reflection whenever scrolled content moves underneath them — while riding cards keep zero reflection overhead. Also enabled optional `data-tblu-live` / `data-glass-live` opt-in for DOM surfaces over live media/canvases.
  - **Lower glass card silhouette & border proxy (`src/glass/dom-snapshot.ts`, `src/glass/glass-layer.tsx`)**: Painted feedback-free translucent card surface + 1px border proxies (and real `data-glass-proxy` fill colors for tinted primary/danger controls) for lower `[data-glass-ready]` hosts during `drawDom()`, so upper floating bars refract both lower card borders/fills and colorful buttons instead of floating naked text.
  - **Static fixed-panel scroll skip (`src/glass/dom-snapshot.ts`, `src/glass/glass-layer.tsx`)**: Tracked `scrollOverlapX` / `scrollOverlapY` during `drawDom()` (plus explicit `data-glass-static-backdrop` / `data-tblu-backdrop="static"` opt-in) so docked `position: fixed` panels like `#sidebar` with no overlapping scrolling content skip `onScroll` repaints and `drawDom()` completely during page scroll.
  - **Fast-scroll IO hardening (`src/dom/material.js`, `src/glass/glass-layer.tsx`)**: Aligned both `createMaterial` and `attachGlassLayer` `IntersectionObserver`s on `rootMargin: '200px 0px'`, initialized `view.visible` synchronously via `isNearViewport(200)`, and added scroll-frame visibility recovery so fast scroll-to-top never stalls cards on a `0×0` canvas.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (166/166 passing, including 4 new tests in `test/material-scroll-and-io.test.mjs`), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.4.tgz`, 123 files, SHA-256 `B793A13C6B1DC40B926394551EADF2574C11D8655075654F36AAAEAA55CB94F1`).
  - Live Chromium verification (`http://127.0.0.1:8791/`, `1280×860`, 0 console/page errors) across Light & Dark `#/actions` topbar scroll refraction (lower card borders + blue button rim reflection clearly visible) and `#/catalog` 3× fast scroll down/top recovery (`13/13` visible hosts with `data-glass-ready`, `0` `0×0` canvases).

## `0.5.3` fullscreen video speed menu backdrop & cinema dark fallback (`main`, 2026-12-29)

- **Fullscreen backdrop snapshot fix**:
  - Updated `drawDom()` in `src/glass/dom-snapshot.ts` so whenever `root === document.body` and `document.fullscreenElement` is active, snapshot traversal starts at `document.fullscreenElement` directly (preventing non-fullscreen ancestors from pruning the fullscreen element and preventing underlying page cards/sidebars from painting over fullscreen video).
  - Updated `createMorph()` in `src/glass/glass-popup.tsx` so popup panels inside a fullscreen `backdrop` element (or contained within `backdropEl`) snapshot `backdropEl` directly, and `glass-backdrop` invalidates and repaints `panelPage` / `panelView` alongside `triggerView`.
  - Wired `fullscreenchange` in `src/media-player.tsx` to refresh video glass snapshots immediately and on the next animation frame, tagged `.tblu-player__rates` with `data-player-kind={kind}`, and styled video Frosted/Solid/reduced-transparency speed popups in dark cinema tones (`src/styles.css`) so fullscreen light-mode menus no longer flash white over dark video.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (162/162 passing), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.3.tgz`, 123 files, SHA-256 `800831EF44DD317BAA8BDAE0BFD69019937034C67856B98F59F4C34877814EE4`).
  - Inline Light Frosted dark speed menu verified visually in Chromium (`http://127.0.0.1:8791/#/media`, 0 console/page errors; native `Element.requestFullscreen()` is ignored by the embedded webview host, so real desktop browser fullscreen verification is performed directly by the user).

## `0.5.2` video player true-backdrop glass refraction & speed menu contrast (`main`, 2026-12-29)

- **Video player glass backdrop fix (`MediaPlayer kind="video"`)**:
  - Scoped `.tblu-player[data-kind=video]` surface tokens (`background: #000`, `--glass-surface: #000000`, `--tblu-panel: #14161a`, `--tblu-frost-background: rgb(16 18 22 / 34%)`, `--tblu-frost-filter: blur(12px) saturate(1.35)`) with explicit solid-mode opaque override (`:root[data-tblu-material=solid] .tblu-player[data-kind=video] .tblu-glass-base`), and replaced the 82% webpage-background scrim on `.tblu-player__body` with a neutral cinema bottom gradient (`linear-gradient(transparent, rgb(0 0 0 / 50%))`).
  - Extended `GlassSurfaceContext` (`src/glass/glass-layer.tsx`), `createMorph` (`src/glass/glass-popup.tsx`), and `MediaPlayer` (`src/media-player.tsx`) with scoped `backdrop: '.tblu-player'` snapshots, `dark.tintColor` propagation, and a `glass-backdrop` invalidation event driven by video frame decode (`loadedmetadata`/`loadeddata`/`canplay`/`seeked`/`play`/`pause`/`ended`) plus ~30fps playback RAF updates.
  - Raised dark popup card tint floor (`cardCover >= 0.56` with `cardTint = darkRgb`) and added bright dark-tone selected speed accent styling so `.tblu-player__rates` maintains WCAG AA legibility even where its top edge extends above the video onto a light page.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (162/162 passing), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.2.tgz`, 123 files, SHA-256 `0C71ACA4DF8FF9C3A72397515D7A93CF322C50AF2289BFC67CD8A857816AD9C0`).
  - Live Chromium verification (`http://127.0.0.1:8791/#/media`, `1280×800` / `1280×900`, 0 console/page errors) across Light & Dark Liquid Glass (paused, playing, and `1×` -> `1.5×` speed menu), Light Frosted Glass, and Light Solid modes.

## `0.5.1` 4px spatial rhythm, layout geometry & anti-slop visual restraint (`main`, 2026-12-29)

- **Spatial tokens & craft standards**:
  - Defined the full 4px spacing scale (`--tblu-space-1` .. `--tblu-space-8`: `4 / 8 / 12 / 16 / 20 / 24 / 32 px`) across both `src/styles.css` and `src/dom/tokens.css` (guarded in `test/package-contract.test.mjs`), snapped component/Studio padding, margin, gaps, and concentric radii (`16px`) onto the 4px grid, and documented spacing/proximity/concentric-radius and anti-slop rules inspired by `gwevans/skills` (`deslop-ui`) in `DESIGN_SYSTEM.md` and `docs/BOOKMARK_ADAPTATION_GUIDE.md`.
- **Anti-slop visual restraint (React + DOM)**:
  - Removed glowing dot halos from `Timeline` (8px cap-aligned dots + 1px rail), removed boxed blue icon badges and heavy nested drop shadows from `StatCard`, calmed `EmptyState` and `Dropzone` resting icon containers to neutral surfaces (accent only on active drag-over), replaced purple/cyan neon hero gradients and `Sparkles` icon in Studio with restrained monochrome architectural planes and `Shapes`, and removed dead legacy CSS rules.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (162/162 passing), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.1.tgz`, 123 files, SHA-256 `941B482199BEA22209475F6578A4EEEB2A3B655A93B0F4C6BC22CD6CDDC77090`).
  - Live Chromium verification (`http://127.0.0.1:8791/`, `1280×900`, 0 console/page errors) across Dark & Light Frosted Overview, `#/workflow` (`Timeline` / `Stepper` / `AvatarGroup`), `#/content` (`StatCard`), and `#/feedback`.

## `0.5.0` clean pre-1.0 SemVer & five new exported primitives (`main`, 2026-12-29)

- **Standard pre-1.0 SemVer (`0.y.z`)**:
  - Updated `scripts/check-contract.mjs`, `test/package-contract.test.mjs`, and `docs/RELEASES.md` so all pre-1.0 versions use clean SemVer `0.y.z` without `-rc.xx` suffixes.
- **Five newly exported `@tblu/ui` primitives & Studio dogfooding**:
  - Exported `Dropzone` / `filterDroppedFiles` (`src/dropzone.tsx`), `AvatarGroup` (`src/avatar.tsx`), `Tag` (`src/tag.tsx`), `SplitPane` / `clampSplit` (`src/splitter.tsx`), and `CodeBlock` (`src/code-block.tsx`) with full `.d.ts` declarations and DOM CSS parity (`.tblu-chip`, `.tblu-dropzone`, `.tblu-code-block`).
  - Dogfooded across Studio (`detail-controls.tsx`, `detail-data.tsx`, `detail-tools.tsx`, `conversation.tsx`), upgraded `Explorer` empty folder and `Queue` warning states to `EmptyState` and `Alert`, and refined `AvatarGroup` overlap opacity and spacing.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (162/162 passing, including `test/dropzone-and-splitter.test.mjs` and pre-1.0 SemVer + `.d.ts` + DOM CSS parity contract assertions), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.0.tgz`, 123 files, SHA-256 `5399D3383C7A2B06CB56BBAFE467C35EE0290382DB8108FB3BA7B49BBFD7A1DA`).
  - Live Chromium verification (`http://127.0.0.1:8791/`, `1280×900`, 0 console/page errors) across `#/navigation` (`SplitPane` keyboard resize), `#/collections` (symmetric bordered `DescriptionList` & `AvatarGroup`), `#/content` (`CodeBlock` + `CopyButton`), `#/workflow` (`Board` `<Tag dot>`), and `#/media` (`Dropzone`).

## `0.5.0-rc.1` five workflow & data primitives, DOM CSS parity & Suspense skeleton polish (`main`, 2026-12-29)

- **Five newly promoted exported `@tblu/ui` primitives**:
  - Exported `OtpInput` (`src/otp-input.tsx`), `Stepper` / `resolveStepStatus` (`src/stepper.tsx`), `Timeline` (`src/timeline.tsx`), `DescriptionList` (`src/description-list.tsx`), and `CopyButton` (`src/copy-button.tsx`) with full `.d.ts` declarations, DOM CSS parity (`.tblu-steps`, `.tblu-timeline`, `.tblu-dl` in `src/dom/patterns.css`), and Studio dogfooding across `form-examples.tsx`, `workflow.tsx`, `detail-panels.tsx`, and `detail-data.tsx`.
  - Upgraded lazy `<Suspense>` route fallbacks in `src/studio/detail-page.tsx` from plain text to `<Spinner size="sm" />` + `<Skeleton lines={2} />`.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (160/160 passing, including `test/stepper.test.mjs` and `.d.ts` + DOM CSS parity assertions in `test/package-contract.test.mjs`), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.5.0-rc.1.tgz`, 119 files, SHA-256 `397319758B94BE69C46FE4461B45D1D468C8326F0D0A6D2F879DA1E2AD528825`).
  - Live Chromium verification (`http://127.0.0.1:8791/`, `1280×900`, 0 console/page errors) across `#/forms` (`OtpInput` auto-advance & Backspace), `#/workflow` (`Stepper` advance/click-back, `Timeline`, `Wizard`, `History`), `#/collections` (`DescriptionList`, followed by symmetric 1px bordered grid hairline refinement), and `#/content` (`CopyButton` click-to-copied feedback).

## `0.4.0-rc.2` stability hardening & light/dark aesthetic refinement (`main`, 2026-12-29)

- **Stability & runtime performance**:
  - Split `paintHover()` in `src/glass/surface-light.ts` into batched Read and Write phases to eliminate per-frame layout thrashing, short-circuited pointermove RAF scheduling in `solid` / `data-glass-light=off` / hidden tabs (`visibilitychange`), and skipped `[data-disabled]:not([data-disabled=false])` hosts.
  - Added hidden-tab RAF pausing (`visibilitychange`), immediate CSS fallback activation on `webglcontextlost` with clean restoration on `webglcontextrestored`, and safe 2D context null handling in `src/glass/controls/glass/runtime.ts`.
  - Fixed `syncPortalTheme()` in `src/dom/overlays.js` to remove deleted `data-tblu-*` attributes and clear stale `data-glass-popup` attributes when switching out of `liquid`.
  - Guarded `Pagination` / `paginationWindow` and `NumberStepper` against `NaN` / `Infinity` and dynamically tightened bounds.
- **Aesthetic polish (Light & Dark × Liquid / Frosted / Solid)**:
  - Lowered specificity of base frosted/solid surface rules with `:where(...)` in `src/styles.css` so active `RadioItem` and `Pagination` accent states render cleanly in Light Frosted and Solid modes.
  - Moved `RadioItem` `:focus-visible` ring from the inner 17px radio dot onto the outer `.tblu-radio-item` pill/card; enhanced `GlassTabs` and DOM `.tblu-tabs-slider` contrast & top specular highlight; boosted Light-mode non-liquid slider thumb shadow separation, calibrated nested `StatCard` elevation (React & DOM), and improved disabled button legibility in Light Solid mode.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (158/158 passing), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.4.0-rc.2.tgz`, 114 files, SHA-256 `49F93FEFFE905CDC2FE87561AFD1F27F6117D82A34356728692FD970C2C978C6`).
  - Live Chromium visual verification across Light Frosted (`#/navigation`, `#/forms`, `#/content`), Light Solid (`#/actions`), and Dark Frosted (`#/forms` keyboard Tab focus on `RadioItem`) with 0 console/page errors.

## `0.4.0-rc.1` A11y & DOM motion hardening + six first-class primitives (`main`, 2026-12-29)

- **Latent A11y, DOM material & nonlinear motion fixes**:
  - Wired explicit `aria-labelledby` / `aria-describedby` in `src/glass/controls/Switch.tsx`, and explicit `aria-label` fallbacks in `GlassActionButton`, `GlassDropdownMenuTrigger`, and `GlassPopoverTrigger` so controls expose reliable non-empty accessible names in Chromium's ARIA tree.
  - Forwarded theme lens optics (`--tblu-lens-blur`, `--tblu-refraction`, `--tblu-dispersion`) into `createMorph` inside `src/dom/material.js`, observed `materialRoot` while DOM popovers are open in `src/dom/overlays.js` to destroy stale liquid surfaces immediately on material switch, fixed `openDialog` `currentScale === 'none'` animation and upgraded non-liquid DOM popups/dialogs to nonlinear spring motion (`src/dom/liquid-popup.js`, `src/dom/feedback.js`), added a sliding active indicator (`.tblu-tabs-slider` + `ResizeObserver`) to DOM `mountTabs` (`src/dom/patterns-navigation.js`), and paired `-webkit-backdrop-filter` before `backdrop-filter` across remaining DOM rules (`src/dom/primitives.css`, `src/dom/components.css`).
- **Six newly promoted exported `@tblu/ui` primitives + Studio dogfooding**:
  - Exported `RadioGroup` / `RadioItem` (`src/radio-group.tsx`), `NumberStepper` (`src/number-stepper.tsx`), `PasswordInput` (`src/password-input.tsx`), `Pagination` / `paginationWindow` (`src/pagination.tsx`), `Separator` (`src/separator.tsx`), and `StatCard` (`src/stat-card.tsx`) with full `.d.ts` declarations, DOM CSS parity (`.tblu-separator`, `.tblu-stat-card`), and Studio dogfooding across `form-examples.tsx`, `detail-controls.tsx`, `detail-data.tsx`, and `foundations.tsx`.
- **Verification**:
  - `npm run check`, `npm run build:library`, `npm test` (156/156 passing, including `test/pagination-window.test.mjs`, DOM `mountTabs` slider geometry/animation tests, and contract assertions for all six `.d.ts` declarations and DOM CSS selectors), `npm run build`, and `npm pack --ignore-scripts` (`tblu-ui-0.4.0-rc.1.tgz`, 114 files, SHA-256 `34EA10CF19305EAAD2CD176FEE42BB0F5B4CA6A9A6A59C14CC28FBBEDC1FBDE0`).
  - Live Chromium verification (`http://127.0.0.1:8791/`, `1280×900`, 0 console/page errors) across both Frosted Glass and Liquid Glass modes covering `#/forms`, `#/actions`, `#/navigation`, and `#/content`, followed by visual inspection and full-width alignment polish on `PasswordInput` and `NumberStepper`.

## `0.3.0-rc.2` – `0.3.0-rc.6` hardening, standalone DOM CSS & material parity (`main`, 2026-12-24 – 2026-12-27)

- **Frosted nested inset isolation, sidebar clip fix & concentric tab radii (`0.3.0-rc.6`)**:
  - Registered `--tblu-direct-light`, `--tblu-light-inset`, and `--tblu-light-width` with `inherits: false` in `src/glass/surface-light.css` and explicitly wrote `0px` / `1px` on borderless hosts in `src/glass/surface-light.ts` so bordered cards and sidebars never leak `-1px` edge-light inset into nested borderless nav links or buttons (regression-tested in `test/surface-light.test.mjs`).
  - Added non-shifting clip clearance to `.tblu-sidebar__branch > div` and simplified `.tblu-sidebar__link[aria-current=page]` to a single unified edge in `src/styles.css`, and matched `.tblu-glass-tabs__item` inner corners concentrically (`max(0px, calc(var(--tblu-tabs-radius, 999px) - 4px))`) in `src/glass/glass-tabs.css`.
  - Verified live in Chromium (`http://127.0.0.1:8791/`, 0 console/page errors) and 152/152 automated tests.

- **Material parity, proximity lighting, nonlinear non-liquid motion & DOM `disabled` loop fix (`0.3.0-rc.5`)**:
  - Guarded `src/dom/controls.js` (`control.disabled`, `control.checked`, `data-disabled`/`data-readonly`/`data-invalid`) and `src/dom/continuous-range.js` against redundant writes so disabled `.tblu-switch` and `input[type=color]` elements never trigger a `MutationObserver` microtask loop (covered by `test/controls-disabled-loop.test.mjs`).
  - Upgraded `src/glass/surface-light.ts` + `surface-light.css` to 96px proximity edge illumination (`--tblu-hover-proximity` + `circle 118px` specular glow) so frosted surfaces illuminate smoothly as the cursor approaches before entry, while remaining silent in `solid` mode.
  - Wired `useGlassCanvas` and `dom/checkbox-lens.tsx` to disable WebGL lenses in `frosted` / `solid`, polished `RangeSlider` (all 5 sizes `xs`–`xl`, continuous drag, width fallback, and `[data-disabled=""]` visual state), `RangeInterval`, `Switch`, and `Checkbox` fallbacks, stopped liquid glass leaks in `GlassLayer` (`material="tinted"`), `GlassActionButton` (`sweepPage`), `GlassSlideToConfirm` (membrane bulge / gooey fill neck), and `GlassToaster` (`gather`), and added nonlinear spring motion to `GlassTabs` (`.tblu-glass-tabs__slider`), `GlassPopup` (`[data-glass-popup][data-glass-off]`), and non-liquid interactive buttons.
  - Verified live in Chromium across `frosted`, `solid`, and `liquid` modes (`http://127.0.0.1:8791/`, 0 console/page errors) plus 152/152 automated tests.
- **Standalone DOM notifications (`0.3.0-rc.4`)**: Migrated `GlassToaster`, `GlassToast`, `ToastHead`, `ToastCorner`, `TypeIcon`, `GlassReveal`, and `GlassSwap` from Tailwind utility strings to semantic CSS rules in `src/glass/toast-effects.css` (imported by both `@tblu/ui/styles.css` and `@tblu/ui/dom/styles.css`), making `@tblu/ui/dom` + `@tblu/ui/dom/styles.css` 100% self-contained with zero Tailwind stylesheet requirement for DOM consumers.
- **Zero runtime `@layer` pollution (`0.3.0-rc.3`)**: Removed `@layer components` from runtime-injected `GLASS_CSS` (`src/glass/glass-layer.tsx`), moved React default `[data-glass-host]` positioning into `src/styles.css`'s `@layer components` using `position: var(--tblu-surface-position, relative)`, and restricted `attachGlassLayer()` to only elevate `position: static` hosts (restoring on teardown), preserving `fixed` / `sticky` / `absolute` hosts in layered DOM apps.
- **Frosted overlay `backdrop-filter` & dialog centering (`0.3.0-rc.2`)**: Standardized `-webkit-backdrop-filter` before `backdrop-filter` across all DOM and React stylesheets so LightningCSS preserves both properties in every compiled rule (guarded by `test/package-contract.test.mjs`), scoped `.tblu-overlay-panel[data-glass-popup]` backdrop resets to active liquid popups, raised frosted overlay surface opacity (`--tblu-frost-overlay-background`), and explicitly centered `dialog.tblu-dialog` (`inset: 0; margin: auto; height: fit-content;`).
- **Frosted hover edge specular alignment (`f24df29`)**: Added `@property --tblu-direct-light` smooth fade-out, dynamic `--tblu-light-inset` / `--tblu-light-width` border alignment in `surface-light.ts` (covered by `test/surface-light.test.mjs`), theme-calibrated specular tokens (`--tblu-hover-light-core` / `--tblu-hover-light-color`) wired to both React and DOM accent tokens, and moved `.tblu-record` hover/selected fill to `::after`.
- **Automated suite**: 152/152 unit & contract tests passing (`npm run check`, `npm run build:library`, `npm test`, `npm run build`, `npm pack --ignore-scripts`).

## `0.3.0-rc.1` release-candidate verification (2026-12-23)

- **Unified loading motion & Studio dogfooding**: Unified all circular loaders across `CircularProgress`, `Spinner`, `GlassButton`, `GlassActionButton`, `GlassSlideToConfirm`, `GlassToast`, and DOM `.tblu-spinner` onto a single `pathLength="100"` 1.45s orbital breathing sweep; added `FormField` & `Kbd` primitives and replaced remaining ad-hoc Studio avatars, alerts, empty states, and fields with exported `@tblu/ui` components.
- **Core primitives, DOM parity & TypeScript DX**: Added `Alert`, `EmptyState`, `Avatar` (`avatarInitials`), `GlassTooltip`, and `RangeSlider` `size="xs"`, added full `@tblu/ui/dom` TypeScript declarations (`library/types/dom/index.d.ts`), brought DOM CSS parity to `library/dom-styles.css`, unified WebGL glass rim lighting across all container heights, fixed `DataTable` header backdrop halo & straight inset row dividers, and fixed `CircularProgress` `pathLength="100"` smooth indeterminate motion & 1:1 determinate sync.
- **Zero-Web-Awesome DOM layer**: Replaced legacy `wa-popup`, `wa-tooltip`, `wa-switch`, `wa-color-picker`, `wa-tab-*`, and `wa-tree*` adapters in `src/dom/` with dependency-free native DOM primitives (`src/dom/anchor-popup.js`, ARIA switches/tabs/trees, popover color picker), stripped `@awesome.me/webawesome` from `package.json`, CSS, and notices, and added contract bans in `scripts/check-contract.mjs` while keeping all `@tblu/ui/dom` public APIs intact (`library/dom-styles.css` reduced from 122.54 kB to 64.43 kB).
- **Progress, loading & Miuix-inspired primitives**: Added `Progress`, `CircularProgress`, `Spinner`, `Skeleton`, `GlassButton` `loading`/`loadingLabel`, `SectionTitle`, `ListGroup`, `ListRow`, `FloatingToolbar`, and `Switch`/`ColorField` `hideLabel`; integrated into Studio Settings, Feedback, and Collections bulk actions.
- **Root migration (`@tblu/ui`)**: Flattened `next/` directly into the repository root (`src/`, `licenses/`, `scripts/`, `test/`, `dist/`, `library/`), unified `package.json` and `package-lock.json` under `@tblu/ui`, merged `next/test/*` into root `test/`, updated `.github/workflows/ci-pages.yml` and `scripts/check-contract.mjs`, and removed `next/`.
- **Reproducible library build & packaging**: Scoped Tailwind v4 scanning in `src/styles.css` to `source(".")`, normalized `library/engines.css` to LF, externalized `@ui-sdk/core` in `vite.dom.config.ts`, generated TypeScript declarations for `@tblu/ui/dom/view-switch`, expanded `scripts/check-contract.mjs` to scan all of `src/`, and split Studio vendor chunks in `vite.config.ts` so `npm run build` completes with zero chunk-size warnings.
- **Unified `frosted` material**: Aligned `'liquid' | 'frosted' | 'solid'` across DOM (`src/dom/theme.mjs`, `index.js`, `tokens.css`, `styles.css`, `toast-host.tsx`) and React (`src/styles.css`, `glass-badge.tsx`, `glass-dialog.tsx`), including `prefers-reduced-transparency` and `forced-colors` fallbacks and clean `destroy()` restoration.
- **Live browser QA across all 55 Studio sections**: Audited Desktop (`1440×850`, Dark & Light) and Narrow (`375×667`) viewports in Chromium against the running Studio (`http://127.0.0.1:8791`). Fixed popup animation sub-stepping (`engine.ts`), dialog scrim & backdrop separation (`glass-dialog.tsx`), static `GlassBadge` top-edge refraction ghosting (`glass-badge.tsx`), `GlassSearch` empty-query command listing / `Escape` propagation / inline completion overlap (`glass-search.tsx`), persistent triggers (`selection.tsx`, `detail-controls.tsx`, `glass-popover.tsx`, `detail-panels.tsx`), and narrow-screen CodeMirror MergeView stacking (`engines.css`).
- **Limits**: Local working tree only — no push, merge, tag, or release has been created. Verification covers Chromium desktop/narrow views, unit tests, contract checks, and reproducible builds; it does not claim full screen-reader, touch-device, RTL, or cross-browser matrix certification.

## Earlier historical records

Latest pre-handoff evidence is in the [October 30–31 slider, time, drawer and media review](REVIEW-2026-10-31.md): 124 passing tests, a successful build, and actual desktop/narrow-browser checks. It also records remaining environment and localization coverage limits.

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
