import { Selection } from '@antv/g2';
import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import { getLabels } from '../../../src/util/component/label';

describe('getLabels', () => {
  const base = { id: 'test', label: 'Test' } as const;
  const pie = { type: 'pie', count: 2, text: 'value' } as const;
  const column = { type: 'column', text: 'value' } as const;

  it('formats finite numbers without changing text labels', () => {
    const [label] = getLabels({}, { ...column, label: { format: '+.2f' } })!;
    const formatter = label.formatter as (value: unknown) => string;
    expect([2.18, -10.88, 'not a number', Infinity].map(formatter)).toEqual([
      '+2.18',
      '−10.88',
      'not a number',
      'Infinity',
    ]);
  });

  it.each(['invalid format', '1000d', ''])(
    'uses the default for unusable formats (%s)',
    (format) => {
      const [label] = getLabels({}, { ...column, label: { format } })!;
      const formatter = label.formatter as (value: number) => string;
      expect(formatter(1234)).toBe('1.234k');
    },
  );

  it('preserves explicit label outlines and allows disabling the automatic outline', () => {
    const explicit = getThemeObject('pie', base, {
      label: { stroke: '#123456', lineWidth: 3 },
    }).theme;
    const [manual] = getLabels(explicit, pie)!;
    expect(manual).toMatchObject({
      stroke: '#123456',
      lineWidth: 3,
    });
    expect(manual.transform).not.toContainEqual({ type: 'overflowStroke' });
    const disabled = getThemeObject('pie', base, { label: { lineWidth: 0 } }).theme;
    const [withoutOutline] = getLabels(disabled, pie)!;
    expect(withoutOutline.lineWidth).toBe(0);
    expect(withoutOutline.transform).not.toContainEqual({ type: 'overflowStroke' });
  });

  it('keeps label content and placement chart-owned while preserving theme contrast', () => {
    const { theme } = getThemeObject('column', {
      ...base,
      tokens: { colorText: '#111827', colorTextInverse: '#ffffff' },
      style: { label: { fontSize: 13, position: 'outside', transform: [{ type: 'overlapHide' }] } },
    });
    expect(getLabels(theme, column)).toMatchObject([
      {
        text: 'value',
        position: 'inside',
        fontSize: 13,
      },
    ]);
    expect(getLabels(theme, { ...column, label: false })).toEqual([]);
  });

  it('preserves an explicit zero font size through interval layout', () => {
    const selection = new Selection([]);
    const mark = selection.createElement('rect');
    mark.attr({ width: 40, height: 20 });
    const label = selection.createElement('g');
    const ink = selection.createElement('rect');
    ink.id = 'text';
    label.appendChild(ink);

    const { theme } = getThemeObject('column', 'default', { label: { fontSize: 0 } });
    const [options] = getLabels(theme, column)!;
    const [layout] = options.transform as { type: () => (labels: (typeof label)[]) => void }[];
    label.attr({ fontSize: options.fontSize, dependentElement: mark });
    layout.type()([label]);

    expect(label.attr('fontSize')).toBe(0);
  });

  it('keeps the first heatmap label line when the full text does not fit', () => {
    const selection = new Selection([]);
    const mark = selection.createElement('rect');
    const label = selection.createElement('g');
    const ink = selection.createElement('rect');
    ink.id = 'text';
    label.appendChild(ink);
    ink.attr({ width: 40, height: 35 });
    mark.attr({ width: 80, height: 40 });
    label.attr({ dependentElement: mark, text: '0.70\nn = 250' });

    const [spec] = getLabels({}, { type: 'heatmap', text: 'label' })!;
    const [fit] = spec.transform as { type: () => (labels: (typeof label)[]) => void }[];
    fit.type()([label]);
    expect(label.attr('text')).toBe('0.70\nn = 250');
    mark.attr('height', 25);
    fit.type()([label]);
    expect(label.attr('text')).toBe('0.70');
  });

  it.each([
    { name: 'fully inside a bright mark', height: 20, fill: '#333333', outlined: false },
    {
      name: 'fully inside the default blue mark',
      markFill: '#5B6CFF',
      backgroundColor: '#FFFFFF',
      fillOpacity: 0.96,
      height: 20,
      fill: '#FFFFFF',
      outlined: false,
    },
    {
      name: 'fully inside a red mark with insufficient contrast for dark gray',
      markFill: '#EF6A6A',
      backgroundColor: '#FFFFFF',
      fillOpacity: 0.96,
      height: 20,
      fill: '#000000',
      outlined: false,
    },
    {
      name: 'against the same red mark used as an outline',
      markFill: '#EF6A6A',
      backgroundColor: '#FFFFFF',
      fillOpacity: 0.96,
      height: 14,
      fill: '#000000',
      outlined: true,
    },
    {
      name: 'within rounding tolerance at the edge',
      height: 14.999,
      fill: '#333333',
      outlined: false,
    },
    { name: 'mostly inside a bright mark', height: 14, fill: '#333333', outlined: true },
    {
      name: 'mostly over the dark canvas with a bright outline',
      height: 7,
      fill: '#333333',
      outlined: true,
    },
    {
      name: 'fully over the dark canvas with a bright outline',
      height: 4,
      fill: '#333333',
      outlined: true,
    },
    {
      name: 'inside a nearly transparent mark',
      height: 20,
      opacity: 0.001,
      fill: '#FFFFFF',
      outlined: false,
    },
    {
      name: 'against a dark automatic outline on a light canvas',
      markFill: '#20395E',
      backgroundColor: '#FFFFFF',
      height: 7,
      fill: '#FFFFFF',
      outlined: true,
    },
    {
      name: 'against the light canvas with the automatic outline disabled',
      markFill: '#20395E',
      backgroundColor: '#FFFFFF',
      height: 7,
      outlineWidth: 0,
      fill: '#333333',
      outlined: false,
    },
    {
      name: 'against a translucent outline blended onto a light canvas',
      markFill: 'rgba(32, 57, 94, 0.05)',
      backgroundColor: '#FFFFFF',
      height: 7,
      fill: '#333333',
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
      name: 'with an explicit white override and a bright outline',
      explicitFill: '#FFFFFF',
      height: 7,
      fill: '#FFFFFF',
      outlined: true,
    },
  ])(
    'chooses the label fill $name',
    ({
      markFill = '#F2B84B',
      backgroundColor,
      height,
      opacity = 1,
      fillOpacity = 1,
      explicitFill,
      outlineWidth,
      fill,
      outlined,
    }) => {
      const selection = new Selection([]);
      const mark = selection.createElement('rect');
      mark.attr({ width: 40, height, fill: markFill, opacity, fillOpacity });
      const label = selection.createElement('g');
      const ink = selection.createElement('rect');
      ink.id = 'text';
      ink.attr({ x: 10, y: 5, width: 20, height: 10 });
      label.appendChild(ink);

      const { theme, hasExplicitLabelFill } = getThemeObject('bar', 'dark', {
        backgroundColor,
        label: { fill: explicitFill, lineWidth: outlineWidth },
      });
      const [options] = getLabels(theme, {
        type: 'bar',
        text: 'value',
        hasExplicitLabelFill,
      })!;
      label.attr({ fill: options.fill, stroke: options.stroke ?? 'none', dependentElement: mark });
      const transforms = options.transform as { type: () => (labels: (typeof label)[]) => void }[];
      const styleLabel = transforms.at(-1)!.type();

      styleLabel([label]);
      expect(label.attr('fill')).toBe(fill);
      expect(label.attr('stroke')).toBe(outlined ? markFill : 'none');
    },
  );

  it('keeps pie labels visible by default only up to eight slices', () => {
    expect(getLabels({}, { ...pie, count: 8 })).toMatchObject([{ position: 'outside' }]);
    const dense = { ...pie, count: 9 };
    expect(getLabels({}, dense)).toBeUndefined();
    expect(getLabels({}, { ...dense, label: { format: '.2%' } })).toHaveLength(1);
  });
});
