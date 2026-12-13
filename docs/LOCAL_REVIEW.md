# Local review — 2026-10-15

These are unpushed working changes, not a release. The hosted studio still contains the previous implementation. All three GitHub Release records have been deleted at the owner's request; source tags and commits remain intact.

## Repairs verified in the actual browser

- Component categories use independent `#/…` routes. Exactly one main page is visible; directory matches open the correct category and recipe. Back navigation retains the search query. Routes do not trigger a native fragment scroll that hides the top bar.
- Removed empty renderer containers that occupied a grid cell. Stack tracks use `minmax(0,1fr)` so a wide table scrolls within its card instead of expanding it into its neighbour.
- Search icon and search surface centers coincide (0px difference). Material Reset has a 20px gap below density controls.
- Previous/Next artwork buttons have matching MingCute direction icons.
- Sidebar labels align consistently. Inactive options are quiet and default to 14px rounded rectangles. The 14px edge hit area contains a visible 4×40px grip. Keyboard resize changed the width 248 → 264 → 248px. Neighbours of the selected option receive ambient illumination (measured intensity 0.380); nested groups expose directional expansion controls.
- The tooltip adapter keeps an existing control name and adds supporting description instead of replacing its accessible label. Mobile navigation can be found and operated by its real button name.
- All 23 routes were inspected at 1280px and 589px viewports, with no horizontal page overflow and exactly one visible main page. The mobile navigation opens and closes after a route choice. This checks layout bounds, not every interaction at every viewport or an exhaustive browser certification.
- Changing Text buttons to 14px left input/tag radii at `pill` and sidebar options at 14px. Reload retained the preference. Reset restored defaults. Dropdown panel radius 12px and menu option radius 14px were independently verified in the open menu.
- Bookmark's actual running `/manage` page uses 14px sidebar options for library navigation, settings and folders. Its build passed.
- Native selects now use the same light-DOM menu and material as action menus. Default panel/option radii are 20px/12px. Pointer selection, arrow navigation, Enter and Escape were exercised; a direction key on an already open trigger no longer closes it.
- Selects inside native modal dialogs portal into that modal, remain interactive and preserve focus. Escape closes their menu without closing the parent. Nested confirmation returns to the parent dialog. A screenshot caught inherited fixed positioning that placed a child menu too far down; its positioning now resets locally and the measured trigger-to-panel gap is 12px.
- A local text fixture was selected through the explicit shared file button and appeared in the attachment queue. Clicking the filename area did not open a chooser.
- Range Alt+Right moved 20–80 to 21–81 while retaining its span. Dragging the indicator with the actual pointer then moved 21–81 to 31–91, also preserving its span. Read-only and disabled controls reject movement.
- File-opening buttons cover the entire card (measured matching 412.6×88px bounds); opening Design updates the file path. The overflow path menu contains only the hidden ancestors.
- Cancelling Selected changes both its label to Select and its glyph to StarOutline. Ratings use an intrinsic-width host to match the actual symbol strip. Pointer clicks on the fifth symbol selected 4.5 on its left half and 5 on its right half.
- Ellipsis mode applied `white-space:nowrap`, `overflow:hidden`, and `text-overflow:ellipsis`. The regional scroll-to-top action appears on scroll and returns to the top; the footer contains no such link. Reduced motion applies a 0ms transition token and leaves no transform on the preview.
- Chinese → English → Chinese switching updates navigation and source-backed controls. The calendar displays localized month, weekday and date labels. Translation registries support adding languages; example content and some diagnostic strings remain untranslated.

## Reproducible checks

`npm run check`, `npm test` (62 passed), and `npm run build` passed for this working implementation. Tests cover shape merging/restoration, tooltip accessible naming, range bounds, hidden breadcrumb entries, modal options and theme validation. Prior integration checks remain documented in `VERIFICATION.md`; specialist engines are still unfinished and are not included in this visual repair. Bookmark still pins the withdrawn source tag; these new framework controllers have not been upgraded into its dependency yet.

## Screenshots

![Sidebar settings and hierarchy](images/review-sidebar-zh.png)
![Modal select using the common menu](images/review-modal.png)
![Chinese calendar and local controls](images/review-calendar.png)

Do not infer release readiness from a passing build, component count, or these screenshots. No Git push, deployment or release is part of this repair review.

## Follow-up review — 2026-10-16

- Sidebar grip now has an 8px gap from the sidebar edge, controlled by `--tblu-sidebar-resize-gap`. Actual pointer drag changed width 248→280; keyboard restored 248.
- Floating headers are 48px tall. Their visual surface owns the optical rim; a separate inner viewport owns horizontal scrolling. At a 27.5px horizontal scroll offset, the rim and outer surface retained the same left coordinate. At a 390px viewport, 440px table content stayed inside the 300px header viewport with no page overflow.
- Toast geometry no longer inherits the menu radius from its elevation. Toast shape and icon-button shape use their respective tokens. Default toast radius and 32×32px close-button radius are both `999px`; closing was exercised in the browser.
- Collection and file explorer examples now share `mountViewSwitch`, the two-icon control with a sliding selection background. Grid renders two columns at the inspected desktop and 589px layouts; list renders one. Selection survives collection view changes. The switch also supports arrow/Home/End keys and RTL direction.
- Validation: 63 tests pass, design-contract check and production build pass. Desktop, 589px and 390px checks cover the repaired flows, not a complete repeat of every earlier page/interaction.

![Compact floating header with a stationary optical rim](images/review-table-20261016.png)
![Shared icon switch and actual two-column file grid](images/review-file-grid-20261016.png)
![Mobile toast with its own rounded shape](images/review-toast-20261016.png)
