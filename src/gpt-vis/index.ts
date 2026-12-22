import type { VisualizationOptions } from '../types';
import { resolveContainer } from '../util/container';
import { createVisWrapper, type WrapperInstance } from '../vis-wrapper';
import type { AreaConfig } from '../vis/area';
import { Area } from '../vis/area';
import type { BarConfig } from '../vis/bar';
import { Bar } from '../vis/bar';
import type { BoxplotConfig } from '../vis/boxplot';
import { Boxplot } from '../vis/boxplot';
import type { BulletConfig } from '../vis/bullet';
import { Bullet } from '../vis/bullet';
import type { ColumnConfig } from '../vis/column';
import { Column } from '../vis/column';
import { Concat, type ConcatConfig } from '../vis/concat';
import type { DualAxesConfig } from '../vis/dual-axes';
import { DualAxes } from '../vis/dual-axes';
import { Facet, type FacetConfig } from '../vis/facet';
import type { FishboneDiagramConfig } from '../vis/fishbone-diagram';
import { FishboneDiagram } from '../vis/fishbone-diagram';
import type { FlowDiagramConfig } from '../vis/flow-diagram';
import { FlowDiagram } from '../vis/flow-diagram';
import type { FunnelConfig } from '../vis/funnel';
import { Funnel } from '../vis/funnel';
import type { HeatmapConfig } from '../vis/heatmap';
import { Heatmap } from '../vis/heatmap';
import type { HistogramConfig } from '../vis/histogram';
import { Histogram } from '../vis/histogram';
import type { IndentedTreeConfig } from '../vis/indented-tree';
import { IndentedTree } from '../vis/indented-tree';
import type { LineConfig } from '../vis/line';
import { Line } from '../vis/line';
import type { LiquidConfig } from '../vis/liquid';
import { Liquid } from '../vis/liquid';
import type { MindmapConfig } from '../vis/mindmap';
import { Mindmap } from '../vis/mindmap';
import type { NetworkGraphConfig } from '../vis/network-graph';
import { NetworkGraph } from '../vis/network-graph';
import type { OrganizationChartConfig } from '../vis/organization-chart';
import { OrganizationChart } from '../vis/organization-chart';
import type { PieConfig } from '../vis/pie';
import { Pie } from '../vis/pie';
import type { RadarConfig } from '../vis/radar';
import { Radar } from '../vis/radar';
import type { SankeyConfig } from '../vis/sankey';
import { Sankey } from '../vis/sankey';
import type { ScatterConfig, ScatterDataItem } from '../vis/scatter';
import { Scatter } from '../vis/scatter';
import type { SummaryConfig } from '../vis/summary';
import { Summary } from '../vis/summary';
import type { TableConfig } from '../vis/table';
import { Table } from '../vis/table';
import type { TreemapConfig } from '../vis/treemap';
import { Treemap } from '../vis/treemap';
import type { VennConfig } from '../vis/venn';
import { Venn } from '../vis/venn';
import type { ViolinConfig } from '../vis/violin';
import { Violin } from '../vis/violin';
import type { WaterfallConfig } from '../vis/waterfall';
import { Waterfall } from '../vis/waterfall';
import type { WordCloudConfig } from '../vis/word-cloud';
import { WordCloud } from '../vis/word-cloud';
import { processConfig } from './process-config';

/**
 * Union type for all supported chart configurations
 */
export type GPTVisConfig =
  | AreaConfig
  | BarConfig
  | BoxplotConfig
  | BulletConfig
  | ColumnConfig
  | ConcatConfig
  | DualAxesConfig
  | FacetConfig
  | FlowDiagramConfig
  | FunnelConfig
  | HeatmapConfig
  | HistogramConfig
  | IndentedTreeConfig
  | LineConfig
  | LiquidConfig
  | MindmapConfig
  | NetworkGraphConfig
  | OrganizationChartConfig
  | PieConfig
  | RadarConfig
  | SankeyConfig
  | ScatterConfig
  | ScatterConfig<ScatterDataItem<string>>
  | SummaryConfig
  | TableConfig
  | TreemapConfig
  | VennConfig
  | ViolinConfig
  | WaterfallConfig
  | WordCloudConfig
  | FishboneDiagramConfig;

interface ChartInstance {
  render(config: unknown, syntax?: string): void;
  destroy(): void;
}

/**
 * GPTVis is the unified API for all chart types.
 * It provides a simple interface to render different types of visualizations.
 *
 * @example
 * ```ts
 * import { GPTVis } from '@antv/gpt-vis';
 *
 * const g = new GPTVis({
 *   container: '#container',
 *   width: 600,
 *   height: 400,
 *   theme: 'academy', // Optional theme
 *   wrapper: true, // Enable wrapper with tabs and controls (default: false)
 * });
 *
 * // Render with config object
 * g.render({
 *   type: 'pie',
 *   data: [
 *     { category: '分类一', value: 27 },
 *     { category: '分类二', value: 25 },
 *   ],
 *   innerRadius: 0.6,
 * });
 *
 * // Or render with syntax string
 * g.render(`
 * vis pie
 * data
 *   - category 分类一
 *     value 27
 *   - category 分类二
 *     value 25
 * innerRadius: 0.6
 * `);
 *
 * g.destroy();
 * ```
 */
export class GPTVis {
  private options: VisualizationOptions;
  private currentChart: ChartInstance | null = null;
  private currentChartType: string = '';
  private wrapperInstance: WrapperInstance | null = null;

  /**
   * Chart type registry mapping type strings to factory functions
   */
  private static readonly chartRegistry: Record<
    string,
    (options: VisualizationOptions) => ChartInstance
  > = {
    area: Area,
    bar: Bar,
    boxplot: Boxplot,
    bullet: Bullet,
    column: Column,
    concat: Concat,
    'dual-axes': DualAxes,
    facet: Facet,
    'flow-diagram': FlowDiagram,
    funnel: Funnel,
    heatmap: Heatmap,
    histogram: Histogram,
    'indented-tree': IndentedTree,
    line: Line,
    liquid: Liquid,
    mindmap: Mindmap,
    'network-graph': NetworkGraph,
    'organization-chart': OrganizationChart,
    pie: Pie,
    radar: Radar,
    sankey: Sankey,
    scatter: Scatter,
    summary: Summary,
    table: Table,
    treemap: Treemap,
    venn: Venn,
    violin: Violin,
    waterfall: Waterfall,
    'word-cloud': WordCloud,
    'fishbone-diagram': FishboneDiagram,
  };

  /**
   * Constructor
   * @param options - Visualization options containing container, dimensions, and optional theme
   */
  constructor(options: VisualizationOptions) {
    this.options = {
      ...options,
      container: resolveContainer(options.container),
    };
  }

  /**
   * Render a chart based on the provided configuration or syntax string.
   *
   * @param config - Chart configuration object (with type field) or syntax string (starting with 'vis [type]')
   *
   * @example
   * ```ts
   * // With config object
   * g.render({
   *   type: 'pie',
   *   data: [{ category: 'A', value: 30 }, { category: 'B', value: 70 }]
   * });
   *
   * // With syntax string
   * g.render(`
   * vis pie
   * data
   *   - category A
   *     value 30
   *   - category B
   *     value 70
   * `);
   * ```
   */
  render(config: string | GPTVisConfig | Record<string, unknown>): void {
    const { type, chartConfig, isPanel, syntax } = processConfig(config, this.options.locale);
    if (!Object.hasOwn(GPTVis.chartRegistry, type)) {
      const availableTypes = Object.keys(GPTVis.chartRegistry).join(', ');
      throw new Error(`Unsupported chart type: "${type}". Available types: ${availableTypes}`);
    }

    if (this.options.wrapper && !this.wrapperInstance) {
      this.wrapperInstance = createVisWrapper(this.options.container, {
        locale: this.options.locale || 'en-US',
      });
    }

    // Reuse existing chart instance if the chart type hasn't changed
    if (this.currentChart && this.currentChartType === type) {
      this.currentChart.render(chartConfig, syntax);
    } else {
      // Grids mount an isolated root and clean it up on failure. Other renderers
      // may clear the whole container and still need exclusive ownership.
      const previous = this.currentChart;
      if (!isPanel) {
        previous?.destroy();
        this.currentChart = null;
      }
      const next = GPTVis.chartRegistry[type]({
        ...this.options,
        container: this.wrapperInstance?.chartContainer ?? this.options.container,
      });
      try {
        next.render(chartConfig, syntax);
      } catch (error) {
        next.destroy();
        throw error;
      }
      if (isPanel) previous?.destroy();
      this.currentChart = next;
      this.currentChartType = type;
    }

    // Set chart reference in wrapper if wrapper is enabled
    if (this.wrapperInstance) {
      this.wrapperInstance.update(config, type);
      this.wrapperInstance.setChartRef(this.currentChart);
    }
  }

  /**
   * Destroy the current chart instance and clean up resources
   */
  destroy(): void {
    if (this.currentChart) {
      this.currentChart.destroy();
      this.currentChart = null;
      this.currentChartType = '';
    }
    if (this.wrapperInstance) {
      this.wrapperInstance.destroy();
      this.wrapperInstance = null;
    }
  }
}
