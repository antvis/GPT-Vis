import type { CSSProperties } from 'react';
import type { ThemeSpec } from '../../../src';

const reportPalette = {
  paper: '#fff8e7',
  surface: '#fffdfa',
  ink: '#321c32',
  muted: '#675266',
  rule: '#e8d9df',
  accent: '#c21d65',
  signal: '#ffb9d4',
  tint: '#ffe487',
};

const dashboardPalette: typeof reportPalette = {
  paper: '#f2f1ed',
  surface: '#fff',
  ink: '#171717',
  muted: '#505050',
  rule: '#dbdad5',
  accent: '#0066cc',
  signal: '#fff',
  tint: '#ffdf67',
};

const pageColors = (
  palette: typeof reportPalette,
): CSSProperties & Record<`--demo-${string}`, string> => ({
  '--demo-paper': palette.paper,
  '--demo-surface': palette.surface,
  '--demo-ink': palette.ink,
  '--demo-muted': palette.muted,
  '--demo-rule': palette.rule,
  '--demo-accent': palette.accent,
  '--demo-signal': palette.signal,
  '--demo-tint': palette.tint,
});

const chartTheme = (
  id: string,
  label: string,
  palette: typeof reportPalette,
  series: string[],
  rounded: boolean,
): ThemeSpec => ({
  id,
  label,
  baseTheme: 'default',
  tokens: {
    colorDefault: palette.accent,
    category10: [palette.accent, ...series],
    colorBackground: palette.surface,
    colorSurface: palette.surface,
    colorText: palette.ink,
    colorTextSecondary: palette.muted,
    colorStroke: palette.rule,
    fontFamily: rounded
      ? '"Alibaba PuHuiTi", system-ui, sans-serif'
      : 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    fontSize: 12,
  },
  style: {
    axis: { line: !rounded, tick: false, gridLineWidth: 1, gridLineDash: rounded ? [3, 4] : [] },
    mark: {
      interval: { radius: rounded ? 6 : 0 },
      line: { lineWidth: 3, lineCap: rounded ? 'round' : 'butt', shape: 'line' },
      point: {
        size: 4,
        shape: rounded ? 'point' : 'square',
        stroke: palette.surface,
        lineWidth: 1.5,
      },
    },
  },
});

export const reportColors = pageColors(reportPalette);
export const dashboardColors = pageColors(dashboardPalette);

export const reportChartTheme = chartTheme(
  'gallery-fizz',
  'Community report',
  reportPalette,
  ['#3674c7', '#dc9826'],
  true,
);
export const dashboardChartTheme = chartTheme(
  'gallery-bauhaus',
  'Retail dashboard',
  dashboardPalette,
  ['#d4a017', '#dc2626'],
  false,
);
