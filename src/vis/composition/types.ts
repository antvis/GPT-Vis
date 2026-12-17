import type { ThemeStyle, VisualizationTheme } from '../../types';
import type { AreaConfig } from '../area';
import type { BarConfig } from '../bar';
import type { ColumnConfig } from '../column';
import type { LineConfig } from '../line';
import type { PieConfig } from '../pie';
import type { ScatterConfig } from '../scatter';

type Chart = AreaConfig | BarConfig | ColumnConfig | LineConfig | PieConfig | ScatterConfig;
type Typed<T extends Chart> = T extends Chart ? T & { type: NonNullable<T['type']> } : never;
export type PanelChart = Typed<Chart>;
type ValueChart = Typed<BarConfig | ColumnConfig | LineConfig | AreaConfig>;

interface PanelOptions {
  title?: string;
  subtitle?: string;
  theme?: VisualizationTheme;
  style?: ThemeStyle;
}

export type ConcatConfig = PanelOptions & { type: 'concat' } & (
    { charts: PanelChart[]; shareScales?: never } | { charts: ValueChart[]; shareScales: ['value'] }
  );

type WithFields<T> = T | (T & Record<string, unknown>);
type Facet<T extends PanelChart> = T extends PanelChart
  ? {
      chart: Omit<T, 'data' | 'title'>;
      data: WithFields<T['data'][number]>[];
      includeOverall?: T['type'] extends 'scatter' ? boolean : never;
    }
  : never;

export type FacetConfig = PanelOptions & {
  type: 'facet';
  /** Literal field on each input row, independent of series color. */
  by: string;
} & Facet<Typed<Exclude<Chart, PieConfig>>>;

export type CompositionConfig = ConcatConfig | FacetConfig;
