import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f3f2ec',
  surface: '#ffffff',
  ink: '#151515',
  muted: '#525252',
  rule: '#d8d6ce',
  accent: '#1d4ed8',
  signal: '#ffffff',
  tint: '#fde047',
};

export const pulseColors = exampleColors(palette);
export const pulseChartTheme = exampleChartTheme(
  'gallery-bauhaus-llm',
  'LLM serving engines pulse',
  palette,
  ['#dc2626', '#ca8a04', '#0f766e'],
  false,
);
