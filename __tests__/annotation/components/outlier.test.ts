import { describe, expect, it } from 'vitest';
import { outlier } from '../../../src/annotation/components/outlier';
import type { RendererAnnotation } from '../../../src/annotation/registry';
import { getAnnotationDefaults, getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

const defaults = getAnnotationStyle(getThemeObject('line'));
const tableDefaults = getAnnotationDefaults('table');
const rows = (values: (number | null)[], group = 'North') =>
  values.map((value, time) => ({ time, value, group }));
type Row = ReturnType<typeof rows>[number];
type OutlierOptions = Omit<Extract<RendererAnnotation<Row, 'g2'>, { type: 'outlier' }>, 'type'>;

function resolve(data: Row[], options: OutlierOptions = {}) {
  return outlier.g2([{ type: 'outlier', ...options }], {
    chartType: 'line',
    mapping: { x: 'time', y: 'value', series: 'group', data },
    defaults,
  });
}

describe('outlier', () => {
  it.each([
    [[-5, 2, 4, 6, 8, 15], []],
    [
      [-5.01, 2, 4, 6, 8, 15.01],
      [0, 5],
    ],
    [[null, NaN, Infinity, 10, 10, 100], []],
    [[10, 10, 10, 10, 100], [4]],
  ] satisfies [(number | null)[], number[]][])(
    'uses strict IQR fences for %j',
    (values, selected) => {
      const data = rows(values);
      expect(resolve(data)).toMatchObject(selected.map((time) => ({ data: [data[time]] })));
    },
  );

  it('isolates interleaved series and honors the scope and fence factor', () => {
    const north = rows([10, 11, 12, 13, 14, 15, 100]);
    const south = rows([1000, 1001, 1002, 1003, 1004, 1005, 1006], 'South');
    const data = north.flatMap((row, index) => [row, south[index]]);
    expect(resolve(data)).toMatchObject([{ data: [north[6]], label: 'Outlier: 100' }]);
    expect(resolve(data, { data: { group: 'South' } })).toEqual([]);
    const moderate = rows([0, 2, 4, 6, 8, 18]);
    expect(resolve(moderate)).toHaveLength(1);
    expect(resolve(moderate, { factor: 3 })).toEqual([]);
    expect(() => resolve(data, { factor: 0 })).toThrow('positive and finite');
  });

  it('selects a table cell while calculating from a different field', () => {
    const data = rows([0, 2, 4, 6, 8, 18]);
    expect(
      outlier.table([{ type: 'outlier', data: { field: 'value', column: 'time' } }], {
        chartType: 'table',
        data,
        defaults: tableDefaults,
      }),
    ).toMatchObject([{ data: [{ row: data[5], column: 'time' }], label: 'Outlier: 18' }]);
  });
});
