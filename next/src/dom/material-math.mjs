/* Derived from tblu-bookmark / Pintree. MIT, Copyright (c) 2024 Pintree.io.
 * See LICENSE and THIRD_PARTY_NOTICES.md in the package root. */
const neutralPixel = new Uint32Array(Uint8Array.of(128, 128, 128, 255).buffer)[0];

export function bevelProfile(width, height, radius) {
  return {
    range: Math.min(28, Math.max(18, radius)),
    falloff: 1.35,
    scale: radius > 0 ? Math.min(28, Math.round(Math.min(width, height) * .4)) : 0,
  };
}

/** Preserve the uniform rounded-lens displacement field, including fractional radii. */
export function fillBevelPixels(pixels, columns, rows, width, height, radius, ratio, { range = 18, falloff = 1.7 } = {}) {
  new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length / 4).fill(neutralPixel);
  const xVectors = new Float64Array(columns);
  for (let x = 0; x < columns; x++) {
    const px = (x + .5) / ratio;
    xVectors[x] = px - Math.max(radius, Math.min(width - radius, px));
  }
  for (let y = 0; y < rows; y++) {
    const py = (y + .5) / ratio;
    const vy = py - Math.max(radius, Math.min(height - radius, py));
    for (let x = 0; x < columns; x++) {
      const vx = xVectors[x];
      if (!vx && !vy) continue;
      const length = Math.hypot(vx, vy), depth = radius - length;
      if (depth < 0 || depth >= range) continue;
      const strength = Math.pow(1 - depth / range, falloff) * .95;
      const i = (y * columns + x) * 4;
      pixels[i] = 128 + vx / length * strength * 127;
      pixels[i + 1] = 128 + vy / length * strength * 127;
    }
  }
}

/** CSS corner order: top-left, top-right, bottom-right, bottom-left. */
export function normalizeRadii(values, width, height) {
  const parse = (value, dimension) => {
    const amount = Number.parseFloat(value);
    return Math.max(0, Number.isFinite(amount) ? String(value).endsWith('%') ? amount * dimension / 100 : amount : 0);
  };
  const corners = Array.from({ length: 4 }, (_, index) => {
    const parts = String(values[index] ?? values[0] ?? '0').trim().split(/\s+/);
    return [parse(parts[0], width), parse(parts[1] ?? parts[0], height)];
  });
  // CSS scales all corners together when adjacent radii would overlap.
  const sums = [corners[0][0] + corners[1][0], corners[3][0] + corners[2][0], corners[0][1] + corners[3][1], corners[1][1] + corners[2][1]];
  const factor = Math.min(1, ...sums.map((sum, index) => sum ? (index < 2 ? width : height) / sum : 1));
  return corners.map(corner => corner.map(value => value * Math.max(0, factor)));
}

/** A geometry key includes every corner; zero is a real radius, never a fallback. */
export function geometryKey(width, height, corners) {
  return `${width}:${height}:${corners.flat().map(value => Math.round(value * 1000) / 1000).join(':')}`;
}

export function fillSurfacePixels(pixels, columns, rows, width, height, corners, ratio, profile) {
  new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length / 4).fill(neutralPixel);
  const { range = 18, falloff = 1.7 } = profile || {};
  const bevel = Math.min(range, width / 4, height / 4);
  const [tl, tr, br, bl] = corners;
  if (bevel <= 0 || corners.every(([rx, ry]) => !rx || !ry)) return;
  const arcs = [
    { cx: tl[0], cy: tl[1], rx: tl[0], ry: tl[1], sx: -1, sy: -1 },
    { cx: width - tr[0], cy: tr[1], rx: tr[0], ry: tr[1], sx: 1, sy: -1 },
    { cx: width - br[0], cy: height - br[1], rx: br[0], ry: br[1], sx: 1, sy: 1 },
    { cx: bl[0], cy: height - bl[1], rx: bl[0], ry: bl[1], sx: -1, sy: 1 },
  ];
  const innerLeft = Math.max(bevel, tl[0], bl[0]);
  const innerRight = width - Math.max(bevel, tr[0], br[0]);
  const innerTop = Math.max(bevel, tl[1], tr[1]);
  const innerBottom = height - Math.max(bevel, bl[1], br[1]);
  // The center samples the original backdrop without bending it.
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
    const px = (x + .5) / ratio, py = (y + .5) / ratio;
    if (px >= width || py >= height) continue;
    // The interior of the largest corner and the bevel can be skipped outright.
    if (px >= innerLeft && px <= innerRight && py >= innerTop && py <= innerBottom) continue;
    let depth = Infinity, nx = 0, ny = 0;
    let arc;
    for (const corner of arcs) {
      const { cx, cy, rx, ry, sx, sy } = corner;
      if (rx && ry && (px - cx) * sx > 0 && (py - cy) * sy > 0) {
        arc = corner;
        break;
      }
    }
    if (arc) {
      const dx = (px - arc.cx) / arc.rx, dy = (py - arc.cy) / arc.ry;
      nx = dx / arc.rx;
      ny = dy / arc.ry;
      const normal = Math.hypot(nx, ny);
      const radius = Math.hypot(dx, dy);
      depth = (1 - radius) * radius / normal;
      nx /= normal;
      ny /= normal;
    } else {
      // The tangent segments also refract. Choose their nearest outward normal.
      if (px >= tl[0] && px <= width - tr[0]) { depth = py; ny = -1; }
      if (py >= tr[1] && py <= height - br[1] && width - px < depth) { depth = width - px; nx = 1; ny = 0; }
      if (px >= bl[0] && px <= width - br[0] && height - py < depth) { depth = height - py; nx = 0; ny = 1; }
      if (py >= tl[1] && py <= height - bl[1] && px < depth) { depth = px; nx = -1; ny = 0; }
      // At an intentionally square corner, taper the bevel towards the vertex.
      const squareBlend = Math.max(0, Math.min(1,
        tl[0] && tl[1] ? 1 : (px + py - bevel) / bevel,
        tr[0] && tr[1] ? 1 : (width - px + py - bevel) / bevel,
        br[0] && br[1] ? 1 : (width - px + height - py - bevel) / bevel,
        bl[0] && bl[1] ? 1 : (px + height - py - bevel) / bevel));
      nx *= squareBlend;
      ny *= squareBlend;
    }
    if (depth < 0 || depth >= bevel) continue;
    const strength = Math.pow(1 - depth / bevel, falloff) * .6;
    const i = (y * columns + x) * 4;
    pixels[i] = 128 + nx * strength * 127;
    pixels[i + 1] = 128 + ny * strength * 127;
  }
}

export function isSelectedSurface(element) {
  const current=element.getAttribute('aria-current');if(current&&current!=='false')return true;
  if (['aria-selected', 'aria-checked', 'aria-pressed', 'aria-expanded', 'data-tblu-selected'].some(name => element.getAttribute(name) === 'true') ||
    element.getAttribute('data-tblu-selected') === '' ||
    (element.matches('input[type=checkbox],input[type=radio]') && element.checked)) return true;
  // Custom-element state uses the same generic contract, without depending on one library.
  try { return element.matches(':state(checked),:state(selected)'); } catch { return false; }
}
