import { describe, expect, it } from 'vitest';
import { getAnnotationStyle } from '../../src/theme/annotation';
import { getThemeObject } from '../../src/theme/g2';
import type { SeriesLineStyle } from '../../src/types';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';

const base = { id: 'test', label: 'Test' } as const;

describe('G2 observation labels', () => {
  const { observationLabel, labels } = getAnnotationStyle(
    getThemeObject('line', 'dark', { backgroundColor: '#282a31' }),
  );

  it('keeps the same footprint with a series key and resolves the color at draw time', () => {
    let source = '#123456';
    const label = observationLabel(undefined, true, () => source);
    expect(label.backgroundFill).toBe('#282a31');
    expect(label.backgroundStrokeOpacity).toBe(0);
    const [top, right, bottom, left] = label.backgroundPadding!;
    const [py, px] = labels.highlight.padding;
    expect([top, bottom, left + right]).toEqual([py, py, px * 2]);
    const { key } = label.annotationColors!();
    expect(key.inset + key.width + key.gap).toBe(left);
    expect(label.connectorStroke()).toBe(source);
    source = '#fedcba';
    expect(label.annotationColors!().colors).toEqual([source]);
    expect(label.connectorStroke()).toBe(source);
  });

  it('respects local paint and omits keys on ungrouped observations', () => {
    const source = () => '#123456';
    const label = observationLabel({ stroke: '#fe8', fill: '#258' }, false, source);
    expect(label.annotationColors).toBeUndefined();
    expect(label.backgroundPadding).toBeUndefined();
    expect(label.connectorStroke()).toBe('#fe8');
    expect(observationLabel({ fill: '#258' }, false, source).connectorStroke()).toBe('#258');
    expect(observationLabel({ fill: 'none' }, false, source).connectorStroke()).toBe(source());
  });
});

describe('G2 line mark styles', () => {
  const theme = { ...base, style: { mark: { line: { lineDash: [3, 2] } } } };
  const line = (style?: SeriesLineStyle) => getThemeObject('line', theme, style).mark.line;

  const series = { Prior: { line: { type: 'dashed' } } } as const;

  it('keeps group selectors local to supported charts', () => {
    const { mark } = getThemeObject('line', {
      ...base,
      // @ts-expect-error Group selectors belong to a chart, not ThemeStyle.
      style: { series },
      // @ts-expect-error Even chart-specific theme overrides cannot select groups.
      charts: { line: { style: { series } } },
    });
    expect(mark.line).not.toHaveProperty('lineDash');
    expect(getThemeObject('bar', base, { series }).mark.line).not.toHaveProperty('lineDash');
  });

  it('resolves each series over the local preset and theme without forwarding type to G2', () => {
    expect(line().lineDash).toEqual([3, 2]);
    expect(line({ series }).lineDash([{ group: 'Current' }])).toEqual([3, 2]);
    const mark = line({
      mark: { line: { type: 'dotted' } },
      series: { ...series, Current: { line: { type: 'solid' } } },
    });
    expect(mark).not.toHaveProperty('type');
    expect(mark.lineDash([{ group: 'Current' }])).toEqual([]);
    expect(mark.lineDash([{ group: 'Prior' }])).toEqual(CHART_STYLE_DEFAULTS.lineDash);
    expect(mark.lineDash([{ group: 'Other' }])).toEqual([1, 5.5]);
  });

  it('keeps explicit lineDash arrays and callbacks ahead of both presets', () => {
    for (const lineDash of [[], [8, 3], () => [4, 2]]) {
      expect(line({ series, mark: { line: { type: 'solid', lineDash } } }).lineDash).toEqual(
        lineDash,
      );
    }
  });

  it('passes unmatched rows and callback arguments through to the inherited pattern', () => {
    const lineDash = (rows: { group: string }[], index: number) => [rows.length, index];
    const { mark } = getThemeObject(
      'line',
      { ...base, style: { mark: { line: { lineDash } } } },
      { series },
    );
    expect(mark.line.lineDash([{ group: 'Other' }], 4)).toEqual([1, 4]);
    expect(mark.line.lineDash([{ group: 'Prior' }], 4)).toEqual(CHART_STYLE_DEFAULTS.lineDash);
  });

  it('treats JSON keys as exact names, independent of the theme object prototype', () => {
    const names = ['此前 7 日.均值', 'constructor', 'prototype', '__proto__', '0'];
    const series = Object.fromEntries(
      names.map((name) => [name, { line: { type: 'solid' as const } }]),
    );
    const { lineDash } = line({ series });
    for (const group of names) expect(lineDash([{ group }])).toEqual([]);
    expect(lineDash([{ group: 'toString' }])).toEqual([3, 2]);
    expect(lineDash([{ group: '此前 7 日' }])).toEqual([3, 2]);
  });

  it('ignores invalid presets and unrelated series attributes in JSON', () => {
    // @ts-expect-error Only line type is supported on a named series.
    expect(line({ series: { A: { color: 'red' } } }).lineDash).toEqual([3, 2]);
    // @ts-expect-error Geometry and dash patterns are separate settings.
    expect(line({ mark: { line: { type: 'smooth' } } }).lineDash).toEqual([3, 2]);
  });

  it('compensates for round and square caps only on preset dashes', () => {
    const pop = getThemeObject('line', 'pop', { series }).mark.line;
    expect(pop.lineDash([{ group: 'Prior' }])[1]).toBeGreaterThan(pop.lineWidth);
    expect(pop.lineDash([{ group: 'Current' }])).toEqual([]);
    const wide = { type: 'dashed', lineWidth: 8, lineCap: 'round' } as const;
    expect(line({ mark: { line: wide } }).lineDash[1]).toBeGreaterThan(8);
    expect(line({ mark: { line: { ...wide, lineCap: 'butt' } } }).lineDash).toEqual(
      CHART_STYLE_DEFAULTS.lineDash,
    );
    expect(line({ mark: { line: { ...wide, type: 'dotted' } } }).lineDash).toEqual([1, 11]);
    expect(line({ mark: { line: { ...wide, type: 'dotted', lineCap: 'butt' } } }).lineDash).toEqual(
      [8, 11],
    );
  });
});

describe('G2 theme mapping', () => {
  it.each(['default', 'paper'] as const)(
    'dims source points without changing %s defaults',
    (theme) => {
      const { point } = getThemeObject('scatter', theme);
      const normal = point.markStyle();
      expect(point.dimmedStyle(normal)).toEqual({
        ...normal,
        fillOpacity: 0.3,
        strokeOpacity: 0.3,
      });
      expect(normal).toHaveProperty('fillOpacity', 0.88);
      expect(normal).not.toHaveProperty('strokeOpacity');
    },
  );

  it('restores the original point opacity while the dimming request is inactive', () => {
    let active = true;
    const { point } = getThemeObject('scatter');
    const style = point.dimmedStyle(point.markStyle(), () => active);
    const opacity = () =>
      [style.fillOpacity, style.strokeOpacity].map((value) =>
        typeof value === 'function' ? value() : value,
      );
    expect(opacity()).toEqual([0.3, 0.3]);
    active = false;
    expect(opacity()).toEqual([0.88, 1]);
    active = true;
    expect(opacity()).toEqual([0.3, 0.3]);
  });

  it('preserves explicit point opacity across theme and chart overrides', () => {
    const { point } = getThemeObject(
      'scatter',
      { ...base, style: { mark: { point: { fillOpacity: 0.75 } } } },
      { mark: { point: { strokeOpacity: 0 } } },
    );
    expect(point.dimmedStyle(point.markStyle(), () => true)).toMatchObject({
      fillOpacity: 0.75,
      strokeOpacity: 0,
    });
    const full = getThemeObject('scatter', 'default', { mark: { point: { opacity: 1 } } }).point;
    expect(full.dimmedStyle(full.markStyle())).toEqual(full.markStyle());
  });

  it('provides separate marker, value and focus gaps for G2 legend measurement', () => {
    const { theme } = getThemeObject('bullet', 'neon-circuit');
    expect(theme.legendCategory?.itemSpacing).toEqual([6, 0, 0]);
  });

  it.each(['gpt-vis', 'midnight', 'product', 'neon-circuit'] as const)(
    'uses the final shape and background for default outlines in %s',
    (theme) => {
      const { point } = getThemeObject('scatter', theme, { backgroundColor: '#eee' });
      expect(point.markStyle().stroke).toBe('#eee');
      const hollow = getThemeObject('scatter', theme, {
        mark: { point: { shape: 'hollowCircle' } },
      });
      expect(hollow.point.markStyle()).not.toHaveProperty('stroke');
    },
  );

  it.each([
    'point',
    'circle',
    'diamond',
    'square',
    'triangle',
    'triangleDown',
    'hexagon',
    'bowtie',
  ])('adds a background outline only to filled %s marks and annotations', (shape) => {
    const { point } = getThemeObject('area', 'paper', { mark: { point: { shape } } });
    expect(point.markStyle()).toMatchObject({ shape, stroke: '#fcfbf8' });
    expect(point.markStyle()).not.toHaveProperty('fill');
    expect(point.getAnnotationPointStyle(shape)).toEqual({
      colorChannel: 'fill',
      outline: '#fcfbf8',
    });
  });

  it.each([
    'hollow',
    'hollowCircle',
    'hollowSquare',
    'cross',
    'plus',
    'hyphen',
    'line',
    'tick',
    'custom',
  ])(
    'leaves %s colors to G2 and does not inject a background outline into annotations',
    (shape) => {
      const { point } = getThemeObject('scatter', 'default', { mark: { point: { shape } } });
      expect(point.markStyle()).not.toHaveProperty('stroke');
      expect(point.markStyle()).not.toHaveProperty('fill');
      expect(point.getAnnotationPointStyle(shape)).toEqual({
        colorChannel: 'stroke',
        outline: undefined,
      });
    },
  );

  it('inherits design outlines across shape changes unless explicitly overridden', () => {
    const { point } = getThemeObject('scatter', 'bauhaus', {
      mark: { point: { shape: 'hollow' } },
    });
    expect(point.markStyle()).toMatchObject({ shape: 'hollow', stroke: '#191919' });
    const local = getThemeObject('scatter', 'bauhaus', {
      mark: { point: { shape: 'hollow', stroke: '#174372', lineWidth: 0, fillOpacity: 0 } },
    });
    expect(local.point.markStyle()).toMatchObject({
      stroke: '#174372',
      lineWidth: 0,
      fillOpacity: 0,
    });
    expect(local.point.getAnnotationPointStyle('hollow').outline).toBe('#174372');
  });

  it('maps visual mark fields without exposing data, layout or behavior', () => {
    const { mark } = getThemeObject('scatter', base, {
      mark: {
        point: { shape: 'diamond', size: 8, stroke: '#6d8cff', lineWidth: 0, cursor: 'pointer' },
      },
    });
    expect(mark.point).toEqual({ shape: 'diamond', size: 8, stroke: '#6d8cff', lineWidth: 0 });
    const { theme } = getThemeObject('column', base, {
      axis: { grid: false, labelFormatter: 'ignored' },
    });
    expect(theme.axis.grid).toBe(false);
    expect(theme.axis).not.toHaveProperty('labelFormatter');
    expect(theme).not.toHaveProperty('enter');
    expect(theme).not.toHaveProperty('elementHoverScale');
  });

  it('lets short tooltips shrink and long values wrap', () => {
    const { theme } = getThemeObject('line');
    const css = theme.tooltip!.css as Record<string, Record<string, string>>;

    expect(css['.g2-tooltip']['min-width']).toBe('0');
    expect(css['.g2-tooltip-list-item-value']).toMatchObject({
      'white-space': 'normal',
      'overflow-wrap': 'anywhere',
    });
  });

  it.each([
    [{ spacingSmall: 0 }, '0px 9px'],
    [{ spacingMedium: 14 }, '6px 14px'],
  ])('keeps the compact fallback for the unspecified padding axis (%j)', (tokens, padding) => {
    const { theme } = getThemeObject('line', { ...base, tokens });
    const css = theme.tooltip!.css as Record<string, Record<string, string>>;

    expect(css['.g2-tooltip'].padding).toBe(padding);
  });

  it('themes tooltips without mutating the next chart’s built-in defaults', () => {
    const baseline = structuredClone(getThemeObject('line', 'dark').theme.tooltip);
    const { theme } = getThemeObject('line', {
      ...base,
      baseTheme: 'dark',
      tokens: {
        colorSurface: '#14242e',
        colorText: '#eefaff',
        colorTextSecondary: '#a1c5d6',
        colorStroke: '#426579',
        fontFamily: 'monospace',
        fontSize: 15,
        fontWeight: 500,
        lineHeight: 24,
        spacingSmall: 0,
        spacingMedium: 14,
        radius: 0,
        lineWidth: 0,
      },
    });
    const css = theme.tooltip!.css as Record<string, Record<string, string>>;
    expect(css['.g2-tooltip']).toMatchObject({
      'background-color': '#14242e',
      color: '#a1c5d6',
      border: '0px solid #426579',
      'border-radius': '0px',
      padding: '0px 14px',
      'font-family': 'monospace',
      'font-size': '15px',
      'font-weight': '500',
      'line-height': '24px',
    });
    expect(css['.g2-tooltip-title']).toMatchObject({
      color: '#a1c5d6',
      'border-bottom': '0px solid #426579',
    });
    expect(css['.g2-tooltip-list-item']['line-height']).toBe('24px');
    expect(css['.g2-tooltip-list-item-value']).toMatchObject({ color: '#eefaff' });
    expect(getThemeObject('line', 'dark').theme.tooltip).toEqual(baseline);
  });
});
