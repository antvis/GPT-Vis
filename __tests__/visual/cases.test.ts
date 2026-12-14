import { describe, expect, it, vi } from 'vitest';
import { getAnnotationSupport } from '../../src/annotation/registry';
import { GPTVis } from '../../src/gpt-vis';
import { THEME_PRESETS } from '../../src/theme/presets';
import { annotationGroups, chartGroups, paginate, sheets, standalone } from './cases';

// The Node test reads the registry only; the real Summary renderer runs in Chromium.
vi.mock('@antv/t8', () => ({ Text: vi.fn() }));

describe('VisualCI matrix', () => {
  it('places every standalone fixture exactly once and names sheets uniquely', () => {
    const ids = sheets.flatMap(([, cases]) => cases.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const { id } of standalone) expect(ids).toContain(id);
    const names = sheets.map(([name]) => name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((name) => /^[a-z][a-z0-9-]*$/.test(name))).toBe(true);
  });

  it('keeps six same-group tiles per sheet, unsuffixed first and numbered thereafter', () => {
    const cases = Array.from({ length: 13 }, () => standalone[0]);
    expect(paginate('line', cases).map(([name, page]) => [name, page.length])).toEqual([
      ['line', 6],
      ['line-02', 6],
      ['line-03', 1],
    ]);
    for (const [name, page] of sheets) {
      expect(page.length).toBeGreaterThan(0);
      expect(page.length).toBeLessThanOrEqual(6);
      if (!name.startsWith('annotation-')) {
        expect(new Set(page.map(({ chart }) => chart))).toEqual(
          new Set([name.replace(/-\d+$/, '')]),
        );
      }
    }
  });

  it('covers dark and custom themes for every chart and all built-in presets on line', () => {
    expect([...chartGroups.keys()].sort()).toEqual(Object.keys(GPTVis['chartRegistry']).sort());
    for (const [chart, cases] of chartGroups) {
      expect(
        cases.some(({ theme }) => theme === 'dark'),
        chart,
      ).toBe(true);
      expect(
        cases.some(({ input }) => typeof input !== 'string' && typeof input.theme === 'object'),
        chart,
      ).toBe(true);
    }
    const lineThemes = new Set(chartGroups.get('line')?.map(({ theme }) => theme));
    for (const { id } of THEME_PRESETS) expect(lineThemes).toContain(id);
  });

  it('covers exactly the annotation and chart pairs accepted by the registry', () => {
    const actual = new Set<string>();
    for (const [annotation, cases] of annotationGroups) {
      for (const { chart } of cases) actual.add(`${annotation}/${chart}`);
    }
    const supported = getAnnotationSupport().flatMap(({ type, charts }) =>
      charts.map((chart) => `${type}/${chart}`),
    );
    expect([...actual].sort()).toEqual(supported.sort());
  });
});
