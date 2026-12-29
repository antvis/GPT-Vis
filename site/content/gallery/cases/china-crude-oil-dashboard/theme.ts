import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f2f1ec',
  surface: '#ffffff',
  ink: '#171717',
  muted: '#505050',
  rule: '#d9d7cf',
  accent: '#1d4ed8',
  signal: '#ffffff',
  tint: '#fde047',
};

export const oilColors = exampleColors(palette);
export const oilChartTheme = exampleChartTheme(
  'gallery-bauhaus-crude-oil',
  'China crude oil supply and demand',
  palette,
  ['#d97706'],
  false,
);
