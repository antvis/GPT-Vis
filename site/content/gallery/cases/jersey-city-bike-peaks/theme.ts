import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#fff7ec',
  surface: '#fffdf9',
  ink: '#30233a',
  muted: '#6f6279',
  rule: '#ecdfe6',
  accent: '#2f6f9f',
  signal: '#ffd36e',
  tint: '#ffe4ef',
};

export const bikePeaksColors = exampleColors(palette);
export const bikePeaksChartTheme = exampleChartTheme(
  'gallery-jc-bike-peaks',
  'Jersey City bike peaks',
  palette,
  ['#e08a1e', '#c2255c'],
  true,
);
