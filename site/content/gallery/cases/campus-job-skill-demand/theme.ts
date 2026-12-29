import type { ThemeSpec } from '../../../../../src';

export const chartTheme = {
  id: 'campus-job-skill-demand',
  label: 'Campus job skill demand',
  baseTheme: 'default',
  tokens: {
    colorDefault: '#0066cc',
    category10: ['#0066cc', '#d4a017', '#dc2626', '#1f7a5c', '#7c3aed', '#0f766e'],
    colorBackground: '#ffffff',
    colorSurface: '#ffffff',
    colorText: '#171717',
    colorTextSecondary: '#505050',
    colorStroke: '#dbdad5',
    fontFamily: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
    fontSize: 12,
  },
  style: {
    axis: { line: true, tick: false, gridLineWidth: 1, gridLineDash: [] },
    mark: {
      interval: { radius: 0 },
      point: { size: 4, shape: 'square', stroke: '#ffffff', lineWidth: 1.5 },
    },
  },
} satisfies ThemeSpec;
