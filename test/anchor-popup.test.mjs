import test from 'node:test';
import assert from 'node:assert/strict';
import { mountAnchorPopup } from '../src/dom/anchor-popup.js';

function makePopupEnv({ vw = 1000, vh = 700, anchorRect, popupRect }) {
  const listeners = new Map();
  let observed = 0;
  let disconnected = false;
  const view = {
    innerWidth: vw,
    innerHeight: vh,
    addEventListener(type, fn) {
      listeners.set(type, (listeners.get(type) || 0) + 1);
      listeners.set(`${type}:fn`, fn);
    },
    removeEventListener(type) {
      listeners.set(type, Math.max(0, (listeners.get(type) || 1) - 1));
    },
    ResizeObserver: class {
      observe() { observed += 1; }
      disconnect() { disconnected = true; }
    },
  };
  const doc = { defaultView: view, documentElement: { clientWidth: vw, clientHeight: vh } };
  const styleProps = new Map();
  const popup = {
    isConnected: true,
    ownerDocument: doc,
    dataset: {},
    style: {
      position: '',
      left: '',
      top: '',
      setProperty(k, v) { styleProps.set(k, v); },
    },
    getBoundingClientRect: () => popupRect,
  };
  const anchor = {
    isConnected: true,
    ownerDocument: doc,
    getBoundingClientRect: () => anchorRect,
  };
  return { popup, anchor, styleProps, listeners, getObserved: () => observed, isDisconnected: () => disconnected };
}

test('mountAnchorPopup clamps horizontal shift and flips bottom-to-top near viewport edge', () => {
  const env = makePopupEnv({
    vw: 400,
    vh: 500,
    anchorRect: { left: 320, right: 390, top: 440, bottom: 480, width: 70, height: 40 },
    popupRect: { width: 220, height: 180 },
  });
  const controller = mountAnchorPopup(env.popup, env.anchor, {
    placement: 'bottom-start',
    distance: 10,
    padding: 16,
  });
  assert.equal(env.popup.dataset.currentPlacement, 'top-start');
  assert.equal(env.popup.style.position, 'fixed');
  // Clamped to vw - pw - padding = 400 - 220 - 16 = 164
  assert.equal(env.popup.style.left, '164px');
  // Flipped above anchor: top = 440 - 10 - 180 = 250
  assert.equal(env.popup.style.top, '250px');
  assert.equal(env.styleProps.get('--auto-size-available-height'), '414px');
  assert.equal(env.getObserved(), 2);

  controller.destroy();
  assert.equal(env.listeners.get('resize'), 0);
  assert.equal(env.listeners.get('scroll'), 0);
  assert.equal(env.isDisconnected(), true);
});

test('mountAnchorPopup flips right-to-left when insufficient space on right', () => {
  const env = makePopupEnv({
    vw: 600,
    vh: 600,
    anchorRect: { left: 500, right: 560, top: 200, bottom: 240, width: 60, height: 40 },
    popupRect: { width: 200, height: 120 },
  });
  const controller = mountAnchorPopup(env.popup, env.anchor, {
    placement: 'right',
    distance: 12,
    padding: 16,
  });
  assert.equal(env.popup.dataset.currentPlacement, 'left');
  // 500 - 12 - 200 = 288
  assert.equal(env.popup.style.left, '288px');
  // Centered vertically: 200 + (40 - 120) / 2 = 160
  assert.equal(env.popup.style.top, '160px');
  controller.destroy();
});
