import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f2f0e8',
  surface: '#ffffff',
  ink: '#1b1b1b',
  muted: '#5d5d5d',
  rule: '#d6d2c4',
  accent: '#0f5c52',
  signal: '#ffffff',
  tint: '#f2c14e',
};

export const libraryColors = exampleColors(palette);
export const libraryChartTheme = exampleChartTheme(
  'gallery-library',
  'Library usage',
  palette,
  ['#c2410c', '#1d4ed8'],
  false,
);
