# DOM API guide

For React components and styles see the [package guide](../next/README.md).

Import `@tblu/ui-next/dom/styles.css` once. Initialize `await mountUI(root, options)` after the DOM is available; call `destroy()` when unmounting. Controls added later are observed and enhanced. A source input/select keeps its name and native form value; the visible adapter never submits a duplicate value.

## Core

```js
import {mountUI,openDialog,showToast,attachTooltip,
  mountSidebarResize,mountFloatingTableHeader} from '@tblu/ui-next/dom';
const ui = await mountUI(document, {theme:'system',material:'liquid',locale:'en'});
const resizing = mountSidebarResize({handle, min:220, max:560, width:268,
  onChange:width => renderLayout(width), onCommit:width => saveWidth(width)});
const table = mountFloatingTableHeader(container, {topOffset:()=>64});
const tip = attachTooltip(button, {text:'Save changes'});
showToast({message:'Saved',action:{label:'Undo',onClick:undo},duration:6000});
openDialog({title:'Confirm',content:contentNode,actions:[
  {label:'Cancel'},{label:'Continue',variant:'primary',onSelect:save}
]});
// table.destroy(); resizing.destroy(); tip.destroy(); await ui.destroy();
```

Modal actions retain browser activation, may return promises and keep the dialog open on failure. `ownHeader:false` accepts an existing complete form. Escape and focus restoration belong to the shared controller. Toast timers pause for hover, focus and async actions. Tooltip teardown restores the original title and generated anchor ID.

Use the exported UI Next controls for interactive examples. The DOM entry enhances native form elements and uses the shared Lucide icon set.

## Independent component shapes

```js
ui.setTheme({radii:{button:12,input:'pill',tag:8,menu:24,menuItem:12,sidebarItem:14}});
```

`radii` patches merge by family. Each value is `'pill'` (a circle on square controls) or a number from 0 to 64 pixels. Families: `button`, `iconButton`, `closeButton`, `input`, `textarea`, `tag`, `menu`, `menuItem`, `sidebarItem`, `card`, `panel`, `dialog`, `table`, `tableHeader`, `tab`, `checkbox`, `switch`, `tooltip`, `toast`. Close buttons default to circles independently of other icon buttons; mark native dismiss controls with `data-tblu-close="true"`. Menu surfaces/options default to 28px/14px, and sidebar options to 14px. Apply `.tblu-sidebar-navigation` to a navigation container or `.tblu-sidebar-item` to an individual option. Optical highlights follow the actual surface geometry. `destroy()` restores authored radius tokens.

The local studio has a dedicated **Component shapes** page with separate controls and a browser-persisted configuration. This work is not published as a release.

## Form controllers

```js
import {mountCombobox,mountFormValidation,mountQuantity,mountPassword,
  mountDateRange,mountCascader,mountTreeSelect,mountTransfer,mountPeriodPicker,
  zonedDateTimeCandidates} from '@tblu/ui-next/dom/patterns/forms';
const combo = mountCombobox(sourceInput, {
  options:[{value:'design',label:'Design'},{value:'research',label:'Research'}],
  multiple:true,allowCreate:true,onChange:ids=>updateDraft(ids)
});
const formUI = mountFormValidation(form, {summary:errorSummary,
  validate:values=>({}), onSubmit:formData=>save(formData)});
```

Combobox sources contain an ID or a JSON array of IDs. Options may be an async function of the query; stale results do not replace a newer request. Paste accepts comma/semicolon/newline tokens in multiple mode. The host owns translated option labels and persistence. Calls return controllers with `destroy()` and documented value/update methods in source.

Date/time controls inside `.tblu-field` are mounted automatically. Dates use ISO Gregorian values and permit direct ISO entry. Clicking the calendar's year or month opens a constrained selection grid. Time uses fixed-center, scroll-snapping hour/minute wheels, with seconds and milliseconds when the source precision requires them; the read-only display opens the picker and does not request a numeric keyboard. Wheels wait for the popup's visible layout before centering. Values commit through Apply/Enter, and unavailable options settle to the closest valid value. Lower-part precision survives an hour or minute change. `step="any"` retains unrestricted values to native millisecond precision. Calendar captions/weekdays are localized through `locale`, and action/error labels through `labels`. Min/max/required/step and reset remain native. Date ranges clamp a reversed end. Month and ISO week keep separate models. `zonedDateTimeCandidates()` requires the host to resolve DST gaps/overlaps explicitly.

## Navigation and collections

```js
import {mountTabs,mountPagination,mountCommandPalette} from '@tblu/ui-next/dom/patterns/navigation';
import {mountCollection,evaluateQuery,fileAcceptance} from '@tblu/ui-next/dom/patterns/collections';
const collection = mountCollection(host, {items, getId:item=>item.id,onChange:render});
collection.select('stable-id');
collection.setQuery({operator:'and',rules:[{field:'name',operator:'contains',value:'design'}]});
collection.setSort('name','ascending');
collection.setSort(null); // restores the underlying original order

```

Collection updates retain identity and underlying order; explicit move operations edit that order. The host renders the supplied state and owns persistence, routing and remote pagination. Query rules are typed data; they are not SQL or JavaScript. The demo reads local files using FileReader. Applications provide upload transport.

## Collaboration and content

```js
import {mountMessageComposer,moveKanbanTask,createCountdown} from '@tblu/ui-next/dom/patterns/workflow';
import {chartGeometry,renderMarkdown,createIntegrationSlot} from '@tblu/ui-next/dom/patterns/content';
const composer = mountMessageComposer(form,{textarea,sendButton,
  getAttachments:()=>files,onSend:draft=>sendThroughYourService(draft)});

```

Composer shortcuts are IME-safe (`Ctrl/⌘ + Enter`); async errors retain the draft, and sending an earlier draft never erases newer text. Kanban pointer, keyboard and buttons share the same immutable move operation. The host owns authentication, permissions, delivery and durable state.

The studio uses ECharts for charts. Markdown is an explicitly limited safe subset, never raw HTML. Formatting/JSON editor examples are primitives; professional schema/history/completion/diff features require a real engine.

`createIntegrationSlot(host)` provides `attach(async (target,{signal})=>({destroy()}))`, `detach()` and `destroy()`. It cancels stale mounts and releases engines. The lifecycle diagnostic is labelled as a diagnostic and does not claim that an engine is bundled.

## Studio catalog

The 112 entries in next/src/dom/catalog.mjs resolve to inline UI Next examples through next/src/studio/coverage.ts. Related controls share a section. Grid and tree editing use the same DataTable. For React notifications pass side (top or bottom) and align (start, center or end) to showToast.

## Navigation, layout and interaction contracts

```js
import {mountBreadcrumb,mountSidebarTree,mountScrollTop,mountCardLayout} from '@tblu/ui-next/dom';
const path=mountBreadcrumb(host,{items,maxVisible:3,onNavigate:item=>navigate(item.id)});
const tree=mountSidebarTree(sidebar,{items,selected:'design',expanded:['workspace'],onSelect:item=>navigate(item.id)});
const layout=mountCardLayout(cards,{mode:'masonry',minWidth:360,gap:24});
layout.setMode('grid'); // also accepts 'stack'
const top=mountScrollTop(scrollRegion,{scroller:scrollRegion,threshold:120,label:'Back to top'});
```

Breadcrumb items have stable `id` and `label` fields. The overflow surface is centered beneath its trigger and contains only hidden ancestors. Sidebar entries may have `children` and an icon name; selecting and expanding are separate actions. The tree exposes `setSelected(id)` and `setExpanded(id,boolean)`. Layout owns only the initial child collection; destroy it before replacing that collection. Masonry uses actual card heights to fill the shortest column without reparenting focused controls; ResizeObserver reflows changed content. Aligned rows and a single column remain explicit options. All controllers return `destroy()`.

`mountResponsiveSidebar({sidebar,trigger,closeButton,backdrop,background,query,onChange})` adapts persistent navigation into a modal drawer below a media-query breakpoint (default `'(max-width: 850px)'`). Provide a labelled sidebar, an opener with `aria-controls`, a circular `data-tblu-close="true"` button, and background nodes such as the main content and skip link. `onChange(open,{narrow})` lets the application update layout classes; CSS owns positioning and transitions. On narrow screens the controller focuses the current page, cycles Tab within the sidebar, blocks background input/scrolling and restores the opener on dismissal. Escape, close, backdrop and ordinary navigation dismiss it. Height changes do not close the drawer. Desktop navigation remains nonmodal. The returned `open`, `setOpen(boolean)` and `destroy()` support explicit lifecycle management; destroy restores authored attributes, locks and listeners.

Select and action menus wait for their positioned surface to be visible before applying initial focus. Home/End enter the first/last enabled option; Tab includes delegated color/switch controls and stays inside any parent modal. Changing select options, disabled state or single/multiple mode closes obsolete menu content without emitting a value change. Call the select controller's `refresh()` after an explicit data replacement when using it outside `mountUI()`'s observer.

Native range inputs show their filled/unfilled track and use a bar thumb. Free `wa-slider[range]` receives selected-band movement through `mountUI`; dragging the middle moves both endpoints, while Alt plus arrow keys offers equivalent span-preserving movement. Disabled/read-only controls reject edits. Native file sources receive an explicit shared button; clicking adjacent label/filename content does not open the picker. The source still owns files, form participation and validation.

## Motion, text and locale

```js
ui.setTheme({motionDuration:320,motionDistance:14,pressScale:.97,textOverflow:'wrap'});
ui.setTheme({refraction:1,dispersion:.12});
ui.setLocale('zh-CN',{chooseDate:'选择日期',chooseTime:'选择时间'});
```

Duration accepts 100–1000ms, distance 0–48px, and press scale 0.9–1. Text overflow accepts `wrap`, `ellipsis`, or `clamp` and applies to `.tblu-text`; an individual component may override `data-tblu-overflow`. Reduced motion, including the OS preference, takes precedence. `motion.playMotion(element,{preset:'slide'})` supports slide, scale and fade previews without leaving inline transforms.

`setLocale()` accepts a valid language tag, updates the mounted language scope and remounts native adapters while preserving their sources. Calendar captions and dates use Intl; labels are supplied by the application. Application data and content are not automatically translated by the framework. The studio demonstrates a language registry and browser-persisted choice, currently English and Simplified Chinese.

## Modal and anchored overlays

`openDialog({content,title,width:640,backdropBlur:5,closeOnEscape:true,closeOnBackdrop:false})` accepts width 240–1200px and backdrop blur 0–24px. Modal focus and background blocking use native dialog semantics. Anchored menus within a modal portal into that dialog, and their positioning stays relative to the popup rather than inheriting fixed modal positioning. `createPopover(anchor,{content,placement:'bottom',dismissOnOutside:true,closeOnEscape:true})` provides a nonmodal alternative. Open overlays should be destroyed when their owning route unmounts.

## Shared view switch and floating-header viewport

```js
import {mountViewSwitch} from '@tblu/ui-next/dom';
const view = mountViewSwitch(toolbar,{
  value:'grid',label:'View mode',gridLabel:'Grid view',listLabel:'List view',
  onChange:mode=>renderCollection(mode)
});
view.setValue('list'); // updates without emitting; pass {emit:true} to notify
```

The two icon buttons have mutually exclusive `aria-pressed` states, a shared moving selection background, directional keyboard input (including RTL), and `destroy()` cleanup. Re-selecting the same mode does not emit another change. The example grid uses a 160px minimum card width so grid and list remain visibly distinct within a demonstration card.

`mountFloatingTableHeader()` exposes `header`, `headerScroller`, `headerTable` and `body`. The header remains in its card's normal flow; it never sticks to the page viewport. Rows scroll in `body`, bounded by `--tblu-table-body-height` (320px by default). Horizontal scrolling stays synchronized with the header's inner viewport, while the optical surface remains stationary. Standard headers are 48px high. `--tblu-sidebar-resize-gap` defaults to 8px and separates the resize grip from the sidebar while retaining a larger hit area. Sidebar navigation scrolling must stay inside its panel with nonnegative insets and spacing below its brand/header.

Native ranges and Web Awesome sliders preview pointer movement continuously while retaining valid native values. Releasing the pointer animates the thumb to its nearest permitted value. Range-band dragging preserves span and stays on the valid step grid, including at a maximum that is not a step multiple. Cancel restores the initial value. Keyboard changes remain native. Grid/list examples use stable item keys with `transitionLayout(host,update)` from `@tblu/ui-next/dom/motion`; reduced motion bypasses the transition.


## Optional engines (working-tree preview)

Import adapters from `@tblu/ui-next/dom/engines` and their skin from `@tblu/ui-next/dom/engines.css`. The core entry point does not import engine packages. They are optional peers; install the corresponding packages listed in `package.json` for each adapter an application uses. These working-tree APIs are not a new published version.

| Adapter | Contract |
| --- | --- |
| `await mountScheduler(host,{events,initialDate,initialView,onChange,onDateSelect,onEventClick,onDatesChange,signal})` | Community month/week/day/agenda views. Default `initialView:'auto'` chooses agenda below a 560px host; an explicit view is honored. Host owns event validation, persistence and confirmation. Methods: `prev`, `next`, `today`, `changeView`, `addEvent`, `getEvents`. |
| `await mountChart(host,{option,label,onSelect,signal})` | ECharts SVG rendering with common colors, accessible description and DOM-safe tooltip. Methods: `setOption`, `toggleSeries`, `resize`, `getDataURL`. Host owns legend controls and exact-value table. |
| `await mountRichEditor(host,{content,label,onChange,signal})` | Tiptap schema/history. `getJSON`, `getText`, `setContent`, `command`, `isActive`. Commands: bold, italic, bullet, ordered, quote, code, undo, redo. Persistence/collaboration remain host-owned. |
| `await mountCodeEditor(host,{doc,original,label,onChange,signal})` | CodeMirror JSON editor; supplying `original` opens a two-document diff whose original is read-only. `getValue`, `setValue`, `focus`; source strings are never executed. |

All adapters return `element`, a scoped `engine` escape hatch and idempotent `destroy()`. AbortSignal and detached-host cleanup dispose async instances. `mountManagedEngine` owns custom asynchronous factories; a factory must return `destroy()`. `validateGridData` checks nested identities before an engine import. Application callbacks report asynchronous failures through `tblu-error`.

`mountScheduler()` accepts an optional `locale`; when omitted it follows changes to the nearest ancestor language scope. Its bundled locale registry loads only with the optional scheduler. Event titles remain application data.

`dismissDialogs(root)` closes native dialogs on route transitions while preserving tooltip bindings. `destroyFeedback(root)` remains the complete feedback teardown operation.

Menu entries with supporting text use a `tblu-menu-label` span containing a title and a `tblu-menu-description`. An adjacent `tblu-status` keeps its intrinsic width. Text overflow applies to the title/description without changing the layout of these structural slots.
