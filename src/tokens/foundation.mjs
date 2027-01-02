/**
 * Canonical design token foundation shared by React (`src/styles.css`) and DOM (`src/dom/tokens.css`).
 * Tested by `test/design-tokens.test.mjs` to enforce cross-target parity and WCAG AA contrast.
 */

export const lightPalette = Object.freeze({
  '--tblu-surface-canvas': '#edf0f5',
  '--tblu-surface-sunken': '#e4e8f0',
  '--tblu-surface-base': '#f8f9fc',
  '--tblu-surface-elevated': '#ffffff',
  '--tblu-ink-primary': '#141b29',
  '--tblu-ink-secondary': '#4e5b71',
  '--tblu-ink-tertiary': '#64728a',
  '--tblu-border-subtle': 'rgb(20 29 47 / 0.08)',
  '--tblu-border-default': 'rgb(20 29 47 / 0.13)',
  '--tblu-border-strong': 'rgb(20 29 47 / 0.22)',
  '--tblu-accent-base': '#3291ff',
  '--tblu-success': '#16805a',
  '--tblu-warning': '#a65206',
  '--tblu-danger': '#c82843',
});

export const darkPalette = Object.freeze({
  '--tblu-surface-canvas': '#0b0e16',
  '--tblu-surface-sunken': '#0f131e',
  '--tblu-surface-base': '#151a27',
  '--tblu-surface-elevated': '#1c2334',
  '--tblu-ink-primary': '#f0f4fc',
  '--tblu-ink-secondary': '#a3b0c6',
  '--tblu-ink-tertiary': '#7c8ba5',
  '--tblu-border-subtle': 'rgb(205 220 255 / 0.09)',
  '--tblu-border-default': 'rgb(205 220 255 / 0.14)',
  '--tblu-border-strong': 'rgb(205 220 255 / 0.24)',
  '--tblu-success': '#47d19e',
  '--tblu-warning': '#f4b350',
  '--tblu-danger': '#ff7086',
});

export const spacingScale = Object.freeze({
  '--tblu-space-1': '4px',
  '--tblu-space-2': '8px',
  '--tblu-space-3': '12px',
  '--tblu-space-4': '16px',
  '--tblu-space-5': '20px',
  '--tblu-space-6': '24px',
  '--tblu-space-8': '32px',
});

export const typeScale = Object.freeze({
  '--tblu-text-xs': '11px',
  '--tblu-text-sm': '12px',
  '--tblu-text-base': '13px',
  '--tblu-text-md': '14px',
  '--tblu-text-lg': '16px',
  '--tblu-text-xl': '20px',
  '--tblu-text-2xl': '26px',
  '--tblu-tracking-tight': '-0.025em',
  '--tblu-tracking-normal': '0',
  '--tblu-tracking-wide': '0.02em',
});

export const motionDurations = Object.freeze({
  '--tblu-duration-press': '120ms',
  '--tblu-duration-exit': '150ms',
  '--tblu-duration-enter': '220ms',
  '--tblu-duration-modal': '280ms',
});

export const requiredSharedTokens = Object.freeze([
  ...Object.keys(lightPalette),
  ...Object.keys(spacingScale),
  ...Object.keys(typeScale),
  ...Object.keys(motionDurations),
  '--tblu-highlight-top',
  '--tblu-frost-sheen',
  '--tblu-focus-ring',
  '--tblu-shadow-1',
  '--tblu-shadow-2',
  '--tblu-shadow-3',
  '--tblu-success-soft',
  '--tblu-success-border',
  '--tblu-warning-soft',
  '--tblu-warning-border',
  '--tblu-danger-soft',
  '--tblu-danger-border',
]);

/** WCAG 2.1 relative luminance for a 6-digit hex color. */
export function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio between two 6-digit hex colors (1..21). */
export function contrastRatio(foregroundHex, backgroundHex) {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
