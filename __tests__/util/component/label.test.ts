import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import { formatDataLabelValue, getDataLabels } from '../../../src/util/component/label';

describe('formatDataLabelValue', () => {
  it.each([
    [0, '0'],
    [0.125, '0.125'],
    [-0.375, '−0.375'],
    [0.000123456, '0.0001235'],
    [1, '1'],
    [999.95, '1k'],
    [1_234.23, '1.234k'],
    [12_345_678, '12.35M'],
    [-1_250_000_000, '−1.25G'],
    [1e12, '1T'],
    [1e15, '1P'],
    ['12345678', '12345678'],
    ['Search: 39.4%', 'Search: 39.4%'],
  ])('formats %s as %s', (value, expected) => {
    expect(formatDataLabelValue(value)).toBe(expected);
  });
});

describe('getDataLabels', () => {
  const base = { id: 'test', label: 'Test' } as const;

  it('preserves explicit label outlines and allows disabling the automatic outline', () => {
    const explicit = getThemeObject('bar', base, {
      label: { stroke: '#123456', lineWidth: 3 },
    }).theme;
    expect(getDataLabels(explicit, { visible: true, text: 'value' })![0]).toMatchObject({
      stroke: '#123456',
      lineWidth: 3,
    });
    expect(getDataLabels(explicit, { visible: true, text: 'value' })![0].transform).toBeUndefined();
    const disabled = getThemeObject('bar', base, { label: { lineWidth: 0 } }).theme;
    expect(getDataLabels(disabled, { visible: true, text: 'value' })![0].lineWidth).toBe(0);
  });

  it('keeps label content and placement chart-owned while preserving theme contrast', () => {
    const { theme } = getThemeObject('column', {
      ...base,
      tokens: { colorText: '#111827', colorTextInverse: '#ffffff' },
      style: { label: { fontSize: 13, position: 'outside', transform: [{ type: 'overlapHide' }] } },
    });
    expect(
      getDataLabels(theme, {
        defaultVisible: true,
        text: 'value',
        position: 'inside',
        contrast: 'inside',
      }),
    ).toEqual([
      {
        text: 'value',
        formatter: formatDataLabelValue,
        position: 'inside',
        transform: [
          { type: 'contrastReverse', palette: ['#111827', '#ffffff'] },
          { type: 'overflowStroke' },
        ],
        lineWidth: 1.5,
        paintFirst: 'stroke',
        fill: '#ffffff',
        fontSize: 13,
      },
    ]);
    expect(getDataLabels(theme, { visible: false, text: 'value' })).toEqual([]);
    expect(getDataLabels(theme, { text: 'value' })).toBeUndefined();
    const explicit = getThemeObject('column', base, { label: { fill: '#f8fafc' } }).theme;
    expect(getDataLabels(explicit, { visible: true, text: 'value', contrast: 'inside' })).toEqual([
      {
        text: 'value',
        formatter: formatDataLabelValue,
        fill: '#f8fafc',
        transform: [{ type: 'overflowStroke' }],
        lineWidth: 1.5,
        paintFirst: 'stroke',
      },
    ]);
  });

  it('preserves explicit data label formatters', () => {
    const formatWithUnit = (value: unknown) => `${value} kg`;
    for (const formatter of ['~s', formatWithUnit]) {
      const [label] = getDataLabels({}, { defaultVisible: true, text: 'value', formatter })!;
      expect(label.formatter).toBe(formatter);
    }
  });
});
