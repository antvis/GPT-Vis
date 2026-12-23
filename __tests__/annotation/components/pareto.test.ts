import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Column, type ColumnConfig } from '../../../src/vis/column';
import { chartOptions } from '../../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { mockAnnotationRenderer } = await import('../../helpers/renderers');
  return mockAnnotationRenderer(await importOriginal());
});

const rows = [
  { category: '2', value: 0.55 },
  { category: '10', value: 0.25 },
  { category: '20', value: 0.2 },
];

function render(data = rows, threshold = 0.8, options: Partial<ColumnConfig> = {}) {
  Column({ container: {} as HTMLElement }).render({
    data,
    annotations: [{ type: 'pareto', threshold }],
    ...options,
  });
  return chartOptions.at(-1);
}

describe('column Pareto annotation', () => {
  beforeEach(() => {
    chartOptions.length = 0;
  });

  it('uses percentages for Pareto unless overridden separately', () => {
    const chart = Column({ container: {} as HTMLElement, locale: 'zh-CN' });
    const data = [
      { category: 'A', value: 0.75 },
      { category: 'B', value: 0.25 },
    ];
    const annotations = [{ type: 'pareto' as const, threshold: 0.8 }];
    chart.render({ data, annotations, label: true });
    const spec = chartOptions.at(-1);
    expect(spec.axis.y.labelFormatter(0.75)).toBe('75%');
    expect(spec.children[0].labels[0].formatter(0.75)).toBe('75%');
    expect(spec.children[0].tooltip.items[0](data[0])).toEqual({ name: '单项占比', value: '75%' });
    chart.render({
      data,
      annotations,
      axisYFormat: '.1%',
      label: { format: '.2%' },
      tooltip: { format: '.3f' },
    });
    const {
      axis,
      children: [column, line],
    } = chartOptions.at(-1);
    expect(axis.y.labelFormatter(0.75)).toBe('75.0%');
    expect(column.labels[0].formatter(0.75)).toBe('75.00%');
    expect(column.tooltip.items[0](data[0]).value).toBe('0.750');
    expect(line.tooltip.items[0]({ share: 1 }).value).toBe('1.000');
  });

  it('respects hidden labels and drops share defaults when Pareto is removed', () => {
    const chart = Column({ container: {} as HTMLElement });
    chart.render({ data: rows, label: false, annotations: [{ type: 'pareto', threshold: 0.8 }] });
    const pareto = chartOptions.at(-1);
    expect(pareto.children[0].labels).toEqual([]);
    expect(pareto.axis.y.labelFormatter(0.25)).toBe('25%');
    expect(pareto.children[0].tooltip.items[0](rows[1]).value).toBe('25%');

    chart.render({ data: rows });
    const plain = chartOptions.at(-1);
    expect(plain.axis.y.labelFormatter(0.25)).toBe('0.25');
    expect(plain.labels[0].formatter(0.25)).toBe('0.25');
    expect(plain.tooltip.items[0](rows[1]).value).toBe('0.25');
  });

  it('keeps axis, label, tooltip and annotation overrides independent', () => {
    const { children, axis } = render(rows, 0.8, {
      axisYFormat: '.2f',
      label: { format: '.1%' },
      tooltip: { format: '.2%' },
      annotations: [{ type: 'pareto', threshold: 0.8, format: '.3%' }],
    });
    expect(axis.y.labelFormatter(0.25)).toBe('0.25');
    expect(children[0].labels[0].formatter(0.25)).toBe('25.0%');
    expect(children[0].tooltip.items[0](rows[1]).value).toBe('25.00%');
    expect(children[1].tooltip.items[0]({ share: 0.8 }).value).toBe('80.00%');
    expect(children[4].labels[0].text()).toBe('80.000% threshold');
  });

  it('computes the native cumulative series and cutoff in column order', () => {
    const { children, axis, legend } = render(rows, 0.8, { axisYTitle: 'Share' });
    const [column, line, guide, point, threshold] = children;
    expect(children).toHaveLength(5);
    expect([column.type, line.type]).toEqual(['interval', 'line']);
    expect(column.data).toEqual(rows);
    expect(line.data).toEqual([
      { category: '2', share: 0.55 },
      { category: '10', share: 0.8 },
      { category: '20', share: 1 },
    ]);
    expect(column.scale.x.domain).toEqual(['2', '10', '20']);
    expect(column.scale.y).toMatchObject({ domain: [0, 1], nice: false });
    expect(line.scale.y).toEqual(column.scale.y);
    expect(axis.y.title).toBe('Share');
    expect(axis.y.labelFormatter(1)).toBe('100%');
    expect(column.labels[0].formatter(0.25)).toBe('25%');
    expect(column.tooltip.items[0](rows[1]).value).toBe('25%');
    expect(column.scale.color).toEqual(line.scale.color);
    expect(column.scale.color.domain).toEqual(['individual', 'cumulative']);
    expect(column.encode.color()).toBe('individual');
    expect(line.encode.color()).toBe('cumulative');
    expect(column.legend.color.labelFormatter('individual')).toBe('Individual share');
    expect(line.legend.color.labelFormatter('cumulative')).toBe('Cumulative share');
    expect(column.legend.color.itemMarker('individual')).toBe('rect');
    expect(line.legend.color.itemMarker('cumulative')).toBe('smooth');
    expect(legend).not.toBe(false);
    expect(column.style.opacity(rows[0])).toBe(1);
    expect(column.style.opacity(rows[1])).toBe(1);
    expect(column.style.opacity(rows[2])).toBeLessThan(1);
    expect(point.data).toEqual([{ category: '10', value: 0.8 }]);
    expect(guide.data).toEqual(point.data);
    expect(threshold.data).toEqual([{ value: 0.8 }]);
    expect(threshold.labels[0].text()).toBe('80% threshold');
  });

  it.each([
    [0, '2'],
    [0.55, '2'],
    [0.8, '10'],
    [0.8001, '20'],
    [1, '20'],
  ])('uses the first observed inclusive hit at %s', (threshold, rank) => {
    const { children } = render(rows, threshold);
    expect(children[3].data[0].category).toBe(rank);
    expect(children.at(-1).data).toEqual([{ value: threshold }]);
  });

  it.each([0, 1e-20])(
    'marks the first point to reach 100 percent with a tail share of %s',
    (tail) => {
      const data = rows.map((row, index) => ({ ...row, value: [0.6, 0.4, tail][index] }));
      const { children } = render(data, 1);
      expect(children[1].data.map(({ share }: { share: number }) => share)).toEqual([0.6, 1, 1]);
      expect(children[3].data).toEqual([{ category: '10', value: 1 }]);
      expect(children[0].style.opacity(data[2])).toBeLessThan(1);
    },
  );

  it('does not count a cumulative share just below 1 as reaching 100 percent', () => {
    const data = [
      { category: 'A', value: 1 - 5e-13 },
      { category: 'B', value: 5e-13 },
    ];
    const { children } = render(data, 1);
    expect(children[3].data).toEqual([{ category: 'B', value: 1 }]);
  });

  it('tolerates floating-point noise when testing the total and an inclusive cutoff', () => {
    const data = [0.7, 0.1, 0.1, 0.1].map((value, index) => ({ category: String(index), value }));
    const { children } = render(data, 0.8);
    expect(children[1].data.at(-1).share).toBe(1);
    expect(children[3].data[0].category).toBe('1');
    expect(children[3].data[0].value).toBeCloseTo(0.8);
  });

  it('leaves empty and zero-total data without cutoff emphasis, even at threshold zero', () => {
    for (const data of [[], [{ category: '1', value: 0 }]]) {
      const { children } = render(data, 0);
      expect(children).toHaveLength(data.length ? 3 : 2);
      expect(children[0].style.opacity).toBeUndefined();
      expect(children[0].scale.y.domain).toEqual([0, 1]);
      expect(children[1].data).toEqual(data.map(({ category }) => ({ category, share: 0 })));
    }
  });

  it.each([-0.01, 1.01, 50, NaN, Infinity])('rejects a non-ratio threshold: %s', (threshold) => {
    expect(() => render(rows, threshold)).toThrow(/threshold/);
  });

  it('rejects grouped or duplicate categories and invalid individual shares', () => {
    expect(() => render(rows.map((row) => ({ ...row, group: 'A' })))).toThrow(/ungrouped/);
    expect(() => render([rows[0], rows[0], rows[2]])).toThrow(/unique/);
    expect(() => render([{ category: '1', value: 1.1 }])).toThrow(/finite ratios/);
  });

  it('rejects truncated and overfull shares instead of normalizing them', () => {
    expect(() => render(rows.slice(0, 2))).toThrow(/full set of column shares/);
    expect(() => render([...rows, { category: '30', value: 0.05 }])).toThrow(
      /full set of column shares/,
    );
  });

  it('rejects multiple cutoffs even when another annotation separates them', () => {
    const first = { type: 'pareto' as const, threshold: 0.8 };
    expect(() =>
      render(rows, 0.8, {
        annotations: [first, { type: 'point', data: rows[0] }, { ...first, threshold: 0.9 }],
      }),
    ).toThrow(/one Pareto annotation/);
  });

  it.each(['Cutoff', ''])('uses the shared annotation label convention for %j', (label) => {
    const { children } = render(rows, 0.8, {
      label: { format: '.2%' },
      annotations: [{ type: 'pareto', threshold: 0.8, label }],
    });
    expect(children[0].labels[0].formatter(0.25)).toBe('25.00%');
    expect(children[1].legend.color.labelFormatter('cumulative')).toBe('Cumulative share');
    expect(children[1].tooltip.items[0]({ share: 0.8 })).toEqual({
      name: 'Cumulative share',
      value: '80%',
    });
    expect(children[3].labels.map(({ text }: { text: () => string }) => text())).toEqual(
      label ? [label] : [],
    );
    expect(children[4].labels[0].text()).toBe('80% threshold');
  });

  it.each([true, false])('keeps the detail tooltip with Pareto (details first: %s)', (first) => {
    const pareto = { type: 'pareto', threshold: 0.8 } as const;
    const sideColumns = {
      type: 'sideColumns',
      columns: [{ field: 'context', title: 'Context' }],
    } as const;
    const data = [{ category: 'A', value: 1, context: '120 orders' }];
    const {
      children: [column],
    } = render(data, 0.8, {
      annotations: first ? [sideColumns, pareto] : [pareto, sideColumns],
    });
    expect(column.tooltip.items.map((item: (row: object) => unknown) => item(data[0]))).toEqual([
      { name: 'Individual share', value: '100%' },
      { name: 'Context', value: '120 orders' },
    ]);
  });

  it('localizes both built-in legend entries without adding a naming option', () => {
    Column({ container: {} as HTMLElement, locale: 'zh-CN' }).render({
      data: rows,
      annotations: [{ type: 'pareto', threshold: 0.8 }],
    });
    const { labelFormatter } = chartOptions.at(-1).children[0].legend.color;
    expect(labelFormatter('individual')).toBe('单项占比');
    expect(labelFormatter('cumulative')).toBe('累计占比');
    expect(chartOptions.at(-1).children.at(-1).labels[0].text()).toBe('80% 门槛');
  });
});
