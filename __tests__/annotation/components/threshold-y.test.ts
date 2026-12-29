import { expect, it } from 'vitest';
import { thresholdY } from '../../../src/annotation/components/threshold-y';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';

it('rejects a reversed span before creating a threshold path', () => {
  expect(() =>
    thresholdY.g2([{ type: 'thresholdY', threshold: 20, span: [3, 1] }], {
      chartType: 'line',
      mapping: { x: 'time', y: 'value', data: [{ time: 1, value: 20 }] },
      defaults: getAnnotationStyle(getThemeObject('line')),
    }),
  ).toThrow('Invalid annotation:');
});
