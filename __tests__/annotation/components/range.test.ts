import { expect, it } from 'vitest';
import { prepareAnnotations } from '../../../src/annotation/registry';
import { getAnnotationDefaults } from '../../../src/theme/annotation';

it.each(['rangeInside', 'rangeOutside'] as const)(
  'rejects invalid fixed bounds for table %s even without rows',
  (type) => {
    const context = {
      chartType: 'table' as const,
      data: [],
      defaults: getAnnotationDefaults('table'),
    };
    for (const range of [
      [15, 0],
      [0, Infinity],
    ] as const)
      expect(() =>
        prepareAnnotations<{ value: number }, 'table'>(
          'table',
          [{ type, range: [...range], data: { field: 'value' } }],
          context,
        ),
      ).toThrow('range needs two finite, ordered bounds');
  },
);
