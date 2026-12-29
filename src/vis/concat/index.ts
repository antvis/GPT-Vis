import {
  check,
  checkRows,
  panelBase,
  valueScale,
  type PanelChart,
  type PanelOptions,
  type PreparedPanels,
} from '../../gpt-vis/panel-config';
import { createPanelGrid } from '../../gpt-vis/panel-grid';

const chartTypes = ['bar', 'column', 'line', 'area', 'scatter', 'pie'];
type ValueChart = Exclude<PanelChart, { type: 'scatter' | 'pie' }>;

export type ConcatConfig = PanelOptions & { type: 'concat' } & (
    { charts: PanelChart[]; shareScales?: never } | { charts: ValueChart[]; shareScales: ['value'] }
  );

export const Concat = createPanelGrid;

export function prepareConcat(config: ConcatConfig): PreparedPanels {
  const base = panelBase(config, ['charts', 'shareScales']);
  const { charts, shareScales } = config;
  check(Array.isArray(charts) && charts.length, 'charts', 'expected a nonempty array');
  if (shareScales !== undefined)
    check(
      Array.isArray(shareScales) && shareScales.length === 1 && shareScales[0] === 'value',
      'shareScales',
      'expected ["value"]',
    );
  for (const [i, chart] of charts.entries()) {
    const path = `charts[${i}].`;
    check(chartTypes.includes(chart?.type), path + 'type', `expected ${chartTypes.join(', ')}`);
    if (shareScales)
      check(
        chart.type !== 'scatter' && chart.type !== 'pie',
        path + 'type',
        'no value axis for shareScales',
      );
    checkRows(chart, path);
  }
  return { ...base, charts, scales: shareScales ? { y: valueScale(charts) } : undefined };
}
