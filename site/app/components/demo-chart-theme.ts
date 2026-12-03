import type { ThemeSpec } from '../../../src';

export function readDemoChartTheme(): ThemeSpec {
  const rootStyle = getComputedStyle(document.documentElement);
  const color = (name: string) => rootStyle.getPropertyValue(name).trim();
  const primary = color('--primary');
  const surface = color('--background');

  return {
    id: 'agent-demo',
    label: 'Agent demo',
    baseTheme: 'default',
    tokens: {
      colorDefault: primary,
      category10: [primary, color('--site-accent-display'), color('--site-accent-line')],
      colorBackground: surface,
      colorText: color('--site-ink'),
      colorTextSecondary: color('--site-muted'),
      colorStroke: color('--site-line-cool'),
      fontSize: 11,
    },
    style: {
      axis: { line: false, tick: false, gridLineWidth: 0.5, gridLineDash: [3, 4] },
      mark: {
        interval: { radiusTopLeft: 5, radiusTopRight: 5 },
        line: { lineWidth: 3, shape: 'smooth' },
        point: { size: 3, stroke: surface, lineWidth: 2 },
      },
    },
  };
}
