import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f2f1ed',
  surface: '#fff',
  ink: '#171717',
  muted: '#505050',
  rule: '#dbdad5',
  accent: '#0066cc',
  signal: '#fff',
  tint: '#ffdf67',
};

export const dashboardColors = exampleColors(palette);
export const dashboardChartTheme = exampleChartTheme(
  'gallery-bauhaus',
  'Retail dashboard',
  palette,
  ['#d4a017', '#dc2626'],
  false,
);
