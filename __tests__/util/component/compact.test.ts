import { describe, expect, it } from 'vitest';
import { getCompact } from '../../../src/util/component/compact';

describe('getCompact', () => {
  it.each([undefined, false])('preserves regular layout when compact is %s', (config) => {
    const compact = getCompact(config);
    const regular = { title: 'Sales', legend: true, axis: { y: {} }, margin: 16 };
    expect(compact.enabled).toBe(false);
    expect({ ...regular, ...compact.layout }).toEqual(regular);
  });

  it('keeps shorthand and object defaults equivalent without imposing a chart scale', () => {
    const compact = getCompact(true);
    expect(getCompact({})).toEqual(compact);
    expect(getCompact({ axisLabels: false })).toEqual(compact);
    expect(compact.layout).not.toHaveProperty('scale');
    expect(compact.axisLabels).toBe(false);
    expect(getCompact({ axisLabels: true }).axisLabels).toBe(true);
  });
});
