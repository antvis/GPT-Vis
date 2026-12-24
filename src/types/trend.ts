export type TrendDataItem = {
  time: string | number;
  value: number;
  /** Preformatted value for tooltips and observed compact axis extrema. */
  valueLabel?: string;
  group?: string;
};

export interface TrendTooltipControls {
  /** Select a sample using the original horizontal axis value. */
  showTooltip(time: string | number): void;
  hideTooltip(): void;
}
