import { Selection, stdlib } from '@antv/g2';
import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../../src/theme/g2';
import { getLabels } from '../../../src/util/component/label';

describe('getLabels', () => {
  it('preserves explicit labels and formats only the fallback measure', () => {
    const label = { format: '.2f' };
    const text = (type: 'heatmap' | 'scatter') => {
      const [spec] = getLabels({}, { type, label })!;
      return spec.text as (row: Record<string, unknown>) => string;
    };
    const row = { x: 2, y: 'A', value: 3 };
    expect(text('scatter')(row)).toBe('2.00');
    expect(text('heatmap')(row)).toBe('3.00');
    expect(text('scatter')({ ...row, label: '001' })).toBe('001');
    expect(text('heatmap')({ ...row, label: '' })).toBe('');
  });

  it('opts scatter into outside labels with boundary and overlap handling', () => {
    const scatter = { type: 'scatter' } as const;
    expect(getLabels({}, scatter)).toBeUndefined();
    const [label] = getLabels({}, { ...scatter, label: true })!;
    expect(label).toMatchObject({ position: 'top', textAlign: 'center', textBaseline: 'bottom' });
    expect(label.transform).toEqual(
      expect.arrayContaining([{ type: 'exceedAdjust' }, { type: 'overlapHide' }]),
    );
  });
  const base = { id: 'test', label: 'Test' } as const;
  const pie = { type: 'pie', count: 2, total: 100 } as const;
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
      expect(formatter(1234)).toBe('1.23K');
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

  describe('interval label collisions', () => {
    const selection = new Selection([]);
    const overlapHide = stdlib()['labelTransform.overlapHide'];

    // Node has no canvas. Give G2 real display objects with explicit text bounds.
    function interval(value: number, x: number, y: number, width = 32) {
      const mark = selection.createElement('rect');
      mark.attr({ x: x - 5, y: y - 5, width: 10, height: 10, fill: '#20395E' });
      const label = selection.createElement('g');
      label.attr({ datum: { value }, dependentElement: mark, text: value.toFixed(0) });
      const text = selection.createElement('rect');
      text.id = 'text';
      text.attr({ x: x - width / 2, y: y - 5, width, height: 10 });
      label.appendChild(text);
      return label;
    }

    type Labels = ReturnType<typeof interval>[];
    type Transform = (labels: Labels) => Labels;

    function layout(type: 'column' | 'bar' | 'waterfall') {
      const [spec] = getLabels(
        {},
        {
          type,
          text: type === 'waterfall' ? '__value__' : 'value',
          label: { format: '.0f' },
          grouped: type === 'column',
        },
      )!;
      const transforms = spec.transform as { type: (() => Transform) | 'overlapHide' }[];
      const steps = transforms.map(({ type }) =>
        type === 'overlapHide' ? (overlapHide({}) as Transform) : type(),
      );
      return (labels: Labels) => {
        steps.reduce((current, step) => step(current), labels);
        return labels.map((label) => label.style.visibility);
      };
    }

    it('prioritizes both raw extrema even when formatted values tie', () => {
      const labels = [
        interval(10.1, 20, 10),
        interval(10.2, 40, 10),
        interval(-10.1, 20, 30),
        interval(-10.2, 40, 30),
      ];
      const original = labels.slice();
      expect(layout('column')(labels)).toEqual(['hidden', 'visible', 'hidden', 'visible']);
      expect(labels).toEqual(original);
      expect(labels[1].attr('x')).toBe(40);
      expect(labels[1].attr('y')).toBe(10);
      expect(labels[1].attr('stroke')).toBe('#20395E');
      expect(labels[1].attr('fill')).toBe('#FFFFFF');
    });

    it('uses the computed waterfall total, not the input value or cumulative endpoint', () => {
      const labels = [interval(5, 20, 10), interval(0, 38, 10), interval(-3, 70, 30)];
      labels[0].attr('datum', { value: 5, __value__: 5, __end__: 24 });
      labels[1].attr('datum', { isTotal: true, __value__: 18, __end__: 18 });
      labels[2].attr('datum', { value: -3, __value__: -3, __end__: 15 });
      expect(layout('waterfall')(labels)).toEqual(['hidden', 'visible', 'visible']);
    });

    it('rechecks both dimensions and restores hidden labels and their children after resize', () => {
      const run = layout('bar');
      const labels = [interval(4, 20, 10), interval(4, 20, 18), interval(4, 60, 18)];
      expect(run(labels)).toEqual(['visible', 'hidden', 'visible']);
      const text = labels[1].getElementById('text')!;
      expect(text.style.visibility).toBe('hidden');
      text.setAttribute('y', 25);
      labels[1].attr('dependentElement').attr('y', 25);
      expect(run(labels)).toEqual(['visible', 'visible', 'visible']);
      expect(text.style.visibility).toBe('visible');
    });

    it('keeps narrow labels and hides only those whose final text boxes intersect', () => {
      const run = layout('column');
      const labels = [interval(1, 20, 10, 8), interval(2, 35, 10, 8), interval(3, 50, 10, 8)];
      expect(run(labels)).toEqual(['visible', 'visible', 'visible']);
      const text = labels[1].getElementById('text')!;
      text.setAttribute('x', 19);
      text.setAttribute('width', 32);
      expect(run(labels)).toEqual(['visible', 'hidden', 'visible']);
    });
  });

  it('uses only the native overflow transform for heatmap label layout', () => {
    const [spec] = getLabels(
      { innerLabel: { lineWidth: 0 } },
      { type: 'heatmap', hasExplicitLabelFill: true },
    )!;
    expect(spec.transform).toEqual([{ type: 'overflowHide' }]);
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
