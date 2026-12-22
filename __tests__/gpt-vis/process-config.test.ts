import { describe, expect, it, vi } from 'vitest';
import { GPTVis } from '../../src';
import { processConfig } from '../../src/gpt-vis/process-config';
import { PanelElement } from '../helpers/panel-element';

vi.mock('@antv/t8', () => ({ Text: vi.fn() }));

describe('processConfig', () => {
  it('passes ordinary chart objects through and parses their syntax equivalent', () => {
    const config = { type: 'bar', data: [{ category: 'East', value: 20 }] };
    const syntax = 'vis bar\ndata\n  - category East\n    value 20';
    const processed = processConfig(config);
    expect(processed.chartConfig).toBe(config);
    expect(processed.syntax).toBeUndefined();
    expect(processConfig(syntax)).toEqual({
      type: 'bar',
      chartConfig: config,
      isPanel: false,
      syntax,
    });
  });

  it('leaves narrative text for the summary renderer', () => {
    const text = '# Sales\nTotal: [20](metric_value)';
    expect(processConfig(text)).toEqual({ type: 'summary', chartConfig: text, isPanel: false });
  });

  it.each(['concat', 'facet'])('requires JSON for %s before preparing panels', (type) => {
    expect(() => processConfig(`vis ${type}`)).toThrow(
      `Chart type "${type}" requires a JSON config object.`,
    );
  });

  it('prepares facets using the requested locale', () => {
    const data = [{ region: 'East', x: 1, y: 2 }];
    const config = {
      type: 'facet',
      by: 'region',
      chart: { type: 'scatter' },
      includeOverall: true,
      data,
    };
    expect(processConfig(config, 'zh-CN')).toMatchObject({
      type: 'facet',
      isPanel: true,
      chartConfig: {
        charts: [
          { title: '总体', data },
          { title: 'East', data },
        ],
      },
    });
  });

  it('rejects missing types and inherited keys before mounting a chart', () => {
    const container = new PanelElement();
    const vis = new GPTVis({ container: container as unknown as HTMLElement });
    expect(() => vis.render({})).toThrow('Chart type is required');
    expect(() => vis.render({ type: 'constructor' })).toThrow('Unsupported chart type');
    expect(container.children).toHaveLength(0);
  });
});
