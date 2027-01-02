import { attachGlassLayer, GLASS_CSS } from '../glass/glass-layer';
import { createMorph, GLASS_POPUP_CSS } from '../glass/glass-popup';
import { liquidBlur, liquidContentOptics, liquidContentTint, liquidOptics, liquidTint } from '../glass/liquid-material';
import { getGlassEngine } from '../glass/engine';

const instances = new WeakMap();
const programSheets = new WeakSet();
const renderers = new WeakMap();
const overlayNodes = new WeakSet();
const canvasStyle = { position: 'absolute', zIndex: '-1', maxWidth: 'none', pointerEvents: 'none', width: '0', height: '0' };
const surfaceSelector = '[data-tblu-surface]';
const allowedTags = new Set(['BUTTON', 'A', 'DIV', 'SPAN', 'ARTICLE', 'SECTION', 'ASIDE', 'HEADER', 'DIALOG', 'NAV', 'MAIN', 'FORM', 'LABEL']);
function styles(doc) {
  if (programSheets.has(doc)) return;
  const style = doc.createElement('style');
  style.dataset.tbluGlassRenderer = '';
  style.textContent = GLASS_CSS + GLASS_POPUP_CSS;
  doc.head.append(style);
  programSheets.add(doc);
}
function canvasFor(host) {
  const canvas = host.ownerDocument.createElement('canvas');
  canvas.dataset.glassSkip = '';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, canvasStyle);
  host.prepend(canvas);
  return canvas;
}
function media(doc) {
  return doc.defaultView.matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)');
}
function activeTheme(element) {
  return element.closest('[data-tblu-material]') ?? element.ownerDocument.documentElement;
}
function isEnabled(theme, preference) {
  return theme.dataset.tbluMaterial === 'liquid' && !preference.matches;
}
function eligible(element) {
  return allowedTags.has(element.tagName) &&
    !overlayNodes.has(element) &&
    !element.matches('[data-glass-host], [data-glass-popup], .tblu-overlay-panel, .tblu-menu, [role=menuitem], [role=option]') &&
    !element.closest('.tblu-overlay-panel .tblu-menu');
}
function stateFor(host) {
  const theme = activeTheme(host);
  const css = host.ownerDocument.defaultView.getComputedStyle(theme);
  const read = (property, fallback) => {
    const value = Number.parseFloat(css.getPropertyValue(property));
    return Number.isFinite(value) ? value : fallback;
  };
  const flat = host.dataset.tbluSurface !== 'control' || host.classList.contains('tblu-control') || host.matches('label, form, .tblu-search, .global-search');
  const field = host.matches('.tblu-control-input, .tblu-control-textarea, .tblu-search, .global-search');
  const contentCard = host.dataset.tbluSurface === 'card' && host.dataset.tbluOptics !== 'lens';
  const baseOptics = contentCard ? liquidContentOptics : liquidOptics;
  const reduced = theme.dataset.tbluMotion === 'reduced';
  return {
    material: host.matches('[data-tblu-variant=primary], [data-tblu-variant=danger]') ? 'tinted' : 'clear',
    live: host.hasAttribute('data-tblu-live') || host.hasAttribute('data-glass-live'), roomX: 0, roomY: 0, fixedWidth: false,
    swell: (!flat || field) && !reduced, pull: !flat && !field && !reduced,
    dropletRef: { current: 'none' },
    tuneRef: { current: { tint: contentCard ? liquidContentTint : liquidTint, blur: read('--tblu-lens-blur', liquidBlur), optics: {
      ...baseOptics,
      refraction: read('--tblu-refraction', liquidOptics.refraction) * (contentCard ? (liquidContentOptics.refraction ?? 0.55) : 1),
      dispersion: read('--tblu-dispersion', liquidOptics.dispersion) * (contentCard ? 0.35 : 1),
    } }},
    pulseHoldRef: { current: undefined }, pokeRef: { current: null }, pulseRef: { current: null }, nodRef: { current: null },
  };
}
function registerSurface(host) {
  const canvas = canvasFor(host), state = stateFor(host);
  host.dataset.glassHost = '';
  host.dataset.tbluGlassSurface = '';
  const ownsField = !host.hasAttribute('data-glass-field') && host.matches('.tblu-control-input, .tblu-control-textarea, .tblu-search, .global-search');
  if (ownsField) host.dataset.glassField = host.matches('.tblu-search, .global-search') ? 'search' : 'text';
  let cleanup;
  try {
    cleanup = attachGlassLayer(canvas, state);
  } catch (error) {
    canvas.remove();
    delete host.dataset.glassHost;
    delete host.dataset.tbluGlassSurface;
    if (ownsField) delete host.dataset.glassField;
    throw error;
  }
  const registration = {
    refresh() {
      const updated = stateFor(host);
      if (state.swell !== updated.swell) {
        cleanup?.();
        Object.assign(state, updated);
        cleanup = attachGlassLayer(canvas, state);
      } else {
        state.tuneRef.current = updated.tuneRef.current;
        state.pokeRef.current?.();
      }
    },
    destroy() {
      cleanup?.();
      canvas.remove();
      delete host.dataset.glassHost;
      delete host.dataset.tbluGlassSurface;
      if (ownsField) delete host.dataset.glassField;
      renderers.delete(host);
    },
  };
  renderers.set(host, registration);
  return registration;
}

/** Mount the shared renderer on light-DOM surfaces without enclosing or replacing the authored node. */
export function createMaterial({ root = document, themeRoot = root.nodeType === 9 ? root.documentElement : root, selector = surfaceSelector } = {}) {
  if (instances.has(root)) return instances.get(root);
  const doc = root.nodeType === 9 ? root : root.ownerDocument;
  const preference = media(doc), owned = new Map(), visible = new Set();
  const tracked = new Set();
  let frame, destroyed = false;
  styles(doc);
  function attach(element) {
    if (!renderers.has(element) && eligible(element) && isEnabled(activeTheme(element), preference) && getGlassEngine()) {
      owned.set(element, registerSurface(element));
    }
  }
  const visibility = new doc.defaultView.IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target;
      if (entry.isIntersecting) { visible.add(element); attach(element); }
      else { visible.delete(element); owned.get(element)?.destroy(); owned.delete(element); }
    }
  }, { rootMargin: '200px 0px' });
  function update() {
    if (destroyed) return;
    const candidates = new Set(root.querySelectorAll(selector));
    if (root.matches?.(selector)) candidates.add(root);
    for (const element of tracked) {
      if (!candidates.has(element) || !element.isConnected) {
        visibility.unobserve(element);
        tracked.delete(element); visible.delete(element);
        owned.get(element)?.destroy(); owned.delete(element);
      }
    }
    for (const element of candidates) {
      if (!tracked.has(element) && !element.matches('[data-glass-host]:not([data-tblu-glass-surface]), .tblu-overlay-panel')) {
        visibility.observe(element);
        tracked.add(element);
      }
    }
    if (!isEnabled(themeRoot, preference)) {
      for (const [element, item] of owned) { item.destroy(); owned.delete(element); }
      return;
    }
    for (const element of visible) {
      if (!eligible(element) && !owned.has(element)) continue;
      if (!isEnabled(activeTheme(element), preference) || overlayNodes.has(element)) {
        owned.get(element)?.destroy(); owned.delete(element);
      } else attach(element);
    }
  }
  function refresh() {
    if (destroyed || frame !== undefined) return;
    frame = doc.defaultView.requestAnimationFrame(() => { frame = undefined; update(); });
  }
  function retune() {
    for (const item of owned.values()) item.refresh();
    refresh();
  }
  const observer = new doc.defaultView.MutationObserver(records => {
    if (records.some(record => record.type === 'attributes')) retune();
    else if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1 && !node.hasAttribute('data-glass-skip')))) refresh();
  });
  const scope = root.nodeType === 9 ? doc.documentElement : root;
  observer.observe(scope, { subtree: true, childList: true });
  observer.observe(themeRoot, { attributes: true, attributeFilter: ['data-tblu-theme','data-tblu-material','data-tblu-motion','style'], childList: true, subtree: false });
  preference.addEventListener('change', retune);
  const api = { refresh, destroy() {
    destroyed = true;
    doc.defaultView.cancelAnimationFrame(frame);
    observer.disconnect(); visibility.disconnect();
    preference.removeEventListener('change', retune);
    for (const item of owned.values()) item.destroy();
    owned.clear(); tracked.clear(); visible.clear(); instances.delete(root);
  } };
  instances.set(root, api);
  update();
  return api;
}

/** Shares the React popup's neck, surface, and exit clock with a positioned DOM popup. */
export function mountGlassPopup(panel, anchor, placement) {
  const doc = panel.ownerDocument, theme = activeTheme(anchor);
  if (!(anchor instanceof doc.defaultView.HTMLElement) || ['INPUT','SELECT','TEXTAREA','IMG'].includes(anchor.tagName) ||
      !isEnabled(theme, media(doc)) || theme.dataset.tbluMotion === 'reduced' || !getGlassEngine()) return null;
  styles(doc);
  if (overlayNodes.has(anchor)) return null;
  const painted = renderers.get(anchor);
  painted?.destroy();
  const anchorHadHost = anchor.hasAttribute('data-glass-host');
  overlayNodes.add(anchor);
  anchor.dataset.glassHost = '';
  panel.dataset.glassPopup = '';
  panel.dataset.glassSkip = '';
  panel.dataset.open = '';
  panel.dataset.side = String(placement || 'bottom').split('-')[0];
  const content = doc.createElement('div');
  content.dataset.glassList = '';
  content.className = 'tblu-popup-content';
  const contentNodes = [...panel.childNodes];
  content.append(...contentNodes);
  panel.append(content);
  const setIndices = () => content.querySelectorAll('[role=option], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]').forEach((option, i) => option.style.setProperty('--glass-i', i));
  setIndices();
  const hold = doc.createElement('span'), shadow = doc.createElement('span');
  hold.dataset.glassHold = '';
  shadow.dataset.glassCardShadow = '';
  hold.setAttribute('aria-hidden', 'true');
  shadow.setAttribute('aria-hidden', 'true');
  const anchorCanvas = canvasFor(anchor), panelCanvas = canvasFor(panel);
  panelCanvas.after(hold, shadow);
  const css = doc.defaultView.getComputedStyle(theme);
  const read = (property, fallback) => {
    const value = Number.parseFloat(css.getPropertyValue(property));
    return Number.isFinite(value) ? value : fallback;
  };
  const morph = createMorph(false, 'stretch', 'top', {
    blur: read('--tblu-lens-blur', liquidBlur),
    optics: {
      ...liquidOptics,
      refraction: read('--tblu-refraction', liquidOptics.refraction),
      dispersion: read('--tblu-dispersion', liquidOptics.dispersion),
    },
  });
  morph.setTempo('quick');
  const triggerCleanup = morph.setTrigger(anchorCanvas);
  const panelCleanup = morph.setPanel(panelCanvas, hold, shadow);
  const layout = new doc.defaultView.MutationObserver(() => setIndices());
  layout.observe(content, { childList: true, subtree: true });
  let closing;
  return {
    setPlacement(next) { panel.dataset.side = String(next || 'bottom').split('-')[0]; },
    close() {
      if (closing) return closing;
      panel.dataset.endingStyle = '';
      const animations = hold.getAnimations();
      let timer;
      closing = Promise.race([
        Promise.allSettled(animations.map(animation => animation.finished)),
        new Promise(resolve => { timer = doc.defaultView.setTimeout(resolve, 420); }),
      ]).finally(() => doc.defaultView.clearTimeout(timer));
      return closing;
    },
    destroy() {
      layout.disconnect();
      panelCleanup?.(); triggerCleanup?.();
      panelCanvas.remove(); anchorCanvas.remove(); hold.remove(); shadow.remove();
      content.replaceWith(...content.childNodes);
      for (const attribute of ['data-glass-popup','data-glass-skip','data-open','data-side','data-ending-style']) panel.removeAttribute(attribute);
      if (!anchorHadHost) delete anchor.dataset.glassHost;
      overlayNodes.delete(anchor);
    },
  };
}
