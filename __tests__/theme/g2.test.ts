import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../src/theme/g2';
import type { SeriesLineStyle } from '../../src/types';
import { CHART_STYLE_DEFAULTS } from '../../src/util/tokens';

const base = { id: 'test', label: 'Test' } as const;

describe('G2 line mark styles', () => {
  const theme = { ...base, style: { mark: { line: { lineDash: [3, 2] } } } };
  const line = (style?: SeriesLineStyle) => getThemeObject('line', theme, style).mark.line;

  it('only accepts dashed on supported charts and never inherits group selectors', () => {
    const { mark } = getThemeObject('line', {
      ...base,
      // @ts-expect-error Group selectors belong to a chart, not ThemeStyle.
      style: { dashed: true },
      // @ts-expect-error Even chart-specific theme overrides cannot select groups.
      charts: { line: { style: { dashed: ['Recent'] } } },
    });
    expect(mark.line).not.toHaveProperty('lineDash');
    const local: SeriesLineStyle = { dashed: true };
    expect(getThemeObject('bar', base, local).mark.line).not.toHaveProperty('lineDash');
  });

  it('applies local dashes over theme defaults without modifying explicit mark styles', () => {
    expect(line({ dashed: true }).lineDash).toEqual(CHART_STYLE_DEFAULTS.lineDash);
    expect(line({ dashed: false }).lineDash).toEqual([]);
    expect(line({ dashed: [] }).lineDash([{ group: 'Prior' }])).toEqual([]);
    expect(line({ dashed: ['Prior'] }).lineDash([{ group: 'Current' }])).toEqual([]);
    for (const lineDash of [[], [8, 3], () => [4, 2]]) {
      expect(line({ dashed: true, mark: { line: { lineDash } } }).lineDash).toEqual(lineDash);
    }
    expect(line().lineDash).toEqual([3, 2]);
  });

  it('compensates for round and square caps only on preset dashes', () => {
    const local: SeriesLineStyle = { dashed: ['Prior'] };
    const pop = getThemeObject('line', 'pop', local).mark.line;
    expect(pop.lineDash([{ group: 'Prior' }])[1]).toBeGreaterThan(pop.lineWidth);
    expect(pop.lineDash([{ group: 'Current' }])).toEqual([]);
    const wide = { lineWidth: 8, lineCap: 'round' };
    expect(line({ dashed: true, mark: { line: wide } }).lineDash[1]).toBeGreaterThan(8);
    expect(line({ dashed: true, mark: { line: { ...wide, lineCap: 'butt' } } }).lineDash).toEqual(
      CHART_STYLE_DEFAULTS.lineDash,
    );
    expect(line({ dashed: true, mark: { line: { ...wide, lineDash: [5, 1] } } }).lineDash).toEqual([
      5, 1,
    ]);
  });
});

describe('G2 theme mapping', () => {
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
