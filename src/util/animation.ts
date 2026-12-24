import type { Chart, stdlib } from '@antv/g2';
import type { CompactMode } from './compact';
import { CHART_STYLE_DEFAULTS } from './tokens';

export type ChartEnterAnimation =
  | 'fadeIn'
  | 'pathIn'
  | 'growInX'
  | 'growInY'
  | 'waveIn'
  | ReturnType<typeof stdlib>['animation.pathIn'];

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const getChartAnimation = (
  hasRendered: boolean,
  enterType?: ChartEnterAnimation,
  compact?: CompactMode,
): false | Record<string, unknown> => {
  if (compact?.enabled || hasRendered || prefersReducedMotion()) return false;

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

export function getLineAnimation(
  chart: Chart,
  hasRendered: boolean,
  lineDash: unknown,
  compact?: CompactMode,
) {
  if (typeof lineDash !== 'function') {
    return getChartAnimation(hasRendered, isDashed(lineDash) ? 'fadeIn' : 'pathIn', compact);
  }
  // pathIn animates lineDash itself. Inspect the resolved stroke without re-running callbacks.
  return getChartAnimation(
    hasRendered,
    (options, context) => (from, to, defaults) => {
      const key = isDashed(from[0].style.lineDash) ? 'animation.fadeIn' : 'animation.pathIn';
      return chart.getContext().library![key](options, context)(from, to, defaults);
    },
    compact,
  );
}
