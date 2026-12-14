import { describe, expect, it, vi } from 'vitest';
import { getAnnotationSupport } from '../../src/annotation/registry';
import { GPTVis } from '../../src/gpt-vis';
import { THEME_PRESETS } from '../../src/theme/presets';
import {
  annotationFiles,
  annotationGroups,
  chartFiles,
  chartGroups,
  paginate,
  sheets,
} from './cases';
import { slug } from './fixture';

// The Node test reads the registry only; the real Summary renderer runs in Chromium.
vi.mock('@antv/t8', () => ({ Text: vi.fn() }));

describe('VisualCI matrix', () => {
  it('places every fixture file exactly once and names sheets uniquely', () => {
    const ids = sheets.flatMap(([, cases]) => cases.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
    const files = [...Object.values(chartFiles), ...Object.values(annotationFiles)];
    expect(ids.sort()).toEqual(files.map(({ id }) => id).sort());
    const names = sheets.map(([name]) => name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((name) => /^[a-z][a-z0-9-]*$/.test(name))).toBe(true);
  });

  it('keeps six same-group tiles per sheet, unsuffixed first and numbered thereafter', () => {
    const fixture = chartGroups.get('line')![0];
    const cases = Array.from({ length: 13 }, () => fixture);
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

  it('orders each type by the numbered filenames', () => {
    for (const [groups, files] of [
      [chartGroups, chartFiles],
      [annotationGroups, annotationFiles],
    ] as const) {
      for (const [type, cases] of groups) {
        const paths = Object.keys(files)
          .filter((path) => path.split('/')[2] === type)
          .sort();
        expect(cases.map(({ id }) => id)).toEqual(paths.map((path) => files[path].id));
      }
    }
  });

  it('covers light and dark charts, all line presets and representative custom themes', () => {
    expect([...chartGroups.keys()].sort()).toEqual(Object.keys(GPTVis['chartRegistry']).sort());
    for (const [chart, cases] of chartGroups) {
      expect(
        cases.some(({ theme, input }) => !theme && (typeof input === 'string' || !input.theme)),
        chart,
      ).toBe(true);
      expect(
        cases.some(({ theme }) => theme === 'dark'),
        chart,
      ).toBe(true);
    }
    const lineThemes = new Set(chartGroups.get('line')?.map(({ theme }) => theme));
    for (const { id } of THEME_PRESETS) expect(lineThemes).toContain(id);
    const customScenarios = [...chartGroups].flatMap(([chart, cases]) =>
      cases.some(
        ({ id, input }) =>
          id !== 'line-local-style-overrides' &&
          typeof input !== 'string' &&
          input.theme &&
          typeof input.theme === 'object',
      )
        ? [chart]
        : [],
    );
    expect(customScenarios).toEqual(['column', 'network-graph', 'summary', 'table']);
  });

  it('covers exactly the annotation and chart pairs accepted by the registry', () => {
    const actual = new Set<string>();
    for (const [annotation, cases] of annotationGroups) {
      for (const { chart } of cases) actual.add(`${annotation}/${chart}`);
    }
    const supported = getAnnotationSupport().flatMap(({ type, charts }) =>
      charts.map((chart) => `${slug(type)}/${chart}`),
    );
    expect([...actual].sort()).toEqual(supported.sort());
  });
});
