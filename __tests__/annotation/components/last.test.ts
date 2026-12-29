import { describe, expect, it } from 'vitest';
import { last } from '../../../src/annotation/components/last';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';
import type { Annotation } from '../../../src/types/annotation';

type Row = { time: number | string | null | undefined; value: number | null; group: string };
type LastOptions = Omit<Extract<Annotation<Row>, { type: 'last' }>, 'type'>;
const defaults = getAnnotationStyle(getThemeObject('line'));

function resolve(data: Row[], options: LastOptions = {}, series?: 'group') {
  return last.g2([{ type: 'last', ...options }], {
    chartType: 'line',
    mapping: { x: 'time', y: 'value', data, series },
    defaults,
  });
}

describe('last', () => {
  const north = { time: 1, value: 0, group: 'North' };
  const south = { time: 3, value: 10, group: 'South' };
  const missing = { ...north, time: 2, value: null };

  it('takes the last finite point in input order for each interleaved series', () => {
    const data = [{ ...north, time: 4, value: 20 }, south, north, missing];
    expect(resolve(data, {}, 'group')).toMatchObject([
      { data: [north], label: 'North: 0' },
      { data: [south], label: 'South: 10' },
    ]);
  });

  it('skips nonfinite ends and returns nothing when no point can be plotted', () => {
    const invalid = [missing, { ...north, value: NaN }, { ...north, value: Infinity }];
    expect(resolve([north, ...invalid])).toMatchObject([{ data: [north], label: 'Last: 0' }]);
    expect(resolve(invalid)).toEqual([]);
  });

  it('falls back to the last valid X position in each series', () => {
    const category = { ...south, time: 'Mar' };
    const invalid = [
      { ...north, time: NaN },
      { ...north, time: Infinity },
      { ...category, time: null },
      { ...category, time: undefined },
    ];
    expect(resolve([north, category, ...invalid], {}, 'group')).toMatchObject([
      { data: [north], label: 'North: 0' },
      { data: [category], label: 'South: 10' },
    ]);
    expect(resolve(invalid, {}, 'group')).toEqual([]);
  });

  it('uses the last matching input row for an explicit selector', () => {
    expect(
      resolve([north, south, missing], { data: { group: 'North' }, label: '' }, 'group'),
    ).toMatchObject([{ data: [missing], label: '' }]);
  });
});
