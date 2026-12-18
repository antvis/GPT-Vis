import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Scatter } from '../../../src/vis/scatter';
import { chartOptions } from '../../helpers/renderers';

vi.mock('@antv/g2', async (importOriginal) => {
  const { mockAnnotationRenderer } = await import('../../helpers/renderers');
  return mockAnnotationRenderer(await importOriginal());
});

const options = { container: {} as HTMLElement, width: 600, height: 400 };

beforeEach(() => {
  chartOptions.length = 0;
});

describe('scatter dumbbell', () => {
  it('selectively connects pairs, dodges ties only along the category, and preserves their values', () => {
    const data = [
      { y: 'Tie', x: 1, group: 'B' },
      { y: 'Tie', x: 1, group: 'A' },
      { y: 'Pair', x: -2, group: 'B' },
      { y: 'Pair', x: 4, group: 'A' },
      { y: 'Single', x: 3, group: 'A' },
      { y: 'Duplicate', x: 4, group: 'A' },
      { y: 'Duplicate', x: 6, group: 'A' },
      { y: 'Duplicate', x: 8, group: 'B' },
    ];
    Scatter(options).render({
      data,
      annotations: [{ type: 'dumbbell' }, { type: 'thresholdX', threshold: 3 }],
      label: true,
    });
    const {
      children: [points, path, threshold],
    } = chartOptions.at(-1);
    expect(points.scale).toMatchObject({ x: { nice: true }, y: { type: 'band' } });
    expect(path.data).toEqual([
      { y: 'Pair', group: 'B' },
      { y: 'Pair', group: 'A' },
    ]);
    expect(threshold.data).toEqual([{ x: 3 }]);
    expect(points.data).toEqual(data);
    expect(points.encode.y).toBe('y');
    expect(points.encode.dx).toBeUndefined();
    expect(points.encode.dy(data[0])).toBeGreaterThan(0);
    expect(points.encode.dy(data[1])).toBe(-points.encode.dy(data[0]));
    expect(data.slice(2).map(points.encode.dy)).toEqual(Array(6).fill(0));
    expect(data.slice(0, 2).map(points.labels[0].position)).toEqual(['bottom', 'top']);
    expect(data.slice(0, 2).map(points.labels[0].text)).toEqual(['1', '1']);
  });
});
