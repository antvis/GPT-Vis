import type { BuiltinThemeName, ThemeSpec, ThemeStyle } from './theme';

export type { Annotation, AnnotationOptions, AnnotationStyle } from './annotation';
export type { BuiltinThemeName, ChartType, ThemeSpec, ThemeStyle, ThemeTokens } from './theme';

/** Built-in visualization themes supported by GPT-Vis. */
export type VisualizationTheme = BuiltinThemeName | ThemeSpec;

/** Show, hide, or set a D3 number format for a chart's data labels. */
export type DataLabelConfig = boolean | { format: string };

/** D3 number format applied only to numeric tooltip values. */
export type TooltipConfig = { format: string };

/** Tick labels follow the encoded channels, even on transposed charts. */
export interface AxisLabelConfig {
  axisXLabel?: boolean;
  axisYLabel?: boolean;
}

/** Allow extra business fields on literals without requiring an index signature on interfaces. */
export type WithFields<T> = T | (T & Record<string, unknown>);

type LineType = 'solid' | 'dashed' | 'dotted';

export type LineChartStyle = ThemeStyle & {
  mark?: { line?: { type?: LineType } };
};

export type SeriesLineStyle = LineChartStyle & {
  /** Local line overrides keyed by the exact data[].group value. */
  series?: Record<string, { line: { type: LineType } }>;
};

/** Common construction options shared by every visualization. */
export interface VisualizationOptions {
  container: string | HTMLElement;
  width?: number;
  height?: number;
  /** A built-in theme name or reusable ThemeSpec. Defaults to `default`. */
  theme?: VisualizationTheme;
  /** Whether to render the outer wrapper. Defaults to `false`. */
  wrapper?: boolean;
  /** Locale used by user-facing labels and number formatting. */
  locale?: string;
}

/**
 * Tree graph data structure
 */
export interface TreeGraphData {
  name: string;
  description?: string; // For OrganizationChart
  children?: TreeGraphData[];
}

/**
 * Network graph data structure
 */
export interface GraphData {
  nodes: { name: string }[];
  edges: { source: string; target: string; name?: string }[];
}
