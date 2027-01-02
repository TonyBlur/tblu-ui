# Design system contract

The only component source is `src/`. Use the same renderer, shape preferences and tokens for every interaction in the studio, adapters and host integrations. Confirm hover, press, release, keyboard focus, disabled state and reduced motion in both themes. Check narrow layouts and live drag feedback locally before delivery. Keep one canonical example per catalog ID.

This file defines how tblu-ui is used and extended. The consuming application must follow the same contract across every screen. New visual rules belong in the framework, with a studio example and verification, before they are used by the application.

## Ownership and cascade layers

The stylesheet declares the following layer order:

```css
@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components;
```

The application owns content, data, permissions, routes, layouts, and placement of controls. It may set section spacing and content typography in `@layer app`. tblu-ui owns control dimensions, material, colors, borders, shadows, corner treatment, selected/focus states, and feedback.

Do not add unlayered application rules that override framework controls. Do not copy framework CSS into a screen, mix icon packs, introduce an alternative menu renderer, or selectively enable material on unrelated controls. If a reusable exception is justified, add a named component or variant to tblu-ui and update this contract.

The normal integration path is:

1. Import `@tblu/ui/styles.css` (React) or `@tblu/ui/dom/styles.css` (DOM) once.
2. Add `.tblu-ui` to the application host.
3. Initialize `mountUI()` once per root.
4. Apply preferences through `ui.setTheme()`.
5. Render all controls with the component contract below.
6. Use `ui.refresh()` when an explicit refresh is needed after DOM changes.
7. Call `ui.destroy()` when the host is removed.

Mounting the same root returns its current instance. Do not mount competing material or control adapters on that root.

## Optical material, type and motion

- Follow the [Dinggao optical examples](https://github.com/VaneAi888/dinggao-ui) for a restrained backdrop, optical highlights at the surface edge and different refraction distances for red, green and blue. tblu-ui samples the live DOM backdrop through a rounded bevel map. At 12% dispersion the channel scales are 1.12, 1.00 and 0.88 times the base scale. Setting dispersion to zero uses one displacement pass.
- Follow the [Liquid Glass UI screen layout](https://liquidglass.onemorethink.dev/docs/layout) by reserving pronounced optical effects for controls and focal samples. Keep reading surfaces subdued, align controls within rows and use the same spacing scale. Unsupported backdrop filtering and reduced transparency retain an opaque, readable surface.
- Use locally bundled Cal Sans for display headings, Geist for controls and body copy, and Geist Mono for code and measurements. The type tokens include CJK and system fallbacks.
- Use an elastic selection lens for grouped view switches, a wider thumb while dragging a liquid range, and trigger-relative spring expansion for liquid menus. Keep the material stationary on ordinary hover and honor reduced-motion preferences.
- Apply `data-tblu-optics="lens"` to the few surfaces that need RGB refraction. Cards and ordinary controls use tint and edge highlights. A popup has one frosted surface with flat action rows. Liquid menus stretch from the trigger through a temporary neck, and reduce to immediate transitions when motion is disabled.
- Desktop navigation supports full width, icon rail and hidden modes. Narrow screens use a drawer and resume the saved desktop mode when widened.

## Shared tokens

Shape is configurable per component family through `ui.setTheme({radii:{...}})` and the `--tblu-radius-*` tokens. Sidebar navigation options default to 14px rounded rectangles. Button, icon button, input, textarea, tag, menu surface, menu item, sidebar item, card, panel, dialog, table body, floating table header, tab, checkbox, switch track, tooltip and toast shapes must remain independent. Native adapters and Web Component parts consume the same family tokens; nested optical layers inherit the surface geometry. See the API shape contract and the studio's dedicated Component shapes page.

| Family | Public examples | Rule |
| --- | --- | --- |
| Surface Depth | `--tblu-surface-canvas`, `--tblu-surface-sunken`, `--tblu-surface-base`, `--tblu-surface-elevated` | Four-tier surface ladder shared identically by React and DOM (`canvas -> sunken -> base -> elevated`). |
| Color & Contrast | `--tblu-ink-primary`, `--tblu-ink-secondary`, `--tblu-ink-tertiary`, `--tblu-accent-base`, `--tblu-success`, `--tblu-warning`, `--tblu-danger` (+ `-soft` / `-border`) | Single canonical palette (`src/tokens/foundation.mjs`) verified for WCAG 2.1 AA/AAA contrast on base surfaces; never hardcode per-screen semantic hex values. |
| Borders & Elevation | `--tblu-border-subtle`, `--tblu-border-default`, `--tblu-border-strong`, `--tblu-highlight-top`, `--tblu-shadow-1..3` | Use three hairline border tiers, top catchlight rim, and layered key+ambient shadows instead of heavy single drop shadows. |
| Geometry | `--tblu-radius-control`, `--tblu-radius-card`, `--tblu-radius-panel` | Geometry is a system rule; do not replace it on an individual control. |
| Size | `--tblu-control-sm`, `--tblu-control-height`, `--tblu-control-lg` | Small: 32 px; medium: 40 px; large: 48 px. Text and icon controls at the same size have equal height. |
| Typography | `--tblu-font-body`, `--tblu-text-xs` .. `--tblu-text-2xl`, `--tblu-tracking-tight/normal/wide` | Base type scale belongs to the framework with tabular numerals on counters/metrics and balanced wrapping on headings. |
| Spacing | `--tblu-space-1` .. `--tblu-space-8` | Strictly use the 4px spatial grid (`4 / 8 / 12 / 16 / 20 / 24 / 32 px`). Do not invent arbitrary odd-pixel gaps (`7px`, `9px`, `13px`, `15px`, `25px`). |
| Motion | `--tblu-duration-press/exit/enter/modal`, `--tblu-motion-enter`, `--tblu-motion-exit`, `--tblu-ease` | Use shared asymmetric timings (exit faster than enter) and honor both explicit and system reduced-motion preferences. |
| Material | `--tblu-lens-blur`, `--tblu-lens-brightness`, `--tblu-frost-sheen`, `--tblu-shadow-control`, `--tblu-shadow-floating` | Liquid Glass separates floating chrome/controls (`surfaceRole="chrome"`, `liquidOptics`) from calm reading cards (`surfaceRole="content"`, `liquidContentOptics`). Frosted uses satin top sheen + `saturate(1.42)`; Solid uses crisp hairline borders + hover/press tactility without double-stacked shadows. |
| Focus | `--tblu-focus-ring` | Unified double-ring `:focus-visible` (`2px` base-surface offset + `2px` `--tblu-accent-base` outer ring, preserving `forced-colors` `Highlight` outline) across React and DOM. |

Public API preferences are validated and applied consistently. Treat implementation-only optics variables as private. A token change affects the whole theme and must be reviewed across the state matrix.

## Spatial rhythm, layout geometry, and craft restraint

Inspired by disciplined human-interface craft and anti-slop design standards (such as [`gwevans/skills` `deslop-ui`](https://github.com/gwevans/skills)), every screen and component in `@tblu/ui` and its consumers must earn every pixel of chrome, border, color, and copy.

### 1. Spatial grid (`padding`, `margin`, `gap`)

- **4px base scale**: Use `--tblu-space-1` (`4px`), `--tblu-space-2` (`8px`), `--tblu-space-3` (`12px`), `--tblu-space-4` (`16px`), `--tblu-space-5` (`20px`), `--tblu-space-6` (`24px`), and `--tblu-space-8` (`32px`). Reserve `2px` / `6px` strictly for micro-optical baselines (such as form label-to-input tightness or icon cap-height alignment).
- **Prefer `gap` over ad-hoc margins**: Containers own rhythm between children via `display: flex | grid` + `gap`. Child elements must not carry arbitrary `margin-top` / `margin-right` hacks that break reusability across layouts. Reserve `margin` for page-level section flow (`margin-bottom: var(--tblu-space-6)` on page headings) and explicit centering (`margin: auto`).
- **Proximity ratio (`1 : 2 : 3+`)**: Related items stay closer than unrelated groups:
  - Label → its own control: `4px–6px`
  - Controls inside one toolbar / row / chip group: `8px` (`--tblu-space-2`)
  - Sibling fields or list items inside a card: `12px` (`--tblu-space-3`)
  - Card internal sections / grid gutter: `16px` (`--tblu-space-4`)
  - Card & panel padding: `16px` compact, `20px` comfortable, `24px` spacious / dialogs (`--tblu-space-4` .. `--tblu-space-6`)
  - Distinct page sections / header-to-content break: `24px–32px` (`--tblu-space-6` .. `--tblu-space-8`)
- **Concentric corner geometry**: Nested rounded surfaces follow $R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{padding})$ (for example, a `24px` card with `16px` padding frames `12px–16px` inner regions; a `999px` pill tab bar with `4px` padding frames `calc(R - 4px)` inner pills).

### 2. Anti-slop visual restraint ("Less UI, more intent")

- **No nested boxes or border spam**: Prefer whitespace, alignment, and typography weight over wrapping every sub-group in another bordered card. Never stack a heavy floating drop shadow inside an already-bordered card.
- **No decorative icon badges or clichés**: Do not wrap routine card icons (`StatCard`, `EmptyState`, `Dropzone`, directory rows) in loud accent-colored square badges when neutral monochrome surfaces communicate clearly. Never use decorative sparkle icons (`Sparkles`), purple/cyan neon hero gradients, pulsing status dots, glowing dot halos, or arbitrary colored left accent strips on cards.
- **Meaningful color only**: Accent color (`--tblu-accent`) is reserved for active selection, keyboard focus, primary intent, and live interactive feedback (such as an active drag-over target). Static resting surfaces stay calm and neutral.
- **One primary action per view or group**: Restrict each form, toolbar, or dialog footer to at most one filled primary button (`primary` / `solid`), keeping supporting actions quiet or secondary.
- **Actionable copy, zero filler**: Cut redundant sublabels, marketing filler, and decorative subtitles nobody reads. Button labels name the concrete action ("Save draft", "Create bookmark"), never vague verbs ("Submit", "Proceed"). Display each fact once.
- **Defensive layout sizing (zero CLS)**: Reserve stable heights and widths for async loading states (`Skeleton`, `Spinner`), dynamic counters (`font-variant-numeric: tabular-nums`), and hover/press transitions (`scale` instead of changing borders/padding) so content never jumps.

## Component contract

| Component | Required markup | States and behavior |
| --- | --- | --- |
| Text action | `.tblu-button` on a semantic `button` or link | Pill shape. `data-tblu-size="sm\|md\|lg"`; `data-tblu-variant="primary\|secondary\|quiet\|danger"`. |
| Icon action | `.tblu-icon-button` on a semantic `button` or link | Circular, same height as the matching text action. A meaningful accessible name is required. |
| Card | `.tblu-card`, `data-tblu-surface="card"` | Content grouping. `data-tblu-elevation="1\|2"` indicates hierarchy; level 2 is reserved for raised emphasis. |
| Panel | `.tblu-panel`, `data-tblu-surface="panel"` | Floating/grouped UI; preserves shared radius, material, shadow, and focus language. |
| Positioned surface | `--tblu-surface-position: fixed` or `sticky` | Applications choose positioning; decoration defaults to relative positioning. Use this token for pinned sidebars, floating headers and notifications. |
| Field | `.tblu-field` on a label/group; a visible label plus input/textarea | Keep label, hint, and error associated with the control. `aria-invalid` and `aria-describedby` convey errors. |
| Select | Native `<select>` within the field | Automatically enhanced by `mountUI()`; use real options, values, disabled state, and native change events. |
| Color picker | Native `<input type="color">` within the field | Automatically enhanced through the same adapter; the source value remains a six digit hex color. |
| Switch | `.tblu-switch` label containing a native checkbox and visible text | Automatically enhanced; use `.checked` and native change events. Never use a switch for a one-time action. |
| Checkbox | `<input type="checkbox" class="tblu-checkbox">` | Native checked, disabled, and indeterminate semantics. Multiple selection belongs to checkboxes. |
| Radio/segments | `.tblu-segments` / native radio group or `GlassTabs` | Mutually exclusive choices. The shared control contract standardizes the component family. |
| Range | `<input type="range" class="tblu-range">` | Visible label and associated output. Arrow key operation must remain available. |
| Chip | `.tblu-chip` | Compact metadata. Use a button when interactive; static text must not pretend to be a button. |
| Tabs | `.tblu-tabs` plus semantic `tablist`, `tab`, `tabpanel` roles | App owns active content. Maintain `aria-selected`, `aria-controls`, and roving tabindex. |
| Table | `.tblu-table` inside `.tblu-table-scroll` | Semantic headers (mark sticky glass headers with `data-glass-skip`), straight inset row dividers, and vertically aligned cells. Selection uses native checkboxes and `aria-selected` on rows. |
| Scrolling | Native scroll container or `.tblu-scroll` | Use the global theme scrollbar. Avoid nested scroll regions without a clear purpose. |
| Action menu | `openMenu(anchor, { items, label })` | Shared panel and glyphs, keyboard navigation, disabled/danger options, dismissal. |
| Contextual popover | `createPopover(anchor, { content, title, placement })` | Use a real content Node and an accessible title. Avoid inserting untrusted HTML. |

`primary` is the main action for a group; `secondary` is a supporting action; `quiet` is a low emphasis action; `danger` signals a destructive effect. Selection is semantic state, not another action variant.

Set `aria-pressed="true"` for a persistent toggle button. Tabs use `aria-selected="true"`. A loading action uses `aria-busy="true"` and a descriptive label; disable repeated submission while work is in progress. Setting a visual class never substitutes for these attributes.

## Forms and adapter semantics

When native enhancement is enabled, select lists and color picker dialogs use dependency-free framework-styled anchored surfaces, not operating-system menus. This covers the opened surface as well as the trigger. File choosers remain browser/operating-system facilities; do not imitate a filesystem picker.

The adapter keeps the native source control in the DOM so existing `FormData`, value access, events, validation, and reset logic can continue to work. It presents the enhanced control as the focus target and keeps the native source out of the accessibility tree. The enhanced control must have the same accessible name and value as its source.

Application event handlers belong on the native control or the enclosing form. Do not attach a second handler to the enhanced control for the same business action. Do not set duplicate names on the generated controls. Update the native value when application state changes; the bridge synchronizes the presentation.

A visible `<label>` is the preferred naming method. An `aria-label` or `aria-labelledby` is required when there is no visible label. Associate errors with `aria-describedby` and set `aria-invalid` only when the value is actually invalid. Disabled state must use the native `disabled` property.

## Material and feedback

The theme offers `liquid`, `frosted`, and `solid` modes across the same component system. In liquid mode, refraction, edge illumination, tint, and depth are attached to the component's geometry. In frosted mode, backdrop blur and tint provide a clean translucent fallback without refraction. In solid mode, the same hierarchy, dimensions, semantic colors, and feedback remain available.

- Circular and pill surfaces must never display a rectangular optical boundary.
- Highlights follow the outer surface; they must not appear as a second inset box.
- Containers with scrolling must provide enough space for a child's highlight, or use the framework's tabs/menu wrapper.
- Hover changes emphasis without moving icons upward.
- Pointer press gives a brief depression, and restores on release/cancel.
- Pointer feedback must not remain after leaving an inactive control.
- Focus-visible treatment is reserved for keyboard navigation and must remain legible.
- Dark material preserves readable foreground contrast by darkening the sampled background; light material brightens it.

The material lifecycle owns observers, geometry refresh, and cleanup. Never leave duplicate rim layers or observers attached after a screen is rebuilt.

## Icons

Use Lucide for both React and the DOM icon registry. Keep SVG child geometry intact when removing the outer dimensions. Controls supply accessible names.

Do not download a second icon pack, use emoji as action glyphs, or paste an unrelated SVG into a framework control. Add a missing icon to the shared registry with its license attribution and a consistent 24 px geometry.

## Overlay behavior

Anchored surfaces must flip or shift to stay inside the viewport. Menu panels and items use their independent shape tokens (28px and 14px by default) and share action dimensions. Escape and pointer interaction outside the overlay close it. Keyboard users can navigate enabled items with arrow keys, Home, and End. Initial focus waits for the surface to become visible. On Escape, focus returns to the anchor. Tab continues through native and delegated controls without escaping a parent modal or pulling focus back to the trigger. Selected actions return focus only if the application has not moved it elsewhere. Action callbacks execute synchronously inside the click before closing animations are awaited; rejected work is delivered through `onError` or `tblu-error`.

Only one active overlay is retained for a given anchor. Repeating its trigger toggles it closed. A removed anchor or `destroyOverlays(root)` releases the portal, observers, and listeners and restores author-provided ARIA attributes. Scoped themes are copied to the portal and kept synchronized without duplicating stylesheet imports.

`openMenu()` handles menu semantics. `createPopover()` provides the common surface and lifecycle; the application remains responsible for the content's semantic role, initial focus needs, and any modal behavior. Do not present a nonmodal popover as a modal dialog.

## Verification matrix

For any component or adapter change, inspect:

| Dimension | Required cases |
| --- | --- |
| Theme | Light, dark, follow system. |
| Material | Liquid, frosted, solid. |
| Interaction | Default, hover, pressed, keyboard focus, selected, disabled. |
| Async/forms | Loading, invalid, reset, programmatic value update, form submission. |
| Layout | Wide desktop, narrow phone, long labels, content overflow. |
| Accessibility | Labels, contrast, focus order, keyboard operation, reduced motion, forced colors where applicable. |
| Lifecycle | Re-render, removed source, repeated mount, destroy. |

Use meaningful automated tests for adapter semantics and state/lifecycle logic. Inspect actual browser rendering for clipping, geometry, menu placement, and shadow alignment. Passing a CSS contract check alone does not establish visual correctness.

## Migration and release policy

Before 1.0, all GitHub releases are prereleases. SemVer-suffixed builds remain prereleases at any major version. Tags stay immutable. See [release policy](docs/RELEASES.md).

The researched [112-type coverage inventory](docs/component-coverage-research.md) and [live coverage matrix](docs/COVERAGE.md) separate primitives, compositions and specialist integrations. A sample card or an engine lifecycle shell does not establish support for advanced grid, scheduler, chart or editor semantics.

Application and studio styles own layout and content typography. The framework owns control skin, focus, material, feedback and scrollbar treatment. A new variant belongs in the common component layer and its state gallery, never in a demo-only override.

A consuming application should keep one integration adapter that maps legacy markup into the public classes and attributes during migration. Track every component family in an inventory: dropdowns, buttons, cards, tables, tabs, form inputs, switches, checkboxes, radio groups, color pickers, ranges, overlays, and scroll regions.

Move common visual rules into tblu-ui, replace legacy styles with the shared contract, then remove duplicate application rules. Keep the existing behavior and form semantics covered while migrating. The adapter is a transition boundary; new code should use public classes directly.

Use a pinned Git commit, tag, or locked package version for reproducible deployments. Framework changes should include a changelog, examples, and tests. Breaking changes to tokens, markup, semantics, or API require a clear migration note and an appropriate version bump.

## View switching and foreground geometry

- Grid/list uses one shared two-icon switch with a moving selection background. It exposes the current mode, supports keyboard input and preserves collection selection.
- A floating table header stays inside its card. Only its bounded body rows scroll vertically; moving the card through the page also moves the header. Its stable optical surface is separate from horizontally scrolling headings, with a standard height of 48px. Scroll offsets must never move the optical rim.
- Masonry fills the shortest column using current card heights and preserves DOM/focus order. A later card must not be assigned below a long column while a shorter column has room.
- Sidebar navigation owns an inset scroll viewport with space below the brand/header. Negative scroll-container margins must not move scrollbars or scrolled content outside the sidebar.
- A narrow-screen navigation drawer has a visible circular close action, modal semantics, a contained Tab cycle and blocked background input/scrolling. Dismissal returns focus to its opener; crossing to desktop removes modal behavior. Use `mountResponsiveSidebar()` for the shared interaction lifecycle.
- The studio application header remains visible while its page scrolls. This does not change table headers: those remain attached to their own card and row viewport.
- Drawer panels use the shared dialog radius, menu fill and material filter. At narrow viewports they open from the bottom; on desktop they retain their authored side placement. Set `data-tblu-responsive="false"` before mounting for an intentionally fixed-placement drawer.
- Time wheels show only selectable ticks, with the selected value centered. Native time fields default to one-minute steps. The appointment example offers an explicit five-minute switch; enabling it advances an off-grid minute to the next valid tick within its bounds.
- Week selection uses complete ISO weeks grouped by calendar month, with visible date ranges and previous/next month navigation. It must not expose a 53-button annual wall.
- Media transports group play/pause, bounded ten-second skip, mute/volume, speed, elapsed time and seek on one surface. Muting preserves volume; changing sources retains playback preferences, resets progress and disables transport until metadata is ready. Video fullscreen is offered only where the browser supports it.
- Progress tracks and fills use the same height and radius. Close controls have an independent circular default. Slider previews move continuously, keep source values valid, and animate to their permitted resting position.
- Toasts, menus and dialogs use their own shape family. Elevation controls depth, not corner geometry. The default toast is a capsule and its close action follows the shared circular icon button.
- Sidebar resize grips sit 8px outside the sidebar edge by default; their larger invisible target remains draggable.
