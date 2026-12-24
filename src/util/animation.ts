import type { Chart, stdlib } from '@antv/g2';
import type { CompactMode } from './compact';
import { CHART_STYLE_DEFAULTS } from './tokens';

export type ChartEnterAnimation = 'fadeIn' | 'pathIn' | 'growInX' | 'growInY' | 'waveIn';
type LineAnimation = { type: 'line'; chart: Chart; style: Record<string, unknown> };

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const getChartAnimation = (
  hasRendered: boolean,
  enter?: ChartEnterAnimation | LineAnimation,
  compact?: CompactMode,
): false | Record<string, unknown> => {
  if (compact?.enabled || hasRendered || prefersReducedMotion()) return false;

  const enterType = typeof enter === 'object' ? resolveLineEnter(enter) : enter;
  return {
    enter: {
      ...(enterType ? { type: enterType } : {}),
      duration: CHART_STYLE_DEFAULTS.animationDuration,
      easing: 'ease-out',
    },
    update: { type: null },
    exit: { type: null },
  };
};

function isDashed(dash: unknown): boolean {
  if (!Array.isArray(dash)) return false;
  // Canvas repeats odd-length patterns, so every segment also acts as a gap.
  const repeats = dash.length % 2 === 1;
  return dash.some((length, index) => length > 0 && (repeats || index % 2 === 1));
}

function resolveLineEnter({
  chart,
  style,
}: LineAnimation): ChartEnterAnimation | ReturnType<typeof stdlib>['animation.pathIn'] {
  if (typeof style.lineDash !== 'function') return isDashed(style.lineDash) ? 'fadeIn' : 'pathIn';
  // pathIn animates lineDash itself. Inspect the resolved stroke without re-running callbacks.
  return (options, context) => (from, to, defaults) => {
    const key = isDashed(from[0].style.lineDash) ? 'animation.fadeIn' : 'animation.pathIn';
    return chart.getContext().library![key](options, context)(from, to, defaults);
  };
}
