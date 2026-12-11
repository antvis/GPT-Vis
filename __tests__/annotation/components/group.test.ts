import { describe, expect, it } from 'vitest';
import { group } from '../../../src/annotation/components/group';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

const data = [
  { time: 1, value: 10, group: 'North' },
  { time: 1, value: 12, group: 'South' },
  { time: 2, value: 20, group: 'North' },
];
const context = {
  chartType: 'line' as const,
  mapping: { x: 'time' as const, y: 'value' as const, series: 'group' as const, data },
  defaults: getAnnotationStyle(getThemeObject('line')),
};

describe('group', () => {
  it('selects all rows of each named series or combines them for a shared label', () => {
    const annotation = { type: 'group' as const, data: [{ group: 'North' }, { group: 'South' }] };
    expect(group.g2([annotation], context)).toMatchObject([
      { data: [data[0], data[2]], label: 'North' },
      { data: [data[1]], label: 'South' },
    ]);
    expect(group.g2([{ ...annotation, label: '' }], context)).toMatchObject([{ data, label: '' }]);
  });

  it('requires an existing series and a grouped or stacked interval layout', () => {
    const annotation = { type: 'group' as const, data: { group: 'North' } };
    const column = { ...context, chartType: 'column' as const };
    expect(() => group.g2([annotation], column)).toThrow('grouped or stacked');
    expect(
      group.g2([annotation], {
        ...column,
        sourceMarks: [{ type: 'interval', transform: [{ type: 'stackY' }] }],
      }),
    ).toMatchObject([{ data: [data[0], data[2]] }]);
    expect(() => group.g2([{ ...annotation, data: { group: 'Missing' } }], context)).toThrow(
      'matches no series',
    );
  });
});
