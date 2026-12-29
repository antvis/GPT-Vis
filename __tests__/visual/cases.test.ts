import { existsSync } from 'node:fs';
import { basename } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getAnnotationSupport } from '../../src/annotation/registry';
import { GPTVis } from '../../src/gpt-vis';
import { THEME_PRESETS } from '../../src/theme/presets';
import { collectCases, fixtureFiles, visualCases } from './cases';
import { annotated, fixture, slug } from './fixture';

// The Node test reads the registry only; the real Summary renderer runs in Chromium.
vi.mock('@antv/t8', () => ({ Text: vi.fn() }));

describe('VisualCI matrix', () => {
  const first = annotated({ type: 'line' }, { type: 'first' });
  const trend = fixture({ type: 'line' });

  it('rejects fixtures in the former annotation directory instead of silently skipping them', () => {
    expect(existsSync(new URL('./annotation/', import.meta.url))).toBe(false);
  });

  it('uses a unique, flat basename for every fixture ID', () => {
    const ids = visualCases.map(({ id }) => id);
    const paths = Object.keys(fixtureFiles);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(paths.map((path) => basename(path, '.ts')).sort());
  });

  it('does not rename screenshots when a fixture sorts between existing cases', () => {
    const files = {
      './annotations/first/annotation-first-with-gaps.ts': first,
      './annotations/first/annotation-first-earliest-observation.ts': first,
      './charts/line/chart-line-trend.ts': trend,
    };
    const ids = collectCases(files).map(({ id }) => id);
    expect(ids).toEqual([
      'annotation-first-earliest-observation',
      'annotation-first-with-gaps',
      'chart-line-trend',
    ]);
    const inserted = 'annotation-first-line-selected-series';
    expect(
      collectCases({ ...files, [`./annotations/first/${inserted}.ts`]: first }).map(({ id }) => id),
    ).toEqual([ids[0], inserted, ...ids.slice(1)]);
  });

  it('keeps chart qualifiers after multi-part annotation names in the PNG basename', () => {
    const ids = collectCases({
      './annotations/max-x/annotation-max-x-scatter-selected-series.ts': annotated(
        { type: 'scatter' },
        { type: 'maxX' },
      ),
      './annotations/threshold-x/annotation-threshold-x-column-target-crossing.ts': annotated(
        { type: 'column' },
        { type: 'thresholdX' },
      ),
    }).map(({ id }) => `${id}.png`);
    expect(ids).toEqual([
      'annotation-max-x-scatter-selected-series.png',
      'annotation-threshold-x-column-target-crossing.png',
    ]);
  });

  it.each([
    ['./annotation/chart-first/line-with-gaps.ts', first, 'kebab-case'],
    ['./annotations/first/nested/annotation-first-with-gaps.ts', first, 'kebab-case'],
    ['./annotations/first/annotation-first-With-gaps.ts', first, 'kebab-case'],
    [
      './annotations/first/annotation-line-first-default.ts',
      first,
      'Expected annotation-first-<scenario>',
    ],
    ['./annotations/first/annotation-first.ts', first, 'Expected annotation-first-<scenario>'],
    ['./annotations/first/annotation-first-line.ts', first, 'Expected annotation-first-<scenario>'],
    [
      './annotations/last/annotation-first-with-gaps.ts',
      first,
      'Expected annotation-last-<scenario>',
    ],
    [
      './annotations/last/annotation-last-with-gaps.ts',
      first,
      'must contain last annotations only',
    ],
    ['./charts/line/chart-line.ts', trend, 'Expected chart-line-<scenario>'],
    ['./charts/bar/chart-bar-trend.ts', trend, 'must render a bar chart'],
  ])('rejects an invalid fixture path %s', (path, spec, error) => {
    expect(() => collectCases({ [path]: spec })).toThrow(error);
  });

  it('rejects fixtures that would overwrite the same PNG', () => {
    expect(() =>
      collectCases({
        './annotations/range/annotation-range-y-highlighted.ts': annotated(
          { type: 'line' },
          { type: 'range' },
        ),
        './annotations/range-y/annotation-range-y-highlighted.ts': annotated(
          { type: 'line' },
          { type: 'rangeY' },
        ),
      }),
    ).toThrow('Duplicate screenshot ID annotation-range-y-highlighted');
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
