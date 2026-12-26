import { bridgeProperty, equivalentValue, normalColor, preserveFocus } from './control-helpers.mjs';
import { createPopover } from './overlays.js';
import { mountTemporalPickers } from './temporal.js';
import { mountSelect } from './select.js';
import { mountFileInput, mountRangeBand } from './interaction-controls.js';
import { mountContinuousRange } from './continuous-range.js';
import { mountResponsiveDrawer } from './responsive-drawer.js';
import { mountCheckboxLens } from './checkbox-lens';
import { mountSwitchDrag } from './switch-drag.js';

const sourceSelector = 'select,input[type=color],input[type=file],.tblu-switch input[type=checkbox]';
const fieldSelector = '.tblu-field textarea,.tblu-field input:not([type]),.tblu-field input:is([type=text],[type=password],[type=email],[type=url],[type=number],[type=tel],[type=search])';
const hiddenStyles = { position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', border: '0', opacity: '0', pointerEvents: 'none' };
const excludedLabelContent = '.tblu-control,.tblu-control-error,.tblu-native-source,[aria-hidden=true],script,style,svg,input,select,textarea,button';
const colorSwatches = ['#3291ff', '#6556da', '#ad55ca', '#e54d75', '#f98135', '#3cb482', '#242635', '#f5f7ff'];
const setAttribute = (element, name, value) => {
  if (value === null || value === undefined) { if (element.hasAttribute(name)) element.removeAttribute(name); }
  else if (element.getAttribute(name) !== String(value)) element.setAttribute(name, String(value));
};

function textWithoutControls(element) {
  const copy = element.cloneNode(true);
  copy.querySelectorAll(excludedLabelContent).forEach(node => node.remove());
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

function accessibleName(source, document, fallback) {
  const references = source.getAttribute('aria-labelledby')?.trim().split(/\s+/) || [];
  const fromReferences = references.map(id => document.getElementById(id)).filter(Boolean).map(textWithoutControls).join(' ').trim();
  if (fromReferences) return fromReferences;
  const explicit = source.getAttribute('aria-label');
  if (explicit?.trim()) return explicit.trim();
  const labels = [...source.labels || []];
  if (!labels.length && source.closest('label')) labels.push(source.closest('label'));
  const fromLabels = labels.map(textWithoutControls).filter(Boolean).join(' ');
  return fromLabels || source.title || fallback || source.name || '';
}

function createSwitchControl(doc, view) {
  const button = doc.createElement('button');
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', 'false');
  button.className = 'tblu-switch-control';
  button.dataset.tbluAdapter = 'switch';
  const track = doc.createElement('span');
  track.className = 'tblu-switch__track';
  track.setAttribute('part', 'control');
  const thumb = doc.createElement('span');
  thumb.className = 'tblu-switch__thumb';
  track.append(thumb);
  button.append(track);
  let checked = false;
  Object.defineProperty(button, 'checked', {
    configurable: true,
    get: () => checked,
    set(next) {
      const value = Boolean(next);
      if (checked === value && button.getAttribute('aria-checked') === String(value) && button.hasAttribute('data-checked') === value) return;
      checked = value;
      button.setAttribute('aria-checked', String(checked));
      button.toggleAttribute('data-checked', checked);
    },
  });
  button.addEventListener('click', () => {
    if (button.disabled) return;
    button.checked = !button.checked;
    for (const type of ['input', 'change']) button.dispatchEvent(new view.Event(type, { bubbles: true, composed: true }));
  });
  return button;
}

function createColorControl(doc, view, label) {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'tblu-color-picker';
  button.dataset.tbluAdapter = 'color';
  const swatch = doc.createElement('span');
  swatch.className = 'tblu-color-picker__swatch';
  swatch.setAttribute('aria-hidden', 'true');
  button.append(swatch);
  let current = '#3291ff';
  let popup = null;
  const paint = value => {
    const normalized = normalColor(value);
    if (!normalized) return;
    current = normalized;
    swatch.style.setProperty('--swatch', current);
  };
  Object.defineProperty(button, 'value', {
    configurable: true,
    get: () => current,
    set: paint,
  });
  paint(current);
  const commit = next => {
    const normalized = normalColor(next);
    if (!normalized || normalized === current) return;
    paint(normalized);
    for (const type of ['input', 'change']) button.dispatchEvent(new view.Event(type, { bubbles: true, composed: true }));
  };
  const show = () => {
    if (button.disabled || !button.isConnected) return;
    if (popup?.isConnected) { popup.hidePopover(); popup = null; return; }
    const panel = doc.createElement('div');
    panel.className = 'tblu-color-popover tblu-stack';
    const grid = doc.createElement('div');
    grid.className = 'tblu-color-popover__swatches';
    for (const choice of colorSwatches) {
      const chip = doc.createElement('button');
      chip.type = 'button';
      chip.className = 'tblu-color-popover__chip';
      chip.style.setProperty('--swatch', choice);
      chip.setAttribute('aria-label', choice.toUpperCase());
      chip.setAttribute('aria-pressed', String(choice === current));
      chip.onclick = () => { commit(choice); popup?.hidePopover(); };
      grid.append(chip);
    }
    const input = doc.createElement('input');
    input.type = 'text';
    input.className = 'tblu-input';
    input.value = current.toUpperCase();
    input.maxLength = 7;
    input.setAttribute('aria-label', label || 'Hex color');
    input.oninput = () => { const parsed = normalColor(input.value); if (parsed) commit(parsed); };
    panel.append(grid, input);
    popup = createPopover(button, { content: panel, title: label || 'Color', placement: 'bottom-start', onClose: () => { popup = null; } });
  };
  button.show = show;
  button.addEventListener('click', show);
  return button;
}

/** Enhance native form controls while leaving their data and application handlers intact. */
export function mountControls(root = document, { icon, labels = {}, locale = (root.ownerDocument || root).documentElement?.lang || 'en' } = {}) {
  const document = root.ownerDocument || root, view = document.defaultView;
  const entries = new Map(), fields = new Map(), standardized = new Map(), selects = new Map(), files = new Map(), bands = new Map(), ranges = new Map(), drawers = new Map();
  const switches = new Map(), checks = new Map();
  let stopped = false, pending = false, syncing = false;
  const listeners = [];
  const listen = (target, type, handler, options) => { target.addEventListener(type, handler, options); const dispose = () => target.removeEventListener(type, handler, options); listeners.push(dispose); return dispose; };
  const withinRoot = node => node.isConnected && (root === document || root.contains(node));
  const defer = callback => (view?.queueMicrotask || queueMicrotask)(callback);
  const temporal = mountTemporalPickers(root, { icon, labels, locale });

  function sync(entry) {
    if (syncing || !withinRoot(entry.source)) return;
    syncing = true;
    try {
      const { source, control, kind } = entry;
      const nextDisabled = source.disabled || source.matches(':disabled');
      if (control.disabled !== nextDisabled) control.disabled = nextDisabled;
      const name = accessibleName(source, document, labels[kind]);
      setAttribute(control, 'aria-label', name);
      const retained = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(value => value && !(entry.sourceDescriptions || []).includes(value));
      entry.sourceDescriptions = (source.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      setAttribute(control, 'aria-describedby', [...new Set([...entry.sourceDescriptions, ...retained])].join(' ') || null);
      setAttribute(control, 'aria-invalid', source.getAttribute('aria-invalid'));
      if (kind === 'switch') {
        if (control.checked !== source.checked) control.checked = source.checked;
      } else if (!equivalentValue(control.value, source.value)) {
        control.value = source.value;
      }
      if (entry.wrapper.hasAttribute('data-disabled') !== nextDisabled) entry.wrapper.toggleAttribute('data-disabled', nextDisabled);
    } finally { syncing = false; }
  }

  function applyVisual(entry, type, emit = true) {
    const { source, control, kind } = entry;
    if (!withinRoot(source)) return;
    syncing = true;
    try {
      if (kind === 'switch') source.checked = control.checked;
      else {
        const value = normalColor(control.value);
        if (value) source.value = value;
      }
    } finally { syncing = false; }
    sync(entry);
    if (emit) source.dispatchEvent(new view.Event(type, { bubbles: true, composed: true }));
  }

  function enhance(source) {
    if (source.type === 'file') {
      if (files.has(source) || source.hidden || source.classList.contains('tblu-native-source')) return;
      files.set(source, mountFileInput(source, { chooseLabel: labels.chooseFiles, emptyLabel: labels.noFileSelected })); return;
    }
    if (source.localName === 'select') {
      if (selects.has(source) || source.classList.contains('tblu-native-source')) return;
      selects.set(source, mountSelect(source, { getLabel: () => accessibleName(source, document, labels.select) })); return;
    }
    if (!withinRoot(source) || source.dataset.tbluNativeSource || source.closest('.tblu-control')) return;
    const kind = source.type === 'color' ? 'color' : 'switch';
    const control = kind === 'color'
      ? createColorControl(document, view, accessibleName(source, document, labels.color))
      : createSwitchControl(document, view);
    const wrapper = document.createElement('span'); wrapper.className = `tblu-control tblu-control-${kind}`;
    if (kind !== 'switch') wrapper.dataset.tbluSurface = 'control';
    const attributes = new Map(['style', 'tabindex', 'aria-hidden', 'data-tblu-native-source'].map(name => [name, source.getAttribute(name)]));
    const entry = { source, control, wrapper, kind, attributes, restores: [], disposers: [], visualClick: false, hadClass: source.classList.contains('tblu-native-source') };
    const on = (target, type, handler, options) => { target.addEventListener(type, handler, options); entry.disposers.push(() => target.removeEventListener(type, handler, options)); };
    entries.set(source, entry);
    source.before(wrapper); wrapper.append(source, control);
    source.dataset.tbluNativeSource = kind; source.classList.add('tblu-native-source'); source.setAttribute('aria-hidden', 'true'); source.tabIndex = -1;
    Object.assign(source.style, hiddenStyles);
    for (const property of ['value', 'checked', 'defaultChecked', 'defaultValue', 'disabled', 'required']) entry.restores.push(bridgeProperty(source, property, () => sync(entry)));
    const originalFocus = Object.getOwnPropertyDescriptor(source, 'focus');
    Object.defineProperty(source, 'focus', { configurable: true, value: options => control.focus(options) });
    entry.restores.push(() => { if (originalFocus) Object.defineProperty(source, 'focus', originalFocus); else delete source.focus; });
    on(source, 'input', () => sync(entry)); on(source, 'change', () => sync(entry));
    on(source, 'invalid', event => { event.preventDefault(); sync(entry); control.focus(); });
    const activate = () => {
      if (!withinRoot(source) || control.disabled) return;
      if (kind === 'switch') control.click();
      else control.show?.();
    };
    on(control, 'click', () => { entry.visualClick = true; defer(() => { entry.visualClick = false; }); }, true);
    on(source, 'click', event => { event.preventDefault(); event.stopPropagation(); if (!entry.visualClick) activate(); defer(() => applyVisual(entry, 'change', false)); });
    for (const label of [...source.labels || []]) on(label, 'click', event => {
      if (event.composedPath().includes(control) || event.target === source) return;
      if (event.target.closest?.('button,a,input,select,textarea')) return;
      event.preventDefault(); activate();
    });
    for (const type of ['input', 'change']) on(control, type, event => { event.stopPropagation(); applyVisual(entry, type); });
    sync(entry);
  }

  function release(entry) {
    entries.delete(entry.source); entry.disposers.forEach(dispose => dispose()); entry.restores.forEach(restore => restore());
    for (const [name, value] of entry.attributes) { if (value === null) entry.source.removeAttribute(name); else entry.source.setAttribute(name, value); }
    if (!entry.hadClass) entry.source.classList.remove('tblu-native-source');
    if (entry.wrapper.contains(entry.source)) entry.wrapper.replaceWith(entry.source);
    else entry.wrapper.remove();
    entry.control.remove();
  }

  function syncField(entry) {
    const nextDisabled = entry.source.disabled || entry.source.matches(':disabled');
    if (entry.wrapper.hasAttribute('data-disabled') !== nextDisabled) entry.wrapper.toggleAttribute('data-disabled', nextDisabled);
    const nextReadonly = Boolean(entry.source.readOnly);
    if (entry.wrapper.hasAttribute('data-readonly') !== nextReadonly) entry.wrapper.toggleAttribute('data-readonly', nextReadonly);
    const nextInvalid = entry.source.getAttribute('aria-invalid') === 'true' || Boolean(entry.reportedInvalid && !entry.source.validity.valid);
    if (entry.wrapper.hasAttribute('data-invalid') !== nextInvalid) entry.wrapper.toggleAttribute('data-invalid', nextInvalid);
  }

  function enhanceField(source) {
    if (!withinRoot(source) || fields.has(source) || source.dataset.tbluNativeSource || source.closest('.tblu-control,.tblu-search')) return;
    const wrapper = document.createElement('span');
    wrapper.className = `tblu-control tblu-control-${source.localName === 'textarea' ? 'textarea' : 'input'}`;
    wrapper.dataset.tbluSurface = 'control';
    const entry = { source, wrapper, hadClass: source.classList.contains('tblu-input'), restores: [], disposers: [] };
    fields.set(source, entry); source.before(wrapper); wrapper.append(source); source.classList.add('tblu-input');
    for (const property of ['disabled', 'readOnly']) entry.restores.push(bridgeProperty(source, property, () => syncField(entry)));
    const invalid = () => { entry.reportedInvalid = true; syncField(entry); };
    const input = () => { if (source.validity.valid) entry.reportedInvalid = false; syncField(entry); };
    source.addEventListener('invalid', invalid); source.addEventListener('input', input);
    entry.disposers.push(() => source.removeEventListener('invalid', invalid), () => source.removeEventListener('input', input));
    syncField(entry);
  }

  function releaseField(entry) {
    fields.delete(entry.source); entry.restores.forEach(restore => restore()); entry.disposers.forEach(dispose => dispose());
    if (!entry.hadClass) entry.source.classList.remove('tblu-input');
    if (entry.wrapper.contains(entry.source)) entry.wrapper.replaceWith(entry.source); else entry.wrapper.remove();
  }

  function refresh() {
    if (stopped) return;
    return preserveFocus(document, () => {
      for (const [source, control] of files) if (!withinRoot(source)) { control.destroy(); files.delete(source); } else control.refresh();
      for (const [source, control] of bands) if (!withinRoot(source)) { control.destroy(); bands.delete(source); }
      for (const [source, control] of ranges) if (!withinRoot(source)) { control.destroy(); ranges.delete(source); } else control.refresh();
      for (const [source, control] of drawers) if (!withinRoot(source)) { control.destroy(); drawers.delete(source); }
      for (const [source, control] of switches) if (!withinRoot(source)) { control.destroy(); switches.delete(source); }
      for (const [source, control] of selects) if (!withinRoot(source)) { control.destroy(); selects.delete(source); } else control.refresh();
      for (const [source, control] of checks) {
        if (!withinRoot(source) || !source.closest('.tblu-check-host')) { control.destroy(); checks.delete(source); }
        else control.refresh();
      }
      temporal.refresh();
      for (const entry of [...entries.values()]) { if (!withinRoot(entry.source)) release(entry); else sync(entry); }
      for (const entry of [...fields.values()]) { if (!withinRoot(entry.source)) releaseField(entry); else syncField(entry); }
      for (const [element, className] of standardized) if (!withinRoot(element)) { element.classList.remove(className); standardized.delete(element); }
      const sources = [...root.querySelectorAll(sourceSelector)]; if (root.matches?.(sourceSelector)) sources.unshift(root);
      sources.forEach(enhance);
      for (const source of root.querySelectorAll('input[type=checkbox]:not(.tblu-native-source):not(.tblu-switch input):not([hidden])')) {
        if (!checks.has(source) && !source.closest('[data-glass-skip],[aria-hidden=true]')) checks.set(source, mountCheckboxLens(source));
      }
      const nativeFields = [...root.querySelectorAll(fieldSelector)]; if (root.matches?.(fieldSelector)) nativeFields.unshift(root);
      nativeFields.forEach(enhanceField);
      for (const slider of root.querySelectorAll('[data-tblu-range-band]')) if (!bands.has(slider)) bands.set(slider, mountRangeBand(slider));
      for (const source of root.querySelectorAll('input[type=range]')) if (!ranges.has(source)) ranges.set(source, mountContinuousRange(source));
      for (const drawer of root.querySelectorAll('[data-tblu-drawer]:not([data-tblu-responsive=false])')) if (!drawers.has(drawer)) drawers.set(drawer, mountResponsiveDrawer(drawer));
      for (const control of root.querySelectorAll('.tblu-switch-control')) if (!switches.has(control)) switches.set(control, mountSwitchDrag(control));
      for (const [selector, className] of [
        ['input[type=checkbox]:not(.tblu-native-source):not(.tblu-switch input)', 'tblu-checkbox'],
        ['input[type=range]', 'tblu-range'],
        ['input[type=file]', 'tblu-file'],
      ]) {
        root.querySelectorAll(selector).forEach(element => {
          if (!element.classList.contains(className)) { element.classList.add(className); standardized.set(element, className); }
        });
      }
    });
  }

  const schedule = () => { if (pending || stopped) return; pending = true; defer(() => { pending = false; refresh(); }); };
  const observer = new view.MutationObserver(schedule);
  observer.observe(root === document ? document.documentElement : root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['value', 'checked', 'disabled', 'readonly', 'required', 'multiple', 'selected', 'label', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid', 'title'] });
  listen(root, 'reset', () => view.setTimeout(() => {
    if (stopped) return;
    checks.forEach(control => control.refresh()); selects.forEach(control => control.refresh()); files.forEach(control => control.refresh()); ranges.forEach(control => control.refresh());
    for (const entry of entries.values()) sync(entry);
    for (const entry of fields.values()) { entry.reportedInvalid = false; entry.wrapper.removeAttribute('data-invalid'); syncField(entry); }
  }), true);
  refresh();
  return {
    refresh,
    destroy() {
      if (stopped) return;
      stopped = true; observer.disconnect(); temporal.destroy();
      for (const map of [selects, files, bands, ranges, drawers, switches, checks]) { map.forEach(control => control.destroy()); map.clear(); }
      listeners.forEach(dispose => dispose());
      for (const entry of [...entries.values()]) release(entry);
      for (const entry of [...fields.values()]) releaseField(entry);
      for (const [element, className] of standardized) element.classList.remove(className);
      standardized.clear();
    },
  };
}
