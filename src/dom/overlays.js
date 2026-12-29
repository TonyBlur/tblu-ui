import { mountAnchorPopup } from './anchor-popup.js';
import { icon } from './icons.js';
import { createMaterial, mountGlassPopup } from './material.js';
import { menuEnter, menuLeave, stopPopupMotion } from './motion.js';

const byAnchor = new WeakMap();
const overlays = new Set();
function withinBranch(entry,parent){for(let current=entry;current;current=current.parent)if(current===parent)return true;return false;}
let nextOverlay = 0;
const ownedAttributes = ['aria-expanded', 'aria-controls', 'aria-haspopup'];

function reportError(anchor, error, onError) {
  const emit = failure => {
    const Event = anchor.ownerDocument.defaultView.CustomEvent;
    anchor.dispatchEvent(new Event('tblu-error', { bubbles: true, composed: true, detail: { error: failure, source: 'overlay' } }));
  };
  if (onError) {
    try { Promise.resolve(onError(error)).catch(emit); return; } catch (handlerError) { error = handlerError; }
  }
  emit(error);
}

export function nextTabTarget(anchor, popup, backwards) {
  const doc = anchor.ownerDocument, modal = anchor.closest('dialog[open],[aria-modal=true]');
  const candidates = [...(modal || doc).querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(element => {
    if (popup.contains(element) || element.disabled || element.closest('[inert],[hidden],[aria-hidden=true]')) return false;
    if (element.tabIndex < 0) return false;
    const style = doc.defaultView.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length;
  });
  const index = candidates.indexOf(anchor);
  if (index < 0) return null;
  const next = index + (backwards ? -1 : 1);
  return candidates[next] || (modal ? candidates[backwards ? candidates.length - 1 : 0] : null);
}

/** Create a nonmodal anchored surface. Repeating the same anchor toggles it closed. */
export function createPopover(anchor, { content, title = '', placement = 'bottom-end', onClose, onError,dismissOnOutside=true,closeOnEscape=true,kind='popover' } = {}) {
  if (!anchor?.ownerDocument || !content?.nodeType) throw new TypeError('An anchor and content Node are required');
  const existing = byAnchor.get(anchor);
  if (existing && existing.popup.isConnected) { existing.close(); return existing.popup; }
  for (const overlay of overlays) if (overlay.anchor===anchor && overlay.closing) overlay.close({immediate:true});
  const doc = anchor.ownerDocument, view = doc.defaultView;
  if (!anchor.isConnected) throw new TypeError('The overlay anchor must be connected');
  const popup = doc.createElement('div');
  popup.className = 'tblu-popup-anchor';
  popup.dataset.tbluPopup = '';
  popup.anchor = anchor; popup.placement = placement; popup.distance = 12;
  const panel = doc.createElement('div');
  panel.className = 'tblu-panel tblu-overlay-panel'; panel.id = `tblu-overlay-${++nextOverlay}`;
  // Modal positioning belongs to the dialog, never its anchored child panel.
  panel.style.setProperty('--tblu-surface-position','relative');
  panel.dataset.tbluSurface = 'panel'; panel.dataset.tbluElevation = '2';
  panel.dataset.tbluPopupKind = kind;
  panel.style.maxInlineSize = 'min(420px, calc(100vw - 32px))';
  panel.style.overflowWrap = 'anywhere';
  panel.setAttribute('role', 'dialog'); if (title) panel.setAttribute('aria-label', title);
  panel.append(content); popup.append(panel);
  const baseline = new Map(ownedAttributes.map(name => [name, anchor.getAttribute(name)]));
  anchor.setAttribute('aria-expanded', 'true'); anchor.setAttribute('aria-controls', panel.id);
  anchor.setAttribute('aria-haspopup', 'dialog');
  let closing, finalized = false, placementObserver, portalMaterial, themeObserver, resolveReady, liquidSurface, positioner;
  // Positioning also opens the native popover; first render alone is too early for focus.
  popup.ready = new Promise(resolve => { resolveReady = resolve; });
  const tokenNames = new Set();
  const themeRoot = anchor.closest('.tblu-root');
  function syncPortalTheme() {
    if (!themeRoot || themeRoot === doc.documentElement) return;
    popup.classList.add('tblu-root', 'tblu-ui');
    for (const name of ['theme', 'material', 'motion', 'input']) {
      const key = `tblu${name[0].toUpperCase()}${name.slice(1)}`;
      if (themeRoot.dataset[key]) popup.dataset[key] = themeRoot.dataset[key];
      else delete popup.dataset[key];
    }
    const computed = view.getComputedStyle(themeRoot), active = new Set();
    for (let i = 0; i < computed.length; i++) {
      const name = computed.item(i);
      if (name.startsWith('--tblu-')) { active.add(name); popup.style.setProperty(name, computed.getPropertyValue(name)); }
    }
    for (const name of tokenNames) if (!active.has(name)) popup.style.removeProperty(name);
    tokenNames.clear(); active.forEach(name => tokenNames.add(name));
    portalMaterial?.refresh();
  }
  syncPortalTheme();
  const parent=[...overlays].reverse().find(item=>!item.closing&&item.popup.contains(anchor));
  const entry = { anchor, popup, parent, closing:false, close: options => close(options) };
  function finalize() {
    if (finalized) return;
    finalized = true; positioner?.destroy(); liquidSurface?.destroy(); stopPopupMotion(panel);resolveReady(false); portalMaterial?.destroy(); popup.active = false; popup.remove(); overlays.delete(entry);
    try { Promise.resolve(onClose?.()).catch(error => reportError(anchor, error, onError)); } catch (error) { reportError(anchor, error, onError); }
  }
  function close({ immediate = false, returnFocus = false } = {}) {
    if (returnFocus && anchor.isConnected) anchor.focus({ preventScroll: true });
    if (closing) { if (immediate) finalize(); return closing; }
    entry.closing=true;
    for(const child of [...overlays])if(child!==entry&&withinBranch(child,entry))child.close({immediate:true});
    placementObserver?.disconnect(); themeObserver?.disconnect(); connectionObserver.disconnect();
    panel.inert = true; doc.removeEventListener('pointerdown', dismiss, true); doc.removeEventListener('keydown', escape, true);
    if (byAnchor.get(anchor) === entry) {
      byAnchor.delete(anchor);
      for (const [name, value] of baseline) value === null ? anchor.removeAttribute(name) : anchor.setAttribute(name, value);
    }
    if (immediate || !anchor.isConnected || !popup.isConnected) { finalize(); closing = Promise.resolve(); }
    else {
      closing = Promise.resolve().then(() => liquidSurface ? liquidSurface.close() : menuLeave(panel, anchor, popup.dataset.currentPlacement)).catch(error => reportError(anchor, error, onError)).then(finalize);
    }
    return closing;
  }
  const dismiss = event => { const path=event.composedPath(),inside=[...overlays].some(item=>withinBranch(item,entry)&&path.includes(item.popup));if(dismissOnOutside&&!inside&&!path.includes(anchor))close(); };
  const escape = event => { const top=[...overlays].reverse().find(item=>!item.closing&&item.popup.ownerDocument===doc);if(top===entry&&closeOnEscape&&event.key==='Escape'&&!event.defaultPrevented){event.preventDefault();close({returnFocus:true});} };
  const connectionObserver = new view.MutationObserver(() => { if (!anchor.isConnected || !popup.isConnected) close({ immediate: true }); });
  connectionObserver.observe(doc.documentElement, { subtree: true, childList: true });
  popup.hidePopover = close; popup._anchor = anchor; popup.panel = panel;
  byAnchor.set(anchor, entry); overlays.add(entry);
  (anchor.closest('dialog[open]')||doc.body).append(popup); popup.active = true;
  positioner = mountAnchorPopup(popup, anchor, { placement, distance: 12, padding: 16, flip: true, shift: true, autoSize: true });
  const materialRoot = themeRoot || doc.documentElement;
  if (themeRoot && themeRoot !== doc.documentElement) {
    portalMaterial = createMaterial({ root: popup, themeRoot: popup });
  }
  themeObserver = new view.MutationObserver(() => {
    if (themeRoot && themeRoot !== doc.documentElement) syncPortalTheme();
    if (liquidSurface && materialRoot.dataset.tbluMaterial !== 'liquid') {
      liquidSurface.destroy();
      liquidSurface = undefined;
      panel.removeAttribute('data-glass-popup');
    }
  });
  themeObserver.observe(materialRoot, { attributes: true, attributeFilter: ['data-tblu-theme', 'data-tblu-material', 'data-tblu-motion', 'data-tblu-input', 'style', 'class'] });
  Promise.resolve().then(() => {
    const enter = () => {
      placementObserver?.disconnect();
      if (popup.isConnected && !closing) {
        positioner?.update();
        resolveReady(true);
        try {
          liquidSurface = mountGlassPopup(panel, anchor, popup.dataset.currentPlacement);
          if (liquidSurface) {
            placementObserver = new view.MutationObserver(() => liquidSurface.setPlacement(popup.dataset.currentPlacement));
            placementObserver.observe(popup, { attributes: true, attributeFilter: ['data-current-placement'] });
          }
          if (!liquidSurface) Promise.resolve(menuEnter(panel, anchor, popup.dataset.currentPlacement)).catch(error => reportError(anchor, error, onError));
        }
        catch (error) { reportError(anchor, error, onError); }
      }
    };
    if (closing || !popup.isConnected) return;
    if (popup.hasAttribute('data-current-placement')) enter();
    else { placementObserver = new view.MutationObserver(enter); placementObserver.observe(popup, { attributes: true, attributeFilter: ['data-current-placement'] }); }
  }).catch(error => { reportError(anchor, error, onError); close({ immediate: true }); });
  doc.addEventListener('pointerdown', dismiss, true); doc.addEventListener('keydown', escape, true);
  return popup;
}

/** Remove every overlay anchored inside a root, including surfaces still exiting. */
export function destroyOverlays(root = document) {
  const pending = [];
  for (const entry of [...overlays]) {
    const contained = root.nodeType === 9 ? entry.anchor.ownerDocument === root : entry.anchor === root || root.contains(entry.anchor);
    if (contained) pending.push(entry.close({ immediate: true }));
  }
  return Promise.all(pending);
}

export function openMenu(anchor, { items = [], label = 'Actions', placement = 'bottom-end', onError } = {}) {
  const doc = anchor.ownerDocument;
  const menu = doc.createElement('div'); menu.className = 'tblu-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', label);
  let popup;
  items.forEach(item => {
    const button = doc.createElement('button'); button.type = 'button'; button.className = 'tblu-menu-item';
    button.setAttribute('role', 'menuitem'); button.tabIndex = -1; button.disabled = Boolean(item.disabled);
    if (item.variant) button.dataset.tbluVariant = item.variant;
    if (item.icon) { const template = doc.createElement('template'); template.innerHTML = icon(item.icon); button.append(template.content); }
    const text = doc.createElement('span'); text.textContent = item.label; button.append(text); menu.append(button);
    button.onclick = async () => {
      if (button.disabled) return;
      const hadFocus = menu.contains(doc.activeElement);
      let result;
      // Preserve the click's user activation for actions such as window.open().
      try { result = item.onSelect?.(); } catch (error) { reportError(anchor, error, onError); }
      const action = Promise.resolve(result).catch(error => reportError(anchor, error, onError));
      await Promise.all([popup.hidePopover(), action]);
      if (hadFocus && anchor.isConnected && (doc.activeElement === doc.body || menu.contains(doc.activeElement))) anchor.focus({ preventScroll: true });
    };
  });
  popup = createPopover(anchor, { content: menu, title: label, placement, onError, kind:'menu' });
  // A repeated same-anchor call toggles the previous surface and does not attach a new menu.
  if (!popup.panel.contains(menu)) return popup;
  popup.panel.removeAttribute('role'); popup.panel.removeAttribute('aria-label');
  menu.id = `${popup.panel.id}-menu`; anchor.setAttribute('aria-haspopup', 'menu'); anchor.setAttribute('aria-controls', menu.id);
  const buttons = [...menu.querySelectorAll('button:not(:disabled)')];
  menu.onkeydown = event => {
    if (event.key === 'Tab') {
      const target = nextTabTarget(anchor, popup, event.shiftKey);
      if (target) { event.preventDefault(); popup.hidePopover(); target.focus({ preventScroll: true }); }
      else doc.defaultView.setTimeout(() => popup.hidePopover(), 0);
      return;
    }
    if (!buttons.length) return;
    let index = buttons.indexOf(doc.activeElement);
    if (event.key === 'ArrowDown') index = (index + 1) % buttons.length;
    else if (event.key === 'ArrowUp') index = (index - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = buttons.length - 1;
    else return;
    event.preventDefault(); buttons[index]?.focus();
  };
  popup.ready.then(ready => {
    if (ready && popup.isConnected && !popup.panel.inert && anchor.getAttribute('aria-expanded') === 'true' && (doc.activeElement === anchor || doc.activeElement === doc.body)) buttons[0]?.focus({ preventScroll: true });
  }).catch(error => reportError(anchor, error, onError));
  return popup;
}
