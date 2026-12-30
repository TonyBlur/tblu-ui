import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drawDom } from '../src/glass/dom-snapshot.ts';
import { createMaterial } from '../src/dom/material.js';

class FakeNode {
  constructor(tag, { rect, style = {}, attrs = {}, children = [], text = null } = {}) {
    this.nodeType = text !== null ? 3 : 1;
    this.nodeValue = text;
    this.tagName = tag?.toUpperCase() || '';
    this._rect = rect ?? { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
    this._style = {
      display: 'block',
      visibility: 'visible',
      opacity: '1',
      position: 'static',
      zIndex: 'auto',
      overflow: 'visible',
      backgroundColor: 'transparent',
      backgroundImage: 'none',
      backgroundAttachment: 'scroll',
      backgroundClip: 'border-box',
      borderTopWidth: '0px',
      borderTopStyle: 'none',
      borderTopColor: 'transparent',
      borderTopLeftRadius: '0px',
      backdropFilter: 'none',
      clipPath: 'none',
      animationName: 'none',
      transform: 'none',
      ...style,
    };
    this._attrs = new Map(Object.entries(attrs));
    this.style = {};
    this.childNodes = children;
  }
  getBoundingClientRect() { return this._rect; }
  hasAttribute(name) { return this._attrs.has(name); }
  getAttribute(name) { return this._attrs.get(name) ?? null; }
}

function makeCtx() {
  const fills = [];
  const strokes = [];
  return {
    fills,
    strokes,
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    save() {},
    restore() {},
    beginPath() {},
    roundRect() {},
    clip() {},
    setLineDash() {},
    fill() { fills.push(this.fillStyle); },
    stroke() { strokes.push(this.strokeStyle); },
  };
}

function withFakeGlobals(run) {
  const prev = {
    Element: globalThis.Element,
    Node: globalThis.Node,
    SVGSVGElement: globalThis.SVGSVGElement,
    HTMLCanvasElement: globalThis.HTMLCanvasElement,
    HTMLImageElement: globalThis.HTMLImageElement,
    HTMLVideoElement: globalThis.HTMLVideoElement,
    document: globalThis.document,
    getComputedStyle: globalThis.getComputedStyle,
    innerWidth: globalThis.innerWidth,
    innerHeight: globalThis.innerHeight,
  };
  globalThis.Element = FakeNode;
  globalThis.Node = { TEXT_NODE: 3 };
  globalThis.SVGSVGElement = class {};
  globalThis.HTMLCanvasElement = class {};
  globalThis.HTMLImageElement = class {};
  globalThis.HTMLVideoElement = class {};
  globalThis.getComputedStyle = (el) => el._style;
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 900;
  try {
    return run();
  } finally {
    Object.assign(globalThis, prev);
  }
}

test('drawDom reports no vertical scroll overlap for a docked sidebar column and detects overlap for a topbar', () => {
  withFakeGlobals(() => {
    const sidebar = new FakeNode('aside', {
      rect: { left: 12, top: 12, right: 260, bottom: 888, width: 248, height: 876 },
      style: { position: 'fixed' },
    });
    const card = new FakeNode('section', {
      rect: { left: 280, top: 120, right: 1240, bottom: 420, width: 960, height: 300 },
      attrs: { 'data-glass-ready': '', 'data-glass-tone': 'light' },
      style: { borderTopLeftRadius: '20px' },
    });
    const belowFoldCard = new FakeNode('section', {
      rect: { left: 280, top: 1100, right: 1240, bottom: 1400, width: 960, height: 300 },
      attrs: { 'data-glass-ready': '', 'data-glass-tone': 'light' },
    });
    const shell = new FakeNode('div', {
      rect: { left: 0, top: 0, right: 1280, bottom: 1600, width: 1280, height: 1600 },
      children: [sidebar, card, belowFoldCard],
    });
    const body = new FakeNode('body', {
      rect: { left: 0, top: 0, right: 1280, bottom: 1600, width: 1280, height: 1600 },
      style: { backgroundColor: 'rgb(238, 241, 247)' },
      children: [shell],
    });
    globalThis.document = {
      documentElement: { className: '', lang: 'zh-CN' },
      body,
      fullscreenElement: null,
      createRange: () => ({}),
    };

    // 1. Sidebar region (x: 4..268): no scrolling content overlaps its column.
    const sidebarFound = { pinned: [], touched: false, loose: false, scrollOverlapX: false, scrollOverlapY: false };
    drawDom(makeCtx(), body, {
      origin: { left: 12, top: 12 },
      region: { left: 4, top: 4, right: 268, bottom: 896 },
      skip: (el) => el === sidebar,
      found: sidebarFound,
    });
    assert.equal(sidebarFound.scrollOverlapY, false, 'docked sidebar has no vertically overlapping scrolling content');

    // 2. Topbar region (x: 280..1240, y: 12..68): cards lie directly in its vertical scroll column.
    const topbarCtx = makeCtx();
    const topbarFound = { pinned: [], touched: false, loose: false, scrollOverlapX: false, scrollOverlapY: false };
    drawDom(topbarCtx, body, {
      origin: { left: 280, top: 12 },
      region: { left: 272, top: 4, right: 1248, bottom: 140 },
      found: topbarFound,
    });
    assert.equal(topbarFound.scrollOverlapY, true, 'topbar detects overlapping cards in its scroll column');
    assert.ok(topbarCtx.fills.includes('rgb(255 255 255 / 0.62)'), 'lower ready glass card paints a clean surface proxy');
    assert.ok(topbarCtx.strokes.includes('rgb(23 32 50 / 0.12)'), 'lower ready glass card paints a crisp 1px border proxy');
  });
});

test('drawDom redirects document.body to document.fullscreenElement so underlying page cards cannot leak into fullscreen glass', () => {
  withFakeGlobals(() => {
    const pageCard = new FakeNode('div', {
      rect: { left: 0, top: 0, right: 1280, bottom: 800, width: 1280, height: 800 },
      style: { backgroundColor: 'rgb(255, 0, 0)' },
    });
    const player = new FakeNode('section', {
      rect: { left: 0, top: 0, right: 1280, bottom: 800, width: 1280, height: 800 },
      style: { position: 'fixed', backgroundColor: 'rgb(0, 0, 0)' },
    });
    const body = new FakeNode('body', {
      rect: { left: 0, top: 0, right: 1280, bottom: 800, width: 1280, height: 800 },
      children: [pageCard, player],
    });
    globalThis.document = {
      documentElement: { className: '', lang: 'zh-CN' },
      body,
      fullscreenElement: player,
      createRange: () => ({}),
    };

    const ctx = makeCtx();
    drawDom(ctx, body, {
      origin: { left: 0, top: 0 },
      region: { left: 0, top: 0, right: 1280, bottom: 800 },
    });
    assert.deepEqual(ctx.fills, ['rgb(0, 0, 0)'], 'only fullscreen element is painted; underlying red page card is excluded');
  });
});

test('createMaterial uses a 200px IntersectionObserver rootMargin to prevent edge thrashing', () => {
  const ioOptions = [];
  const doc = {
    nodeType: 9,
    head: { append() {} },
    documentElement: {
      dataset: { tbluMaterial: 'solid' },
      matches: () => false,
      querySelectorAll: () => [],
      closest: () => null,
    },
    querySelectorAll: () => [],
    createElement: () => ({ dataset: {}, textContent: '' }),
    defaultView: {
      matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
      IntersectionObserver: class {
        constructor(_cb, opts) { ioOptions.push(opts); }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
      MutationObserver: class {
        observe() {}
        disconnect() {}
      },
      requestAnimationFrame: () => 1,
      cancelAnimationFrame() {},
    },
  };
  const api = createMaterial({ root: doc, themeRoot: doc.documentElement });
  assert.equal(ioOptions.length, 1);
  assert.equal(ioOptions[0]?.rootMargin, '200px 0px');
  api.destroy();
});

test('glass-layer and engine wire scroll-driven reflection refresh and synchronous viewport visibility', () => {
  const layer = readFileSync(new URL('../src/glass/glass-layer.tsx', import.meta.url), 'utf8');
  const engine = readFileSync(new URL('../src/glass/engine.ts', import.meta.url), 'utf8');
  assert.match(layer, /visible:\s*isNearViewport\(\)/, 'attachGlassLayer initializes visibility synchronously');
  assert.match(layer, /rootMargin:\s*'200px 0px'/, 'attachGlassLayer matches createMaterial 200px IO warm zone');
  assert.match(layer, /view\.refreshReflection\s*=\s*true/, 'moving backdrop schedules throttled rim reflection updates');
  assert.match(engine, /const AROUND_SCROLL\s*=\s*140/, 'engine defines scroll-cadence rim reflection interval');
});
