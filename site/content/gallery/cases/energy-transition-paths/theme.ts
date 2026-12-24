import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f1f0e8',
  surface: '#fffef8',
  ink: '#17211b',
  muted: '#526057',
  rule: '#c9cec4',
  accent: '#146c60',
  signal: '#fffef8',
  tint: '#f2c94c',
};

export const energyColors = exampleColors(palette);

// Three comparison series plus a fourth color for the renewable-source breakdown.
export const energyChartTheme = exampleChartTheme(
  'gallery-energy-transition',
  'Energy transition paths',
  palette,
  ['#d95f43', '#2f6fed', '#e0a72e', '#6a4c93'],
  false,
);
