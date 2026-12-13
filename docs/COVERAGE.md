# Component coverage and boundaries

Local UI Next development build. Inventory: **112 consolidated types**, with **105 common types linked to interactive evidence** and **7 specialist types explicitly bounded**. A type is counted once; color/size/state variants do not inflate the count.

The [official-source research](component-coverage-research.md) explains taxonomy, required scenarios and the research-start baseline. The [live directory](http://127.0.0.1:8791/#/catalog) links to actual examples. A recipe is not a guarantee that every variant in another framework exists here.

## Scope of this preview

- Shared controllers own focus, geometry, value/events and teardown; applications own routing, data, transport, permissions and persistence.
- Date fields use ISO Gregorian values and 24-hour time with shared reels. Calendar captions are localized; host-supplied labels own action/error translations. Range couples two sources and clamps a reversed end. Month and ISO week keep their own value models.
- Menu examples cover actions, disabled items, keyboard navigation and context/menubar composition. Nested submenu and radio-menu variants are not yet a stable public contract.
- Tables are semantic HTML with an independent floating header, selection, filtering and sorting. This is not a virtualized spreadsheet.
- Local chat replies and processing/recovery rehearsals are explicitly labelled; no service, delivery or authentication is simulated as a real backend.
- Markdown is a safe documented subset. Charts preserve missing-data gaps and expose exact values; they support line/bar only.
- Native files are read locally in the demo; a queue requires a host transport. File explorer entries are an in-memory sample workspace.
- Broad keyboard and lifecycle tests exist; no claim of a full assistive-technology, touch-device, RTL or all-browser certification is made.

## Live type matrix

### Foundations & layout

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 1 | Theme and token provider | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/settings/materials) |
| 2 | Typography and prose | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 3 | Icon and accessible icon | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 4 | Stack/flex/cluster layout | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 5 | Container/responsive grid | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 6 | Surface/panel | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/glass-card) |
| 7 | Card | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/glass-card) |
| 8 | Separator and grouping | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 9 | Scroll area | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 10 | Splitter/resizable panels | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/splitter) |

### Actions & navigation

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 11 | Button | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/buttons) |
| 12 | Icon button | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/buttons) |
| 13 | Link | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/buttons) |
| 14 | Button/toggle group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/buttons) |
| 15 | Split button | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/split-actions) |
| 16 | Toolbar/action bar | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/split-actions) |
| 17 | Topbar/application shell | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 18 | Sidebar/navigation rail | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/foundation) |
| 19 | Menu/context menu | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/command-menu) |
| 20 | Menubar | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/command-menu) |
| 21 | Navigation/mega menu | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/command-menu) |
| 22 | Breadcrumb | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/path) |
| 23 | Tabs | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/pages) |
| 24 | Pagination | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/pages) |
| 25 | Command palette | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/actions/commands) |

### Forms & validation

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 26 | Field/label/help/error | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/validation) |
| 27 | Form/validation summary | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/validation) |
| 28 | Fieldset/group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/validation) |
| 29 | Text input/input group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/input) |
| 30 | Textarea | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/file) |
| 31 | Number input | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/quantity) |
| 32 | Password input | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/password) |
| 33 | Search field | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/input) |
| 34 | Select/listbox | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/select) |
| 35 | Multi-select | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/tags) |
| 36 | Combobox/autocomplete | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/autocomplete) |
| 37 | Tags/token input | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/tags) |
| 38 | Checkbox/group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/binary) |
| 39 | Radio/group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/frequency) |
| 40 | Switch | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/binary) |
| 41 | Slider/range slider | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/slider) |
| 42 | Color picker/swatch | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/color) |
| 43 | Rating | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/color) |
| 44 | OTP/PIN input | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/structured) |
| 45 | Masked/structured input | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/structured) |
| 46 | Cascader | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/hierarchy) |
| 47 | Tree select | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/hierarchy) |
| 48 | Transfer/dual list | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/hierarchy) |

### Dates & scheduling

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 49 | Date field | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/schedule) |
| 50 | Calendar/date picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/schedule) |
| 51 | Date-range picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/schedule) |
| 52 | Time field/picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/schedule) |
| 53 | Date-time picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/periods) |
| 54 | Month/year picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/periods) |
| 55 | Week picker | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/periods) |
| 56 | Timestamp/relative time | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/periods) |
| 57 | Duration/countdown | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/countdown) |
| 58 | Scheduler/agenda | FullCalendar with local data | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/temporal/calendar) |

### Data & collections

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 59 | List/grid list | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |
| 60 | Description/data list | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/properties) |
| 61 | Semantic table | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |
| 62 | Advanced data grid | Editable DataTable with selection and history | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/grid) |
| 63 | Tree | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/properties) |
| 64 | Tree grid/table | Hierarchical mode of the editable DataTable | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/grid) |
| 65 | Data view/catalog grid | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |
| 66 | Filter/facet bar | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |
| 67 | Query/filter builder | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/properties) |
| 68 | Avatar/avatar group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/properties) |
| 69 | Badge/tag/status | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |
| 70 | Empty/result state | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/records) |

### Overlays & feedback

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 71 | Tooltip | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/help) |
| 72 | Hover/preview card | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/help) |
| 73 | Popover | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/popups) |
| 74 | Dialog/modal | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/popups) |
| 75 | Confirmation/alert dialog | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/confirm) |
| 76 | Drawer | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/popups) |
| 77 | Disclosure/accordion | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/navigation/accordion) |
| 78 | Inline alert/banner | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/inbox) |
| 79 | Toast/snackbar | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/popups) |
| 80 | Notification center | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/inbox) |
| 81 | Progress/meter | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/progress) |
| 82 | Spinner/loading overlay | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/recovery) |
| 83 | Skeleton | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/recovery) |
| 84 | Error/offline/retry boundary | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/recovery) |
| 85 | Tour/onboarding coachmark | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/feedback/tour) |

### Files & media

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 86 | File input/trigger | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/forms/file) |
| 87 | Dropzone | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/queue) |
| 88 | Upload queue | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/queue) |
| 89 | File manager/explorer | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/collections/explorer) |
| 90 | Image/gallery | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/gallery) |
| 91 | Lightbox/media viewer | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/gallery) |
| 92 | Carousel | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/gallery) |
| 93 | Audio/video player | Real local HTML media plus themed controls; streaming, caption services and production playback require an adapter. | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/playback) |
| 94 | Image comparison | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/media/gallery) |

### Workflow & collaboration

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 95 | Stepper/progress steps | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/timeline) |
| 96 | Wizard/multi-step form | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/wizard) |
| 97 | Timeline | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/timeline) |
| 98 | Activity/audit feed | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/history) |
| 99 | Kanban/task board | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/board) |
| 100 | Message bubble | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/messages) |
| 101 | Message composer | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/messages) |
| 102 | Conversation/message feed | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/messages) |
| 103 | Comment/review thread | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/discussion) |
| 104 | Presence/collaborator group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/workflow/messages) |

### Metrics & editors

| ID | Type | Preview evidence | Source |
| --- | --- | --- | --- |
| 105 | Statistic/KPI card | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/metrics) |
| 106 | Chart/plot | ECharts with local data | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/chart) |
| 107 | Sparkline | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/metrics) |
| 108 | Gauge/meter group | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/metrics) |
| 109 | Code block/snippet | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/snippet) |
| 110 | Markdown/prose renderer | Shared primitive or interactive composed recipe | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/markdown) |
| 111 | Rich-text editor | Tiptap with a local document | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/editor) |
| 112 | Code/JSON/diff editor | CodeMirror JSON editor | [Implementation](../next/src/studio/coverage.ts) · [Studio](http://127.0.0.1:8791/#/content/json) |

## Reproducible evidence

Run `npm run check`, `npm test`, and `npm run build`. The contract check enforces generic styles and notices; tests exercise values/constraints, lifecycle, async drafts, state/order, geometry and integration cleanup. [API guide](API.md) describes imports and host contracts. [Verification notes](VERIFICATION.md) record actual browser checks and their limits.
