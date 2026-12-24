import type { CompactConfig, ThemeStyle, TooltipConfig, VisualizationTheme } from './index';

export type TrendDataItem = {
  time: string | number;
  value: number;
  /** Preformatted value for tooltips and observed compact axis extrema. */
  valueLabel?: string;
  group?: string;
};

/** Options shared by time/value series, independent of their marks. */
export interface TrendConfig {
  data: TrendDataItem[];
  /** Render an inline trend for a metric or table cell. */
  compact?: CompactConfig;
  /** Show a local series legend. Hidden by default in compact mode. */
  legend?: boolean;
  /** Format numeric values, or disable the tooltip, crosshair and marker with false. */
  tooltip?: boolean | TooltipConfig;
  title?: string;
  subtitle?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export interface TrendTooltipControls {
  /** Select a sample using the original horizontal axis value. */
  showTooltip(time: string | number): void;
  hideTooltip(): void;
}
