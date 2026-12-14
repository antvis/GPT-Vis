import { basename } from 'node:path';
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
    const files = [...Object.keys(chartFiles), ...Object.keys(annotationFiles)];
    expect(ids.sort()).toEqual(files.map((file) => basename(file, '.ts')).sort());
    const names = sheets.map(([name]) => name);
    expect(new Set(names).size).toBe(names.length);
    expect(
      names.every((name) => /^(chart|annotation)-[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/.test(name)),
    ).toBe(true);
  });

  it('keeps at most six same-group tiles per sheet and names it after the first tile', () => {
    const reference = chartGroups.get('line')![0];
    const cases = Array.from({ length: 13 }, (_, index) => ({
      ...reference,
      id: `chart-line-example-${String.fromCharCode(97 + index)}`,
    }));
    expect(paginate(cases).map(([name, page]) => [name, page.length])).toEqual([
      [cases[0].id, 6],
      [cases[6].id, 6],
      [cases[12].id, 1],
    ]);
    for (const [name, page] of sheets) {
      expect(page.length).toBeGreaterThan(0);
      expect(page.length).toBeLessThanOrEqual(6);
      expect(name).toBe(page[0].id);
      const groups = name.startsWith('annotation-') ? annotationGroups : chartGroups;
      expect([...groups.values()].some((group) => page.every((item) => group.includes(item)))).toBe(
        true,
      );
    }
  });

  it('orders each type by the semantic filenames', () => {
    for (const [groups, files] of [
      [chartGroups, chartFiles],
      [annotationGroups, annotationFiles],
    ] as const) {
      for (const [type, cases] of groups) {
        const paths = Object.keys(files)
          .filter((path) => path.split('/')[2] === type)
          .sort();
        expect(cases.map(({ id }) => id)).toEqual(paths.map((path) => basename(path, '.ts')));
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
          id !== 'chart-line-local-style-overrides' &&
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
