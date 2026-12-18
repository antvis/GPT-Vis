import type { Chart } from '@antv/g2';
import { expect, it, vi } from 'vitest';
import { renderChart, renderPanels, type PanelContext } from '../../../src/util/component/panel';
import { MockChart } from '../../helpers/renderers';

function prepare(orientation: PanelContext['orientation'], layout: PanelContext['layout'] = {}) {
  const chart = new MockChart();
  const render = vi.spyOn(chart, 'render');
  const panel: PanelContext = {
    orientation,
    layout,
    y: { domain: [20, 40], nice: false, tickCount: 5 },
  };
  renderChart(chart as unknown as Chart, panel);
  return { panel, render, options: () => chart.options() as Record<string, unknown> };
}

it('renders once after merging all extents and reserving space by orientation', () => {
  const bars = prepare('horizontal', {
    paddingRight: 85,
    extents: [{ axis: 'y', bounds: [0, 10] }],
  });
  const sibling = prepare('horizontal');
  const column = prepare('vertical', { insetTop: 45, extents: [{ axis: 'y', bounds: [50, 90] }] });
  const line = prepare('vertical');
  const children = [bars, sibling, column, line];
  for (const { render } of children) expect(render).not.toHaveBeenCalled();
  renderPanels(children.map(({ panel }) => panel));
  for (const { render, options } of children) {
    expect(render).toHaveBeenCalledTimes(1);
    expect(options()).toMatchObject({ scale: { y: { domain: [0, 90] } } });
  }
  expect(sibling.options().paddingRight).toBe(bars.panel.layout.paddingRight);
  expect(sibling.options().insetTop).toBeUndefined();
  expect(line.options().insetTop).toBe(column.panel.layout.insetTop);
  expect(line.options().paddingRight).toBeUndefined();
});
