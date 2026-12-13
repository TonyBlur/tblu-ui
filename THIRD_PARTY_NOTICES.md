# Third-party notices

## tblu-ui and derived source

The original tblu-ui code and documentation are licensed under MIT, copyright © 2026 TonyBlur. Material and interaction code was extracted and adapted from the tblu-bookmark workspace, which derives from Pintree. Pintree's MIT notice is retained in the repository's [LICENSE](LICENSE): copyright © 2024 Pintree.io. The original upstream license is also retained at [next/licenses/Pintree-LICENSE](next/licenses/Pintree-LICENSE).

Source extraction includes changes to naming, public component contracts, lifecycle handling, tokens, and form adapters. It does not imply endorsement by Pintree or the dependencies listed below.

## Icon and rendering sources

- Lucide icons and SVG geometry, [ISC and MIT](next/licenses/Lucide-LICENSE).
- Liquid Glass components and renderer, [MIT](next/licenses/Liquid-Glass-MIT.txt).

## Web Awesome

- Package/source: `@awesome.me/webawesome` / Fonticons, Inc.
- License: MIT.
- Copyright: © 2025 Fonticons, Inc.
- Upstream: <https://github.com/shoelace-style/webawesome>.
- License text: [next/licenses/WebAwesome-LICENSE](next/licenses/WebAwesome-LICENSE).

Web Awesome supplies select, option, color-picker, switch, radio, popup, and icon infrastructure. tblu-ui applies its own common tokens, styling, icon registry, and native control adapter. Dependency licenses must remain available when redistributing a bundled application.

## Motion

- Package/source: `motion` / Motion B.V.
- License: MIT.
- Copyright: © 2024 Motion B.V.
- Upstream: <https://github.com/motiondivision/motion>.
- License text: [next/licenses/Motion-LICENSE](next/licenses/Motion-LICENSE).

Motion supplies the animation engine used by the shared interaction helpers.

## Optional specialist engines

The local studio uses the following open-source engines through the optional `@tblu/ui/engines` entry point. They are loaded on demand and remain their authors' work; the core UI entry point does not import them. Install the peer dependencies for the engines an application uses. Retain upstream dependency notices in redistributed bundles.

| Engine | Packages | License text |
| --- | --- | --- |
| FullCalendar community | `@fullcalendar/core`, `daygrid`, `timegrid`, `list`, `interaction` | [MIT](next/licenses/FullCalendar-LICENSE) |
| Apache ECharts | `echarts` | [License](next/licenses/ECharts-LICENSE), [NOTICE](next/licenses/ECharts-NOTICE-LICENSE) |
| Tiptap / ProseMirror | `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit` | [MIT](next/licenses/Tiptap-LICENSE); retain included ProseMirror package notices |
| CodeMirror | `codemirror`, `@codemirror/state`, `@codemirror/language`, `@codemirror/lang-json`, `@codemirror/merge` | [MIT](next/licenses/CodeMirror-LICENSE); retain included CodeMirror package notices |
| Lezer highlighting | `@lezer/highlight` | [MIT](next/licenses/Lezer-LICENSE) |

## Fonts

- Geist and Geist Mono, distributed from `geist@1.9.2`. [Upstream](https://github.com/vercel/geist-font) · [SIL Open Font License](next/licenses/Geist-OFL).
- Cal Sans, distributed from `cal-sans@2.1.1`. [Upstream](https://github.com/calcom/sans) · [SIL Open Font License](next/licenses/CalSans-OFL).

## Development tooling

Vite and its dependencies are used to develop and bundle the demo. They remain governed by their individual package licenses. Development tooling is not incorporated into the public component source as owned tblu-ui code.

When redistributing this project, retain the MIT notices and the icon and renderer license texts, together with any upstream notices required by the dependencies included in your distribution.
