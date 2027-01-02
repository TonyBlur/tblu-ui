import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { componentCatalog, categories, filterCatalog } from '../src/dom/catalog.mjs';
import { nativeRoutes } from '../src/studio/coverage.ts';
import { formatColor, parseColor, hexToHsv, toHex } from '../src/color-formats.ts';

test('package.json exports resolve to existing built files when library is built', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.name, '@tblu/ui');
  if (pkg.version.startsWith('0.')) {
    assert.match(pkg.version, /^0\.\d+\.\d+$/, 'Pre-1.0 versions must follow clean SemVer 0.y.z without -rc suffixes');
  }
  for (const requiredFile of ['library', 'licenses', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(pkg.files.includes(requiredFile), `Expected package.json files to include ${requiredFile}`);
  }
  const libraryDir = new URL('../library/', import.meta.url);
  assert.ok(fs.existsSync(libraryDir), 'Expected library to exist after build:library');
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targets = typeof target === 'string' ? [target] : Object.values(target);
    for (const rel of targets) {
      assert.ok(fs.existsSync(new URL(`../${rel}`, import.meta.url)), `Missing export target for ${subpath}: ${rel}`);
    }
  }
  const stylesSource = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(stylesSource, /@import\s+["']tailwindcss["']\s+source\(["']\.["']\)/, 'Tailwind scan must be scoped to src for reproducible library builds');
  const engineCss = fs.readFileSync(new URL('../library/engines.css', import.meta.url), 'utf8');
  assert.equal(engineCss.includes('\r\n'), false, 'Built library/engines.css must use LF line endings');
  assert.match(engineCss, /\.cm-mergeViewEditors/, 'Built library/engines.css must include responsive MergeView rules');
  const searchTypes = fs.readFileSync(new URL('../library/types/glass/glass-search.d.ts', import.meta.url), 'utf8');
  assert.match(searchTypes, /showAllWhenEmpty\?:\s*boolean/, 'GlassSearchProps must expose showAllWhenEmpty');
  const popoverTypes = fs.readFileSync(new URL('../library/types/glass/glass-popover.d.ts', import.meta.url), 'utf8');
  assert.match(popoverTypes, /persistentTrigger\?:\s*boolean/, 'GlassPopoverProps must expose persistentTrigger');
  const glassIndexTypes = fs.readFileSync(new URL('../library/types/glass/index.d.ts', import.meta.url), 'utf8');
  assert.match(glassIndexTypes, /GlassSurfaceContext/, 'Public glass entry must export GlassSurfaceContext');
  assert.match(glassIndexTypes, /GlassSurfaceRole/, 'Public glass entry must export GlassSurfaceRole');
  const glassCardTypes = fs.readFileSync(new URL('../library/types/glass/glass-card.d.ts', import.meta.url), 'utf8');
  assert.match(glassCardTypes, /surfaceRole\?:\s*GlassSurfaceRole/, 'GlassCardProps must expose surfaceRole');
  const progressTypes = fs.readFileSync(new URL('../library/types/progress.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['Progress', 'CircularProgress', 'Spinner', 'Skeleton']) {
    assert.match(progressTypes, new RegExp(`export declare function ${symbol}\\b`), `progress.d.ts must export ${symbol}`);
  }
  const buttonTypes = fs.readFileSync(new URL('../library/types/glass/glass-button.d.ts', import.meta.url), 'utf8');
  assert.match(buttonTypes, /loading\?:\s*boolean/, 'GlassButtonProps must expose loading');
  assert.match(buttonTypes, /loadingLabel\?:\s*ReactNode/, 'GlassButtonProps must expose loadingLabel');
  const listRowTypes = fs.readFileSync(new URL('../library/types/list-row.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['SectionTitle', 'ListGroup', 'ListRow']) {
    assert.match(listRowTypes, new RegExp(`export declare function ${symbol}\\b`), `list-row.d.ts must export ${symbol}`);
  }
  const toolbarTypes = fs.readFileSync(new URL('../library/types/floating-toolbar.d.ts', import.meta.url), 'utf8');
  assert.match(toolbarTypes, /export declare function FloatingToolbar\b/, 'floating-toolbar.d.ts must export FloatingToolbar');
  const switchTypes = fs.readFileSync(new URL('../library/types/glass/controls/Switch.d.ts', import.meta.url), 'utf8');
  assert.match(switchTypes, /hideLabel\?:\s*boolean/, 'SwitchProps must expose hideLabel');
  const alertTypes = fs.readFileSync(new URL('../library/types/alert.d.ts', import.meta.url), 'utf8');
  assert.match(alertTypes, /export declare function Alert\b/, 'alert.d.ts must export Alert');
  const emptyTypes = fs.readFileSync(new URL('../library/types/empty-state.d.ts', import.meta.url), 'utf8');
  assert.match(emptyTypes, /export declare function EmptyState\b/, 'empty-state.d.ts must export EmptyState');
  const avatarTypes = fs.readFileSync(new URL('../library/types/avatar.d.ts', import.meta.url), 'utf8');
  assert.match(avatarTypes, /export declare function Avatar\b/, 'avatar.d.ts must export Avatar');
  assert.match(avatarTypes, /export declare function AvatarGroup\b/, 'avatar.d.ts must export AvatarGroup');
  assert.match(avatarTypes, /export declare function avatarInitials\b/, 'avatar.d.ts must export avatarInitials');
  const tooltipTypes = fs.readFileSync(new URL('../library/types/glass/glass-tooltip.d.ts', import.meta.url), 'utf8');
  assert.match(tooltipTypes, /export declare function GlassTooltip\b/, 'glass-tooltip.d.ts must export GlassTooltip');
  const kbdTypes = fs.readFileSync(new URL('../library/types/kbd.d.ts', import.meta.url), 'utf8');
  assert.match(kbdTypes, /export declare function Kbd\b/, 'kbd.d.ts must export Kbd');
  const formFieldTypes = fs.readFileSync(new URL('../library/types/form-field.d.ts', import.meta.url), 'utf8');
  assert.match(formFieldTypes, /export declare function FormField\b/, 'form-field.d.ts must export FormField');
  const radioTypes = fs.readFileSync(new URL('../library/types/radio-group.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['RadioGroup', 'RadioItem']) {
    assert.match(radioTypes, new RegExp(`export declare function ${symbol}\\b`), `radio-group.d.ts must export ${symbol}`);
  }
  const stepperTypes = fs.readFileSync(new URL('../library/types/number-stepper.d.ts', import.meta.url), 'utf8');
  assert.match(stepperTypes, /export declare function NumberStepper\b/, 'number-stepper.d.ts must export NumberStepper');
  const passwordTypes = fs.readFileSync(new URL('../library/types/password-input.d.ts', import.meta.url), 'utf8');
  assert.match(passwordTypes, /export declare function PasswordInput\b/, 'password-input.d.ts must export PasswordInput');
  const paginationTypes = fs.readFileSync(new URL('../library/types/pagination.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['Pagination', 'paginationWindow']) {
    assert.match(paginationTypes, new RegExp(`export declare function ${symbol}\\b`), `pagination.d.ts must export ${symbol}`);
  }
  const separatorTypes = fs.readFileSync(new URL('../library/types/separator.d.ts', import.meta.url), 'utf8');
  assert.match(separatorTypes, /export declare function Separator\b/, 'separator.d.ts must export Separator');
  const statCardTypes = fs.readFileSync(new URL('../library/types/stat-card.d.ts', import.meta.url), 'utf8');
  assert.match(statCardTypes, /export declare function StatCard\b/, 'stat-card.d.ts must export StatCard');
  const otpTypes = fs.readFileSync(new URL('../library/types/otp-input.d.ts', import.meta.url), 'utf8');
  assert.match(otpTypes, /export declare function OtpInput\b/, 'otp-input.d.ts must export OtpInput');
  const stepsTypes = fs.readFileSync(new URL('../library/types/stepper.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['Stepper', 'resolveStepStatus']) {
    assert.match(stepsTypes, new RegExp(`export declare function ${symbol}\\b`), `stepper.d.ts must export ${symbol}`);
  }
  const timelineTypes = fs.readFileSync(new URL('../library/types/timeline.d.ts', import.meta.url), 'utf8');
  assert.match(timelineTypes, /export declare function Timeline\b/, 'timeline.d.ts must export Timeline');
  const dlTypes = fs.readFileSync(new URL('../library/types/description-list.d.ts', import.meta.url), 'utf8');
  assert.match(dlTypes, /export declare function DescriptionList\b/, 'description-list.d.ts must export DescriptionList');
  const copyBtnTypes = fs.readFileSync(new URL('../library/types/copy-button.d.ts', import.meta.url), 'utf8');
  assert.match(copyBtnTypes, /export declare function CopyButton\b/, 'copy-button.d.ts must export CopyButton');
  const dropzoneTypes = fs.readFileSync(new URL('../library/types/dropzone.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['Dropzone', 'filterDroppedFiles']) {
    assert.match(dropzoneTypes, new RegExp(`export declare function ${symbol}\\b`), `dropzone.d.ts must export ${symbol}`);
  }
  const tagTypes = fs.readFileSync(new URL('../library/types/tag.d.ts', import.meta.url), 'utf8');
  assert.match(tagTypes, /export declare function Tag\b/, 'tag.d.ts must export Tag');
  const splitterTypes = fs.readFileSync(new URL('../library/types/splitter.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['SplitPane', 'clampSplit']) {
    assert.match(splitterTypes, new RegExp(`export declare function ${symbol}\\b`), `splitter.d.ts must export ${symbol}`);
  }
  const codeBlockTypes = fs.readFileSync(new URL('../library/types/code-block.d.ts', import.meta.url), 'utf8');
  assert.match(codeBlockTypes, /export declare function CodeBlock\b/, 'code-block.d.ts must export CodeBlock');
  const domTypes = fs.readFileSync(new URL('../library/types/dom/index.d.ts', import.meta.url), 'utf8');
  for (const symbol of ['mountUI', 'openMenu', 'createPopover', 'openDialog', 'showToast', 'attachTooltip']) {
    assert.match(domTypes, new RegExp(`export function ${symbol}\\b`), `dom/index.d.ts must declare ${symbol}`);
  }
  assert.equal(Object.hasOwn(pkg.dependencies ?? {}, '@awesome.me/webawesome'), false, 'package.json must not depend on @awesome.me/webawesome');
  const domCss = fs.readFileSync(new URL('../library/dom-styles.css', import.meta.url), 'utf8');
  assert.doesNotMatch(domCss, /wa-(?:popup|tooltip|switch|color-picker|select|tab|tree|slider)/, 'Built library/dom-styles.css must not contain legacy wa-* selectors');
  for (const selector of ['.tblu-list-row', '.tblu-floating-toolbar', '.tblu-alert', '.tblu-empty-state', '.tblu-kbd', '.tblu-form-field', '.tblu-separator', '.tblu-stat-card', '.tblu-steps', '.tblu-timeline', '.tblu-dl', '.tblu-chip', '.tblu-dropzone', '.tblu-code-block', '.tblu-tabs-slider', '.tblu-toaster', '.tblu-toast', '.tblu-toast__body', '.tblu-toast__corner', '.tblu-toast-head', '.tblu-toast-head__btn', '.tblu-glass-reveal']) {
    assert.ok(domCss.includes(selector), `Built library/dom-styles.css must include ${selector}`);
  }
  const glassToastSource = fs.readFileSync(new URL('../src/glass/glass-toast.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(glassToastSource, /group\/toast(?:er)?/, 'GlassToast must use semantic CSS classes so @tblu/ui/dom does not require @tblu/ui/styles.css');
  const reactCss = fs.readFileSync(new URL('../library/styles.css', import.meta.url), 'utf8');
  for (const [label, css] of [['library/dom-styles.css', domCss], ['library/styles.css', reactCss]]) {
    for (const match of css.matchAll(/\{([^{}]*-webkit-backdrop-filter:[^{}]*)\}/g)) {
      const body = match[1];
      assert.match(body, /(?:^|;)backdrop-filter:/, `${label} rule with -webkit-backdrop-filter must also emit standard backdrop-filter: ${body}`);
    }
  }
  assert.match(domCss, /\.tblu-root\[data-tblu-material=liquid\] \.tblu-overlay-panel\[data-glass-popup\]:not\(\[data-glass-off\]\)\{[^}]*backdrop-filter:none/, 'Overlay backdrop-filter reset must be scoped to active liquid glass popups');
  assert.match(domCss, /dialog\.tblu-dialog\{[^}]*inset:0[^}]*margin:auto|dialog\.tblu-dialog\{[^}]*margin:auto[^}]*inset:0/, 'dialog.tblu-dialog must explicitly declare inset:0 and margin:auto to survive Preflight');
  assert.match(domCss, /--tblu-frost-overlay-background:/, 'DOM tokens must define --tblu-frost-overlay-background for legible frosted overlays');
  for (const spaceToken of ['--tblu-space-1:', '--tblu-space-2:', '--tblu-space-3:', '--tblu-space-4:', '--tblu-space-5:', '--tblu-space-6:', '--tblu-space-8:']) {
    assert.ok(domCss.includes(spaceToken), `library/dom-styles.css must define ${spaceToken}`);
    assert.ok(reactCss.includes(spaceToken), `library/styles.css must define ${spaceToken}`);
  }
  assert.doesNotMatch(domCss, /@layer\s+components\b/, 'DOM styles must not introduce a top-level @layer components outside the tblu layer order');
  const glassLayerSource = fs.readFileSync(new URL('../src/glass/glass-layer.tsx', import.meta.url), 'utf8');
  const glassCssMatch = glassLayerSource.match(/export const GLASS_CSS = `([\s\S]*?)`/);
  assert.ok(glassCssMatch, 'Expected GLASS_CSS template in glass-layer.tsx');
  const glassCssNoComments = glassCssMatch[1].replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(glassCssNoComments, /@layer\b/, 'Runtime-injected GLASS_CSS must not declare @layer rules that can override host layer order');
  assert.match(reactCss, /@layer components\{[^}]*:where\(\[data-glass-host\]\)\{[^}]*(?:position:var\(--tblu-surface-position,relative\)|isolation:isolate)[^}]*(?:position:var\(--tblu-surface-position,relative\)|isolation:isolate)/, 'React styles.css must keep default [data-glass-host] positioning inside @layer components');
});

test('studio nativeRoutes map uniquely to canonical catalog items', () => {
  assert.equal(componentCatalog.length, 112);
  assert.equal(categories.length, 9);
  assert.ok(nativeRoutes.size > 0);
  const byId = new Map(componentCatalog.map(item => [item.id, item]));
  for (const [id, route] of nativeRoutes.entries()) {
    assert.ok(byId.has(id), `nativeRoutes references unknown component id ${id}`);
    assert.match(route, /^#\/[a-z]+\/[a-z-]+$/);
  }
  assert.ok(filterCatalog({ query: 'timeline' }).some(item => item.id === '97'));
});

test('color format helpers round-trip hex, rgb, hsl, and hsv', () => {
  assert.equal(formatColor('#3291ff', 'hex'), '#3291FF');
  assert.equal(formatColor('#3291ff', 'rgb'), 'rgb(50, 145, 255)');
  assert.equal(parseColor('rgb(50, 145, 255)', 'rgb'), '#3291ff');
  assert.equal(parseColor('#3291FF', 'hex'), '#3291ff');
  assert.equal(parseColor('not-a-color', 'hex'), undefined);
  assert.equal(parseColor('rgb(300, 0, 0)', 'rgb'), undefined);
  const hsl = formatColor('#3291ff', 'hsl');
  assert.match(hsl, /^hsl\(\d+, \d+%, \d+%\)$/);
  assert.ok(parseColor(hsl, 'hsl')?.startsWith('#'));
  const [h, s, v] = hexToHsv('#ff0000');
  assert.equal(h, 0);
  assert.equal(s, 1);
  assert.equal(v, 1);
  assert.equal(toHex([0, 255, 16]), '#00ff10');
});
