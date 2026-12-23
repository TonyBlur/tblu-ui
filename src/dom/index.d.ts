export type TbluThemeMode = 'system' | 'light' | 'dark'
export type TbluMaterial = 'liquid' | 'frosted' | 'solid'
export type TbluMotionMode = 'full' | 'reduced'
export type TbluTextOverflow = 'wrap' | 'ellipsis' | 'clamp'
export type TbluRadiusValue = 'pill' | number

export interface TbluRadiiPatch {
  button?: TbluRadiusValue
  iconButton?: TbluRadiusValue
  closeButton?: TbluRadiusValue
  input?: TbluRadiusValue
  textarea?: TbluRadiusValue
  tag?: TbluRadiusValue
  menu?: TbluRadiusValue
  menuItem?: TbluRadiusValue
  sidebarItem?: TbluRadiusValue
  card?: TbluRadiusValue
  panel?: TbluRadiusValue
  dialog?: TbluRadiusValue
  table?: TbluRadiusValue
  tableHeader?: TbluRadiusValue
  tab?: TbluRadiusValue
  checkbox?: TbluRadiusValue
  switch?: TbluRadiusValue
  tooltip?: TbluRadiusValue
  toast?: TbluRadiusValue
}

export interface TbluThemeOptions {
  theme?: TbluThemeMode
  material?: TbluMaterial
  motion?: TbluMotionMode
  accent?: string
  blur?: number
  contrast?: number
  refraction?: number
  dispersion?: number
  lighting?: boolean
  textOverflow?: TbluTextOverflow
  motionDuration?: number
  motionDistance?: number
  pressScale?: number
  radii?: TbluRadiiPatch
}

export interface MountUIOptions extends TbluThemeOptions {
  themeRoot?: HTMLElement
  locale?: string
  labels?: Record<string, string>
  tooltips?: boolean
}

export interface TbluUIController {
  setTheme(patch: TbluThemeOptions): void
  setLocale(locale: string, labels?: Record<string, string>): void
  refresh(): void
  destroy(): Promise<void>
}

export interface Destroyable {
  destroy(): void
}

export interface MenuItem {
  id?: string
  label: string
  description?: string
  status?: string
  icon?: string
  disabled?: boolean
  danger?: boolean
  checked?: boolean
  separator?: boolean
  onSelect?: () => void | Promise<void>
}

export interface OpenMenuOptions {
  anchor: HTMLElement
  items: readonly MenuItem[]
  placement?: string
  label?: string
  onClose?: () => void
}

export interface PopoverOptions {
  content: Node | string
  placement?: string
  dismissOnOutside?: boolean
  closeOnEscape?: boolean
  label?: string
  className?: string
  onOpenChange?: (open: boolean) => void
}

export interface PopoverController extends Destroyable {
  open(): void
  close(): void
  toggle(): void
  update(): void
  readonly isOpen: boolean
}

export interface DialogAction {
  label: string
  variant?: 'default' | 'primary' | 'danger'
  onSelect?: () => void | boolean | Promise<void | boolean>
}

export interface OpenDialogOptions {
  title?: string
  content: Node | string
  actions?: readonly DialogAction[]
  width?: number
  backdropBlur?: number
  closeOnEscape?: boolean
  closeOnBackdrop?: boolean
  ownHeader?: boolean
  closeLabel?: string
  onClose?: () => void
}

export interface DialogController extends Destroyable {
  close(): void
  readonly element: HTMLDialogElement
}

export interface ToastOptions {
  message: string
  action?: { label: string; onClick: () => void | Promise<void> }
  duration?: number
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  closeLabel?: string
}

export interface TooltipOptions {
  text: string
  placement?: string
}

export interface SidebarResizeOptions {
  handle: HTMLElement
  min?: number
  max?: number
  width?: number
  step?: number
  onChange?: (width: number) => void
  onCommit?: (width: number) => void
}

export interface ResponsiveSidebarOptions {
  sidebar: HTMLElement
  trigger: HTMLElement
  closeButton?: HTMLElement | null
  backdrop?: HTMLElement | null
  background?: readonly HTMLElement[] | HTMLElement | null
  query?: string
  onChange?: (open: boolean, state: { narrow: boolean }) => void
}

export interface ResponsiveSidebarController extends Destroyable {
  readonly open: boolean
  setOpen(open: boolean): void
}

export interface FloatingTableHeaderOptions {
  table?: string | HTMLTableElement
  scroller?: string | HTMLElement
  topOffset?: () => number
  resizeEvent?: string
  resizeTargets?: readonly EventTarget[]
  label?: string
  classes?: Record<string, string>
}

export interface FloatingTableHeaderController extends Destroyable {
  readonly wrapper: HTMLDivElement
  readonly header: HTMLDivElement
  readonly headerScroller: HTMLDivElement
  readonly headerTable: HTMLTableElement
  readonly body: HTMLElement
  sync(): void
}

export interface ViewSwitchOptions {
  value?: 'grid' | 'list'
  label?: string
  gridLabel?: string
  listLabel?: string
  onChange?: (mode: 'grid' | 'list') => void
}

export interface ViewSwitchController extends Destroyable {
  setValue(mode: 'grid' | 'list', options?: { emit?: boolean }): void
}

export interface BreadcrumbItem {
  id: string
  label: string
  href?: string
}

export interface SidebarTreeItem {
  id: string
  label: string
  icon?: string
  href?: string
  children?: readonly SidebarTreeItem[]
}

export interface SidebarTreeController extends Destroyable {
  setSelected(id: string): void
  setExpanded(id: string, expanded: boolean): void
}

export interface CardLayoutController extends Destroyable {
  setMode(mode: 'grid' | 'masonry' | 'stack'): void
  relayout(): void
}

export const radiusDefaults: Readonly<Required<TbluRadiiPatch>>
export function radiusToken(key: keyof TbluRadiiPatch | string): string
export function mountUI(root?: Document | HTMLElement, options?: MountUIOptions): Promise<TbluUIController>
export function mountControls(root?: Document | HTMLElement, options?: Record<string, unknown>): Destroyable & { refresh(): void }
export function createMaterial(root?: Document | HTMLElement, options?: Record<string, unknown>): Destroyable & { refresh(): void }
export function openMenu(options: OpenMenuOptions): Destroyable
export function createPopover(anchor: HTMLElement, options: PopoverOptions): PopoverController
export function destroyOverlays(root?: Document | HTMLElement): Promise<void>
export function openDialog(options: OpenDialogOptions): DialogController
export function createDialog(options: OpenDialogOptions): DialogController
export function showToast(options: ToastOptions): Destroyable
export function attachTooltip(target: HTMLElement, options: TooltipOptions): Destroyable
export function destroyFeedback(root?: Document | HTMLElement): Promise<void>
export function dismissDialogs(root?: Document | HTMLElement): void
export function mountSidebarResize(options: SidebarResizeOptions): Destroyable
export function mountResponsiveSidebar(options: ResponsiveSidebarOptions): ResponsiveSidebarController
export function mountFloatingTableHeader(root?: Document | HTMLElement, options?: FloatingTableHeaderOptions): FloatingTableHeaderController | null
export function mountBreadcrumb(host: HTMLElement, options: { items: readonly BreadcrumbItem[]; maxVisible?: number; label?: string; onNavigate?: (item: BreadcrumbItem) => void }): Destroyable
export function mountSidebarTree(host: HTMLElement, options: { items: readonly SidebarTreeItem[]; selected?: string; expanded?: readonly string[]; onSelect?: (item: SidebarTreeItem) => void }): SidebarTreeController
export function mountScrollTop(host: HTMLElement, options?: { scroller?: HTMLElement | Window; threshold?: number; label?: string }): Destroyable
export function mountViewSwitch(host: HTMLElement, options?: ViewSwitchOptions): ViewSwitchController
export function mountCardLayout(host: HTMLElement, options?: { mode?: 'grid' | 'masonry' | 'stack'; minWidth?: number; gap?: number }): CardLayoutController
export function mountRangeBand(slider: HTMLElement, options?: Record<string, unknown>): Destroyable
export function shiftRange(low: number, high: number, delta: number, min: number, max: number, step?: number): [number, number]
export function mountPageOverscroll(target?: HTMLElement): () => void
export function icon(name: string, options?: { size?: number; className?: string }): SVGSVGElement
export function iconURL(name: string): string
export const iconNames: readonly string[]

export const motion: {
  playMotion(element: HTMLElement, options?: { preset?: 'slide' | 'scale' | 'fade'; duration?: number; distance?: number }): void
  transitionLayout(host: HTMLElement, update: () => void): void
}
