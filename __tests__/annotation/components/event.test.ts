import { describe, expect, it } from 'vitest';
import { event } from '../../../src/annotation/components/event';
import { getAnnotationStyle } from '../../../src/theme/annotation';
import { getThemeObject } from '../../../src/theme/g2';
import type { Annotation } from '../../../src/types/annotation';

type Row = { time: number; revenue: number; group: string };
const data: Row[] = [
  { time: 0, revenue: 10, group: 'A' },
  { time: 2, revenue: 30, group: 'A' },
  { time: 2, revenue: 40, group: 'B' },
];
const defaults = getAnnotationStyle(getThemeObject('line'));
function resolve(options: Omit<Extract<Annotation<Row>, { type: 'event' }>, 'type'>) {
  return event.g2([{ type: 'event', ...options }], {
    chartType: 'line',
    mapping: { x: 'time', y: 'revenue', data },
    defaults,
  });
}

describe('event', () => {
  it('preserves the supplied precision of an explicit time position', () => {
    expect(resolve({ data: { time: 1.23456789 } })).toMatchObject([
      { type: 'path', label: 'Event: 1.23456789' },
      { type: 'point' },
    ]);
  });

  it('resolves a unique business selector onto the requested axis', () => {
    expect(resolve({ data: { time: 2, group: 'A' }, axis: 'y' })).toMatchObject([
      { type: 'path', data: { revenue: 30 } },
      { type: 'point', data: { time: 2, revenue: 30, group: 'A' }, label: '' },
    ]);
  });

  it('skips missing and ambiguous event targets without removing valid events', () => {
    expect(resolve({ data: { group: 'Missing' } })).toEqual([]);
    expect(
      resolve({
        data: [
          { time: 0, group: 'A' },
          { group: 'Missing' },
          { group: 'A' },
          { time: 2, group: 'B' },
        ],
      }),
    ).toMatchObject([
      { type: 'path', data: { time: 0 } },
      { type: 'point', data: { time: 0, group: 'A' } },
      { type: 'path', data: { time: 2 } },
      { type: 'point', data: { time: 2, group: 'B' } },
    ]);
  });

  it('accepts explicit positions independently of observed values', () => {
    expect(resolve({ data: [{ time: 1 }, { time: 3 }] })).toMatchObject([
      { type: 'path', data: { time: 1 } },
      { type: 'point' },
      { type: 'path', data: { time: 3 } },
      { type: 'point' },
    ]);
  });

  it('marks both an independent coordinate and a uniquely selected observation', () => {
    expect(
      resolve({
        data: [
          { time: 2, revenue: 42 },
          { time: 0, group: 'A' },
        ],
      }),
    ).toMatchObject([
      { type: 'path', data: { time: 2 } },
      { type: 'point', data: { time: 2, revenue: 42 }, label: '' },
      { type: 'path', data: { time: 0 } },
      { type: 'point', data: { time: 0, group: 'A' }, label: '' },
    ]);
  });

  it('draws one line and prefers explicit points over its automatic intersections', () => {
    expect(
      resolve({
        data: [
          { time: 2 },
          { time: 2, revenue: 42 },
          { time: 2, group: 'A' },
          { time: 2, revenue: 42 },
          { group: 'A', time: 2 },
        ],
        label: 'Launch',
      }),
    ).toMatchObject([
      { type: 'path', data: { time: 2 }, label: 'Launch' },
      { type: 'point', data: { time: 2, revenue: 42 }, label: '' },
      { type: 'point', data: { time: 2, revenue: 30, group: 'A' }, label: '' },
    ]);
  });

  it('rejects empty selectors and nonfinite coordinates', () => {
    expect(() => resolve({ data: [] })).toThrow('target data');
    expect(() => resolve({ data: {} })).toThrow('nonempty');
    expect(() => resolve({ data: { time: Infinity } })).toThrow('finite');
  });

  it('rejects unknown selector fields', () => {
    // @ts-expect-error Exercise input from JavaScript or JSON.
    expect(() => resolve({ data: { category: 'A' } })).toThrow('unknown field');
  });
});
