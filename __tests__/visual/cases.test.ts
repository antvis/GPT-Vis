import { basename } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getAnnotationSupport } from '../../src/annotation/registry';
import { GPTVis } from '../../src/gpt-vis';
import { THEME_PRESETS } from '../../src/theme/presets';
import { collectCases, fixtureFiles, visualCases } from './cases';
import { annotated, slug } from './fixture';

// The Node test reads the registry only; the real Summary renderer runs in Chromium.
vi.mock('@antv/t8', () => ({ Text: vi.fn() }));

describe('VisualCI matrix', () => {
  const first = annotated({ type: 'line' }, { type: 'first' });

  it('gives every fixture a unique ID and preserves the flat IDs of legacy fixtures', () => {
    const ids = visualCases.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(
      Object.keys(fixtureFiles)
        .map((file) =>
          file.startsWith('./annotation/') ? file.slice(2, -3) : basename(file, '.ts'),
        )
        .sort(),
    );
  });

  it('does not rename screenshots when a fixture sorts between existing cases', () => {
    const files = {
      './annotation/chart-first/line-with-gaps.ts': first,
      './annotations/first/annotation-line-first-default.ts': first,
      './annotation/chart-first/line-earliest-observation.ts': first,
    };
    const ids = collectCases(files).map(({ id }) => id);
    expect(ids).toEqual([
      'annotation/chart-first/line-earliest-observation',
      'annotation/chart-first/line-with-gaps',
      'annotation-line-first-default',
    ]);
    const inserted = 'annotation/chart-first/line-selected-series';
    expect(collectCases({ ...files, [`./${inserted}.ts`]: first }).map(({ id }) => id)).toEqual([
      ids[0],
      inserted,
      ...ids.slice(1),
    ]);
  });

  it.each([
    ['./annotation/chart-first/line.ts', 'Expected line-<scenario>'],
    ['./annotation/chart-first/bar-earliest-observation.ts', 'Expected line-<scenario>'],
    ['./annotation/chart-first/line-first-selected.ts', 'without repeating the annotation name'],
    ['./annotation/chart-first/line-With-gaps.ts', 'kebab-case'],
    ['./annotation/first/line-with-gaps.ts', 'Expected an annotation/chart-<annotation> directory'],
    ['./annotation/chart-last/line-with-gaps.ts', 'must contain last annotations only'],
  ])('rejects an invalid annotation fixture path %s', (path, error) => {
    expect(() => collectCases({ [path]: first })).toThrow(error);
  });

  it('rejects legacy fixtures that would overwrite the same PNG', () => {
    expect(() =>
      collectCases({
        './annotations/range/annotation-line-range-y-default.ts': annotated(
          { type: 'line' },
          { type: 'range' },
        ),
        './annotations/range-y/annotation-line-range-y-default.ts': annotated(
          { type: 'line' },
          { type: 'rangeY' },
        ),
      }),
    ).toThrow('Duplicate screenshot ID annotation-line-range-y-default');
  });

  it('covers light and dark charts, all line presets and representative custom themes', () => {
    const chartGroups = new Map<string, typeof visualCases>();
    for (const spec of visualCases) {
      if (spec.annotation) continue;
      const cases = chartGroups.get(spec.chart) ?? [];
      cases.push(spec);
      chartGroups.set(spec.chart, cases);
    }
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
    for (const { annotation, chart } of visualCases) {
      if (annotation) actual.add(`${annotation}/${chart}`);
    }
    const supported = getAnnotationSupport().flatMap(({ type, charts }) =>
      charts.map((chart) => `${slug(type)}/${chart}`),
    );
    expect([...actual].sort()).toEqual(supported.sort());
  });
});
