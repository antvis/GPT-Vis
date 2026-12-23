import { expect, it, vi } from 'vitest';
import { createPanelGrid } from '../../src/gpt-vis/panel-grid';
import { PanelElement } from '../helpers/panel-element';

vi.mock('@antv/g2', async () => ({ Chart: (await import('../helpers/renderers')).MockChart }));

it('disposes replaced children and releases the last grid exactly once', async () => {
  const { MockChart } = await import('../helpers/renderers');
  const destroy = vi.spyOn(MockChart.prototype, 'destroy');
  const container = new PanelElement();
  const grid = createPanelGrid({ container: container as unknown as HTMLElement });
  const chart = { type: 'scatter' as const, data: [{ x: 1, y: 2 }] };
  try {
    grid.render({ type: 'concat', charts: [chart, chart] });
    grid.render({ type: 'facet', charts: [chart] });
    expect(destroy).toHaveBeenCalledTimes(2);
    expect(container.children).toHaveLength(1);
    grid.destroy();
    grid.destroy();
    expect(destroy).toHaveBeenCalledTimes(3);
    expect(container.children).toHaveLength(0);
  } finally {
    destroy.mockRestore();
  }
});
