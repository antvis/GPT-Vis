import type { ThemeSpec } from '../../../../../src';

export const chartTheme = {
  id: 'steam-indie-observatory',
  label: 'Steam indie observatory',
  baseTheme: 'dark',
  tokens: {
    colorDefault: '#7ce3c0',
    category10: ['#7ce3c0', '#70a9f5', '#d0a9f5', '#efbb74', '#eb939f', '#b7cc78'],
    colorBackground: '#17242d',
    colorSurface: '#17242d',
    colorText: '#e7f1f5',
    colorTextSecondary: '#a7bbc8',
    colorStroke: '#344752',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 12,
  },
  style: {
    axis: { line: false, tick: false, gridLineDash: [3, 4] },
    mark: {
      interval: { radius: 3 },
      point: { stroke: '#17242d', lineWidth: 2 },
    },
  },
} satisfies ThemeSpec;
