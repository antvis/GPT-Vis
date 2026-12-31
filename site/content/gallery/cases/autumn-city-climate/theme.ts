import type { CSSProperties } from 'react';
import { exampleChartTheme, exampleColors } from '../../../../app/gallery/official-example-theme';

const palette = {
  paper: '#f6f3ea',
  surface: '#fffdf8',
  ink: '#263a34',
  muted: '#68756f',
  rule: '#dce3dc',
  accent: '#cf6a49',
  signal: '#dceee8',
  tint: '#f2e2ad',
};

export const cityColors = {
  北京: '#cf6a49',
  上海: '#287f8e',
  广州: '#789858',
} as const;

export const climateColors = exampleColors(palette);
export type ClimateColors = CSSProperties & Record<`--demo-${string}`, string>;

export const climateChartTheme = exampleChartTheme(
  'gallery-autumn-city-climate',
  'Autumn city climate',
  palette,
  [cityColors['上海'], cityColors['广州']],
  true,
);
