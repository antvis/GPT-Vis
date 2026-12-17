import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#eef4f1',
  surface: '#fbfdfc',
  ink: '#1c3330',
  muted: '#5a726e',
  rule: '#d8e4df',
  accent: '#0f766e',
  signal: '#9ad9c4',
  tint: '#f5d97a',
};

export const reportColors = exampleColors(palette);
export const reportChartTheme = exampleChartTheme(
  'library-usage',
  'Library usage report',
  palette,
  ['#d97706', '#2563eb'],
  true,
);
