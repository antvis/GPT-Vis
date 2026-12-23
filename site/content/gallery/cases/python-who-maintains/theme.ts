import type { ThemeSpec } from '../../../../../src';

/** 名册配色：暖纸底、墨色正文、铁锈红与青蓝作为两个强调色。 */
export const ledgerPalette = {
  paper: '#f4efe3',
  paperDeep: '#e9e1cd',
  surface: '#fffdf7',
  ink: '#211d16',
  muted: '#6b6352',
  rule: '#d6ccb2',
  accent: '#1f4e57',
  rust: '#b3542e',
  gold: '#a97c1f',
  teal: '#2e7d6b',
  plum: '#6b4a6c',
};

export const tierColors = {
  high: '#b3542e',
  mid: '#a97c1f',
  low: '#1f4e57',
};

export const ledgerChartTheme = {
  id: 'gallery-python-who-maintains',
  label: 'Python maintainers ledger',
  baseTheme: 'default',
  tokens: {
    colorDefault: '#1f4e57',
    category10: ['#1f4e57', '#b3542e', '#a97c1f', '#2e7d6b', '#6b4a6c', '#6f7f95'],
    colorBackground: '#fffdf7',
    colorSurface: '#fffdf7',
    colorText: '#211d16',
    colorTextSecondary: '#6b6352',
    colorStroke: '#d6ccb2',
    fontFamily: "system-ui, -apple-system, 'Segoe UI', 'PingFang SC', sans-serif",
    fontSize: 12,
  },
  style: {
    axis: { line: true, tick: false, gridLineWidth: 1, gridLineDash: [] },
    mark: {
      interval: { radius: 0 },
      point: { size: 5, shape: 'circle', stroke: '#fffdf7', lineWidth: 1.5 },
    },
  },
} satisfies ThemeSpec;
