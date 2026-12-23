# @tblu/ui package guide

Shared Liquid Glass, Frosted Glass, and Solid UI controls for React and browser DOM projects, with a bilingual component studio organized by page.

[中文说明](../README.zh.md) · [Liquid Glass renderer and components](https://github.com/bilalgursen/liquid-glass/tree/6dedc5d0e7f54b04740bf250d82dab23f9f0a72e/src/components/liquid-glass)

## Run the studio

```sh
npm ci
npm run check
npm test
npm run build
npm run build:library
npm run dev
```

The studio runs at `http://127.0.0.1:8791` and builds to `dist/`. The catalog indexes 112 component types across 55 Studio targets. All inline examples share the WebGL surface and popup renderer. Specialist demos load their engine when opened.

## Package entry points

| Entry | Use |
| --- | --- |
| `@tblu/ui` | React components and TypeScript declarations |
| `@tblu/ui/styles.css` | Compiled React component styles and local font assets |
| `@tblu/ui/dom` | DOM initialization, menus, dialogs, feedback, icons, resizable sidebar and table headers (with TypeScript declarations) |
| `@tblu/ui/dom/view-switch` | The React glass view switch mounted in a light-DOM toolbar (with TypeScript declarations) |
| `@tblu/ui/dom/styles.css` | DOM adapter tokens and component styles |
| `@tblu/ui/dom/patterns/<family>` | Forms, navigation, collections, workflows and content controllers |
| `@tblu/ui/dom/engines` | Optional FullCalendar, ECharts, Tiptap and CodeMirror integrations |
| `@tblu/ui/dom/engines.css` | Styles for specialist integrations |

Consuming applications can install a versioned local tarball built from this repository. From the repository root, run `npm run build:library` and `npm pack` to generate one, then lock the archive's SHA-512 integrity in the consumer's `package-lock.json`.

## Interaction and rendering

- Menus and dialogs use the upstream renderer for their optical surfaces. The DOM adapter keeps form submissions, element identity, focus, and overlay cleanup available to applications that render markup directly.
- All three surface materials (`liquid`, `frosted`, `solid`) are shared consistently across DOM and React layers, including reduced-transparency and forced-colors fallbacks.
- The range component shares one controls renderer for both handles. It moves continuously during dragging, preserves the width when dragging the selected band, and commits the nearest step when released.
- The desktop sidebar supports expanded, icons-only and hidden modes, with a configurable toggle cycle of two or three states. The separator accepts pointer and keyboard input. The optional desktop hover preview temporarily shows the expanded navigation while keeping the saved sidebar mode. Narrow navigation can open from either side or the bottom. The expanded side drawer can be resized when enabled.
- When checking sidebar lighting, open Settings with the component catalog expanded. The lower edges of the nearest catalog children should reflect the selected item. The distant catalog heading should stay unlit. With the catalog page selected, check the upper edges of its visible children as well.
- Theme follows the system by default, and can be set explicitly. The locale picker uses a registry of choices. The studio loads the visible page on demand, and the theme controls provide shape and optics adjustments.

## Components and local review

- Build related variants on the same component and geometry tokens. A dropdown trigger uses the button shape. The panel uses the menu surface radius. Year, month, day, hour and minute use the same scroll reel. One wheel notch advances one option. Drag previews follow the pointer. The Today and Now shortcuts update a draft until Apply. Segment indicators and badge shapes follow their own settings.
- Use the glass renderer and material tokens for demo panels, shell surfaces and control previews. Keep pointer reflections on the rim and preserve normal content layout through animation. Review adjoining surfaces when a search input gains or loses focus with a stationary pointer.
- Keep a canonical demo route per component. Check the live section in its parent category using the shared controls, icons and typography.
- Use the studio at narrow and wide widths. Check each affected component in light and dark themes, with reduced motion, and with Interaction lighting switched off.
- Verify tab focus, pointer input, keyboard activation, disabled controls, and the pending, success, error and dismiss states that apply to the example.
- Scroll from page top and check that the shell header keeps its initial inset. Scroll table rows independently and then scroll the page. The table header stays above the rows and leaves the viewport with its table.
- Open and close menus with a mouse and with the keyboard in both themes. Watch the connected frames at fractional zoom as well as normal zoom. The common contour and directional light must cross the device-pixel-aligned canvas cut without a square glow, doubled shadow, or discontinuity. A short menu should have no scrollbar.
- Confirm notification bursts can collapse, reopen and preserve keyboard focus. Check both vertical edges and all three horizontal placements.
- Exercise the same components in the consuming app and run its build and tests before pushing. Verify that the local tarball contains the same files that the app tested.

Third-party license notices are in [licenses](../licenses) and [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
