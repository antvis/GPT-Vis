import type { CSSProperties } from 'react';
import type { ThemeSpec } from '../../../src';

type Palette = Record<
  'paper' | 'surface' | 'ink' | 'muted' | 'rule' | 'accent' | 'signal' | 'tint',
  string
>;

export const exampleColors = (
  palette: Palette,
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

export const exampleChartTheme = (
  id: string,
  label: string,
  palette: Palette,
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
