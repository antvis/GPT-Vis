import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f2f1ed',
  surface: '#ffffff',
  ink: '#171717',
  muted: '#505050',
  rule: '#dbdad5',
  accent: '#0066cc',
  signal: '#ffffff',
  tint: '#ffdf67',
};

export const coffeeColors = exampleColors(palette);

export const coffeeChartTheme = exampleChartTheme(
  'gallery-coffee-growth',
  'Coffee growth dashboard',
  palette,
  ['#d4a017', '#dc2626'],
  false,
);
