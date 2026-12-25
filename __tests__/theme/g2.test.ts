import { describe, expect, it } from 'vitest';
import { getThemeObject } from '../../src/theme/g2';

const base = { id: 'test', label: 'Test' } as const;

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
