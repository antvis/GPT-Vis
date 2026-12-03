import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#fff8e7',
  surface: '#fffdfa',
  ink: '#321c32',
  muted: '#675266',
  rule: '#e8d9df',
  accent: '#c21d65',
  signal: '#ffb9d4',
  tint: '#ffe487',
};

export const reportColors = exampleColors(palette);
export const reportChartTheme = exampleChartTheme(
  'gallery-fizz',
  'Community report',
  palette,
  ['#3674c7', '#dc9826'],
  true,
);
