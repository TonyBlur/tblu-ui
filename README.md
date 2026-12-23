<div align="center">

<img src="src/studio/mark.svg" width="72" height="72" alt="tblu-ui" />

# tblu-ui

**One optical design system for React and the DOM**

Liquid Glass · Frosted Glass · Solid Surfaces · Light & Dark Themes · Zero Web Awesome

[中文说明](README.zh.md) · [Live Studio](https://tonyblur.github.io/tblu-ui/) · [Package Guide](docs/PACKAGE.md) · [DOM API](docs/API.md) · [Design Contract](DESIGN_SYSTEM.md)

</div>

![tblu-ui Studio overview in dark liquid glass](docs/images/studio-dark-en.png)

## Highlights

- **Three unified materials (`liquid`, `frosted`, `solid`)** — Shared across React and DOM with unified upper-left optical edge lighting, live backdrop refraction, and automatic `prefers-reduced-transparency` / `forced-colors` fallbacks.
- **React + dependency-free DOM** — Consume typed React components from `@tblu/ui` or enhance native HTML controls with `@tblu/ui/dom` (native ARIA overlays, anchor positioning, switches, color pickers, tabs, and trees — zero `@awesome.me/webawesome` runtime, full TypeScript declarations).
- **Complete modern primitives** — Glass buttons, inputs, selects, menus, dialogs, popovers, tooltips, date/time pickers, sliders (including compact `size="xs"`), unified orbital loading & progress (`Progress`, `CircularProgress`, `Spinner`, `Skeleton`, `GlassButton loading`), grouped preference rows (`SectionTitle`, `ListGroup`, `ListRow`), `FloatingToolbar`, `Alert`, `EmptyState`, `Avatar`, `FormField`, and `Kbd`.
- **Configurable geometry & typography** — 18 independent component shape families (`--tblu-radius-*`), locally bundled `Cal Sans`, `Geist`, and `Geist Mono` fonts with CJK fallbacks, and shared Lucide icons.
- **112-type interactive bilingual studio** — Organized across 12 pages in English and Simplified Chinese, with optional specialist adapters for FullCalendar, ECharts, Tiptap, and CodeMirror.

![tblu-ui Studio materials panel in light theme](docs/images/studio-light-en.png)

<details>
<summary>More screenshots — DataTable &amp; FloatingToolbar</summary>

![tblu-ui DataTable and contextual FloatingToolbar in dark mode](docs/images/studio-collections-dark-en.png)

</details>

## Quick start

### React (`@tblu/ui`)

```tsx
import '@tblu/ui/styles.css'
import { GlassButton, GlassCard, ListGroup, ListRow, SectionTitle } from '@tblu/ui'

export function SettingsPanel() {
  return (
    <GlassCard className="p-5">
      <SectionTitle as="h2">Workspace</SectionTitle>
      <ListGroup>
        <ListRow
          title="Liquid Glass"
          description="Shared optical rim lighting across cards, controls, and overlays."
          trailing={<GlassButton size="sm">Preview</GlassButton>}
        />
      </ListGroup>
    </GlassCard>
  )
}
```

### Native DOM (`@tblu/ui/dom`)

```ts
import '@tblu/ui/dom/styles.css'
import { mountUI, openDialog, showToast } from '@tblu/ui/dom'

const ui = await mountUI(document, {
  theme: 'system',
  material: 'liquid', // 'liquid' | 'frosted' | 'solid'
  locale: 'en',
})

showToast({ message: 'Workspace ready' })
// Call ui.destroy() when unmounting.
```

## Package entry points

| Entry | Purpose |
| --- | --- |
| `@tblu/ui` | React components and TypeScript declarations |
| `@tblu/ui/styles.css` | Compiled React component styles and local fonts |
| `@tblu/ui/dom` | Native DOM adapter, overlays, feedback, sidebar, table headers, and TypeScript declarations |
| `@tblu/ui/dom/styles.css` | Layered DOM tokens and component styles (`@layer app, tblu.tokens, tblu.base, tblu.material, tblu.components`) |
| `@tblu/ui/dom/view-switch` | Shared glass grid/list switch for DOM toolbars |
| `@tblu/ui/dom/patterns/*` | Form, navigation, collection, workflow, and content controllers |
| `@tblu/ui/dom/engines` & `engines.css` | Optional FullCalendar, ECharts, Tiptap, and CodeMirror adapters |

## Local studio & development

Requires Node.js `>= 22.15.0`. The library and bilingual studio share the implementation under `src/`.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run check` | TypeScript check (`tsc --noEmit`) and design-system contract verification |
| `npm run build:library` | Build `@tblu/ui` React/DOM bundles, stylesheets, and `.d.ts` declarations |
| `npm test` | Run all 148 unit, lifecycle, geometry, and package-contract tests |
| `npm run build` | Build the interactive Studio to `dist/` |

## Documentation

[Package Guide](docs/PACKAGE.md) · [DOM API](docs/API.md) · [Design Contract](DESIGN_SYSTEM.md) · [Component Coverage](docs/COVERAGE.md) · [Verification](docs/VERIFICATION.md) · [Changelog](CHANGELOG.md) · [MIT License](LICENSE) · [Third-Party Notices](THIRD_PARTY_NOTICES.md)
