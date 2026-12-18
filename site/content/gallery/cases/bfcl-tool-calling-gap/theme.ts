import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f7f5f0',
  surface: '#ffffff',
  ink: '#18202c',
  muted: '#525e6f',
  rule: '#d6d2c8',
  accent: '#1d4ed8',
  signal: '#ffffff',
  tint: '#fbbf24',
};

export const bfclColors = exampleColors(palette);

export const bfclChartTheme = exampleChartTheme(
  'gallery-bauhaus-bfcl',
  'BFCL V4 tool-calling gap dashboard',
  palette,
  ['#d9381e', '#0f766e', '#c58b00'],
  false,
);
