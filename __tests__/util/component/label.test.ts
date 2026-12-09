import { Selection } from '@antv/g2';
import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import {
  formatDataLabelValue,
  getDataLabelFormatter,
  getDataLabels,
} from '../../../src/util/component/label';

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

describe('getDataLabelFormatter', () => {
  it('formats finite numbers without changing text labels', () => {
    const formatter = getDataLabelFormatter({ format: '+.2f' })!;
    expect([2.18, -10.88, 'not a number', Infinity].map(formatter)).toEqual([
      '+2.18',
      '−10.88',
      'not a number',
      'Infinity',
    ]);
  });

  it.each(['invalid format', '1000d', ''])('ignores unusable formats (%s)', (format) => {
    expect(getDataLabelFormatter({ format })).toBeUndefined();
  });
});

describe('getDataLabels', () => {
  const base = { id: 'test', label: 'Test' } as const;
  const pie = { layout: { type: 'pie', count: 2 }, text: 'value' } as const;

  it('preserves explicit label outlines and allows disabling the automatic outline', () => {
    const explicit = getThemeObject('pie', base, {
      label: { stroke: '#123456', lineWidth: 3 },
    }).theme;
    const [manual] = getDataLabels(explicit, pie)!;
    expect(manual).toMatchObject({
      stroke: '#123456',
      lineWidth: 3,
    });
    expect(manual.transform).not.toContainEqual({ type: 'overflowStroke' });
    const disabled = getThemeObject('pie', base, { label: { lineWidth: 0 } }).theme;
    const [withoutOutline] = getDataLabels(disabled, pie)!;
    expect(withoutOutline.lineWidth).toBe(0);
    expect(withoutOutline.transform).not.toContainEqual({ type: 'overflowStroke' });
  });

  it('keeps label content and placement chart-owned while preserving theme contrast', () => {
    const { theme } = getThemeObject('column', {
      ...base,
      tokens: { colorText: '#111827', colorTextInverse: '#ffffff' },
      style: { label: { fontSize: 13, position: 'outside', transform: [{ type: 'overlapHide' }] } },
    });
    const options = { layout: { type: 'column' }, text: 'value' } as const;
    expect(getDataLabels(theme, options)).toMatchObject([
      {
        text: 'value',
        position: 'inside',
        fontSize: 13,
      },
    ]);
    expect(getDataLabels(theme, { ...options, label: false })).toEqual([]);
  });

  it.each([
    { name: 'fully inside a bright mark', height: 20, fill: '#333333', outlined: false },
    {
      name: 'fully inside the default blue mark',
      markFill: '#5B6CFF',
      height: 20,
      fill: '#FFFFFF',
      outlined: false,
    },
    {
      name: 'within rounding tolerance at the edge',
      height: 14.999,
      fill: '#333333',
      outlined: false,
    },
    { name: 'mostly inside a bright mark', height: 14, fill: '#333333', outlined: true },
    { name: 'mostly over the dark canvas', height: 7, fill: '#FFFFFF', outlined: true },
    { name: 'fully over the dark canvas', height: 4, fill: '#FFFFFF', outlined: true },
    {
      name: 'inside a nearly transparent mark',
      height: 20,
      opacity: 0.001,
      fill: '#FFFFFF',
      outlined: false,
    },
    {
      name: 'across two dark surfaces',
      markFill: '#2055c9',
      height: 7,
      fill: '#FFFFFF',
      outlined: true,
    },
    {
      name: 'across two light surfaces',
      backgroundColor: '#FFFFFF',
      height: 7,
      fill: '#333333',
      outlined: true,
    },
    {
      name: 'with an explicit white override on a bright mark',
      explicitFill: '#FFFFFF',
      height: 20,
      fill: '#FFFFFF',
      outlined: false,
    },
  ])(
    'chooses the label fill $name',
    ({
      markFill = '#F2B84B',
      backgroundColor,
      height,
      opacity = 1,
      explicitFill,
      fill,
      outlined,
    }) => {
      const selection = new Selection([]);
      const mark = selection.createElement('rect');
      mark.attr({ width: 40, height, fill: markFill, opacity });
      const label = selection.createElement('g');
      const ink = selection.createElement('rect');
      ink.id = 'text';
      ink.attr({ x: 10, y: 5, width: 20, height: 10 });
      label.appendChild(ink);

      const { theme, hasExplicitLabelFill } = getThemeObject('bar', 'dark', {
        backgroundColor,
        ...(explicitFill ? { label: { fill: explicitFill } } : {}),
      });
      const [options] = getDataLabels(theme, {
        text: 'value',
        layout: { type: 'bar' },
        hasExplicitLabelFill,
      })!;
      label.attr({ fill: options.fill, dependentElement: mark });
      const transforms = options.transform as { type: () => (labels: (typeof label)[]) => void }[];
      const styleLabel = transforms.at(-1)!.type();

      styleLabel([label]);
      expect(label.attr('fill')).toBe(fill);
      expect(label.attr('stroke')).toBe(outlined ? markFill : 'none');
    },
  );

  it('keeps pie labels visible by default only up to eight slices', () => {
    expect(getDataLabels({}, { layout: { type: 'pie', count: 8 }, text: 'value' })).toMatchObject([
      { position: 'outside' },
    ]);
    const dense = { layout: { type: 'pie', count: 9 }, text: 'value' } as const;
    expect(getDataLabels({}, dense)).toBeUndefined();
    expect(getDataLabels({}, { ...dense, label: { format: '.2%' } })).toHaveLength(1);
  });
});
