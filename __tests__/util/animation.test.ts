import { Chart, type stdlib } from '@antv/g2';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getChartAnimation } from '../../src/util/animation';

describe('line entrance animation', () => {
  const chart = new Chart({ container: {} as HTMLElement });

  afterEach(() => vi.unstubAllGlobals());

  it('disables per-series animations on rerender and for reduced motion', () => {
    const line = { type: 'line', chart, style: { lineDash: vi.fn() } } as const;
    expect(getChartAnimation(true, line)).toBe(false);
    vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
    expect(getChartAnimation(false, line)).toBe(false);
    expect(line.style.lineDash).not.toHaveBeenCalled();
  });

  it.each([
    { lineDash: [], animation: 'pathIn' },
    { lineDash: [0, 0], animation: 'pathIn' },
    { lineDash: [6, 0], animation: 'pathIn' },
    { lineDash: [6, 0, 4, 0], animation: 'pathIn' },
    { lineDash: [6], animation: 'fadeIn' },
    { lineDash: [6, 0, 4], animation: 'fadeIn' },
    { lineDash: [8, 3], animation: 'fadeIn' },
  ])('uses $animation for lineDash $lineDash', ({ lineDash, animation }) => {
    expect(getChartAnimation(false, { type: 'line', chart, style: { lineDash } })).toMatchObject({
      enter: { type: animation },
    });
  });

  it.each([
    { pattern: [8], dashed: true },
    { pattern: [6, 0], dashed: false },
  ])(
    'animates the resolved stroke $pattern without calling its style again',
    ({ pattern, dashed }) => {
      const lineDash = vi.fn();
      const animation = getChartAnimation(false, { type: 'line', chart, style: { lineDash } });
      if (!animation) throw new Error('Expected an enter animation');
      const { type, ...timing } = animation.enter as {
        type: ReturnType<typeof stdlib>['animation.pathIn'];
      };
      const enter = type(timing);
      const animate = vi.fn();
      const stroke = { style: { lineDash: pattern }, animate, getTotalLength: () => 100 };
      enter([stroke as unknown as Parameters<typeof enter>[0][number]], [], {});
      const [frames, options] = animate.mock.calls[0];
      expect(options).toMatchObject(timing);
      if (dashed) {
        expect(frames.map((frame: { opacity: number }) => frame.opacity)).toEqual([0, 1]);
        for (const frame of frames) expect(frame).not.toHaveProperty('lineDash');
      } else {
        expect(frames).toEqual([{ lineDash: [0, 100] }, { lineDash: [100, 0] }]);
      }
      expect(lineDash).not.toHaveBeenCalled();
    },
  );
});
