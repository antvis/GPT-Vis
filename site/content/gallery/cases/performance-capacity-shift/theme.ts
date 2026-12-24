import { exampleChartTheme } from '../../../../app/gallery/official-example-theme';

export const performancePalette = {
  paper: '#f1efe9',
  surface: '#fffefa',
  ink: '#171a24',
  muted: '#5a5e69',
  rule: '#c9c7c1',
  direct: '#155eef',
  proxy: '#ee5b35',
  signal: '#f1d45a',
  tint: '#dfe8ff',
};

export const performanceChartTheme = exampleChartTheme(
  'gallery-capacity-shift',
  'Load test capacity shift',
  {
    paper: performancePalette.paper,
    surface: performancePalette.surface,
    ink: performancePalette.ink,
    muted: performancePalette.muted,
    rule: performancePalette.rule,
    accent: performancePalette.direct,
    signal: performancePalette.signal,
    tint: performancePalette.tint,
  },
  [performancePalette.proxy],
  false,
);
