/** Native viewport-clamped anchored popup positioning. */
export function mountAnchorPopup(popup, anchor, {
  placement = 'bottom-end',
  distance = 12,
  padding = 16,
  flip = true,
  shift = true,
  autoSize = true,
} = {}) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  let stopped = false;

  const parse = value => {
    const [side = 'bottom', align = 'center'] = String(value || 'bottom-end').split('-');
    return [side, align];
  };

  function update() {
    if (stopped || !anchor.isConnected || !popup.isConnected) return;
    const rect = anchor.getBoundingClientRect?.();
    if (!rect) {
      popup.dataset.currentPlacement = placement;
      return;
    }
    const vw = view?.innerWidth || doc.documentElement?.clientWidth || 1024;
    const vh = view?.innerHeight || doc.documentElement?.clientHeight || 768;
    const box = popup.getBoundingClientRect?.() || { width: 0, height: 0 };
    const pw = box.width || 0;
    const ph = box.height || 0;
    let [side, align] = parse(placement);

    const space = {
      top: rect.top - distance - padding,
      bottom: vh - rect.bottom - distance - padding,
      left: rect.left - distance - padding,
      right: vw - rect.right - distance - padding,
    };
    if (flip) {
      if (side === 'bottom' && ph > space.bottom && space.top > space.bottom) side = 'top';
      else if (side === 'top' && ph > space.top && space.bottom > space.top) side = 'bottom';
      else if (side === 'right' && pw > space.right && space.left > space.right) side = 'left';
      else if (side === 'left' && pw > space.left && space.right > space.left) side = 'right';
    }

    let left = 0;
    let top = 0;
    if (side === 'top' || side === 'bottom') {
      top = side === 'bottom' ? rect.bottom + distance : rect.top - distance - ph;
      if (align === 'start') left = rect.left;
      else if (align === 'end') left = rect.right - pw;
      else left = rect.left + (rect.width - pw) / 2;
      if (shift) left = Math.max(padding, Math.min(vw - pw - padding, left));
      if (autoSize) {
        const available = Math.max(80, Math.floor(side === 'bottom' ? space.bottom : space.top));
        popup.style.setProperty('--auto-size-available-height', `${available}px`);
      }
    } else {
      left = side === 'right' ? rect.right + distance : rect.left - distance - pw;
      if (align === 'start') top = rect.top;
      else if (align === 'end') top = rect.bottom - ph;
      else top = rect.top + (rect.height - ph) / 2;
      if (shift) top = Math.max(padding, Math.min(vh - ph - padding, top));
      if (autoSize) {
        const available = Math.max(80, Math.floor(vh - padding * 2));
        popup.style.setProperty('--auto-size-available-height', `${available}px`);
      }
    }

    popup.style.position = 'fixed';
    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;
    popup.dataset.currentPlacement = align === 'center' ? side : `${side}-${align}`;
  }

  const onMove = () => update();
  view?.addEventListener?.('resize', onMove, { passive: true });
  view?.addEventListener?.('scroll', onMove, { passive: true, capture: true });
  const ro = view?.ResizeObserver ? new view.ResizeObserver(onMove) : null;
  ro?.observe?.(anchor);
  ro?.observe?.(popup);
  update();

  return {
    update,
    destroy() {
      if (stopped) return;
      stopped = true;
      view?.removeEventListener?.('resize', onMove);
      view?.removeEventListener?.('scroll', onMove, true);
      ro?.disconnect?.();
    },
  };
}
