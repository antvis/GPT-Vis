import type { Chart } from '@antv/g2';
import { CHART_STYLE_DEFAULTS, getChartVisualTokens } from './tokens';

type InteractionOptions =
  | { type: 'line' | 'dual-axes' | 'bar' | 'column' | 'funnel' | 'scatter' }
  | { type: 'area' | 'radar'; grouped: boolean }
  | { type: 'pie' | 'word-cloud'; theme: string }
  | { type: 'heatmap'; legendFilter: boolean }
  | { type: 'bullet' | 'violin' | 'histogram' | 'sankey' };

export type PointHighlightStateOptions = {
  activeLineWidth?: number;
  inactiveOpacity?: number;
};

/** Configure how G2 responds to input; getTooltip owns the content of each mark. */
export function getInteraction(options: InteractionOptions) {
  const delay = CHART_STYLE_DEFAULTS.interactionDelay;
  switch (options.type) {
    case 'line':
    case 'area':
    case 'dual-axes':
    case 'radar': {
      const highlight = options.type === 'dual-axes' || ('grouped' in options && options.grouped);
      return {
        // A radar polygon is a single datum, not a series of x/y samples.
        tooltip:
          options.type === 'radar'
            ? { series: false }
            : { shared: true, series: true, crosshairs: true },
        ...(highlight ? { elementHighlightByColor: { delay } } : {}),
      };
    }
    case 'bar':
    case 'column':
      return { tooltip: true, elementHighlight: { delay, background: true, region: true } };
    case 'funnel':
    case 'scatter':
    case 'pie':
    case 'word-cloud':
      return {
        tooltip: true,
        elementHighlight: { delay },
        ...('theme' in options && {
          elementHoverScale: getElementHoverScaleInteraction(options.theme, options.type !== 'pie'),
        }),
        ...(options.type === 'pie' && { elementSelect: { single: true } }),
      };
    case 'heatmap':
      return {
        legendFilter: options.legendFilter,
        elementHighlight: true,
        tooltip: { series: false },
      };
    case 'bullet':
      return {
        tooltip: {
          shared: false,
          series: false,
          wait: 0,
          filter: ({ value }: { value?: unknown }) => value !== '',
        },
        elementHighlight: { background: false },
        legendFilter: false,
      };
    case 'violin':
      // Do not drop the move that leaves a mark and lands in empty plot space.
      return { tooltip: { wait: 0 } };
    case 'histogram':
      return { legendFilter: false };
    case 'sankey':
      return { elementHighlight: true };
  }
}

export const getCategoryBackgroundHighlightState = (theme: string): Record<string, any> => {
  const tokens = getChartVisualTokens(theme);
  return {
    active: {
      backgroundFill: tokens.grid,
      backgroundFillOpacity: theme === 'dark' ? 0.56 : 0.58,
      backgroundLineWidth: 0,
      backgroundPadding: 0.08,
      backgroundRadius: 4,
    },
  };
};

export const getPointHighlightState = ({
  activeLineWidth = CHART_STYLE_DEFAULTS.pointActiveLineWidth,
  inactiveOpacity,
}: PointHighlightStateOptions = {}): Record<string, any> => ({
  active: {
    lineWidth: activeLineWidth,
    stroke: (_datum: unknown, _index: number, _data: unknown[], element: any) =>
      element?.style?.fill || element?.style?.stroke,
    fillOpacity: 1,
    zIndex: 10,
  },
  ...(inactiveOpacity === undefined
    ? {}
    : {
        inactive: {
          fillOpacity: inactiveOpacity,
          strokeOpacity: inactiveOpacity,
        },
      }),
});

export const getLineHighlightState = (lineWidth: number): Record<string, any> => ({
  active: { lineWidth: lineWidth + 1, strokeOpacity: 1 },
  inactive: { strokeOpacity: CHART_STYLE_DEFAULTS.inactiveOpacity },
});

/** Preserve GPT-Vis hover feedback independently of the visual theme. */
const getElementHoverScaleInteraction = (theme: string, shadow: boolean) => ({
  delay: CHART_STYLE_DEFAULTS.interactionDelay,
  scale: 1.04,
  shadow,
  shadowBlur: theme === 'dark' ? 7 : theme === 'academy' ? 5 : 6,
  shadowColor:
    theme === 'dark'
      ? 'rgba(226, 232, 240, 0.38)'
      : theme === 'academy'
        ? 'rgba(63, 49, 38, 0.44)'
        : 'rgba(15, 23, 42, 0.46)',
  shadowOffsetX: 0,
  shadowOffsetY: theme === 'dark' ? 0 : 3,
  zIndex: 10,
});

/** G2 hides hover tooltips on pointerup. Reopen the tapped row after that native event. */
export function bindTouchTooltip<T>(chart: Chart, accepts: (row: T) => boolean) {
  if (typeof document === 'undefined') return;
  const element = chart.getContainer();
  const { ownerDocument } = element;
  const window = ownerDocument.defaultView!;
  let frame = 0;
  const hide = () => {
    window.cancelAnimationFrame(frame);
    chart.emit('tooltip:hide');
  };
  const onOutside = ({ target }: PointerEvent) => {
    if (!element.contains(target as Node)) hide();
  };
  const onEscape = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') hide();
  };
  chart.on('element:pointertap', (event: { pointerType?: string; data?: { data?: T } }) => {
    if (event.pointerType !== 'touch' || !event.data?.data || !accepts(event.data.data)) return;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => chart.emit('tooltip:show', { data: event.data }));
  });
  ownerDocument.addEventListener('pointerdown', onOutside);
  ownerDocument.addEventListener('keydown', onEscape);
  chart.on('beforedestroy', () => {
    window.cancelAnimationFrame(frame);
    ownerDocument.removeEventListener('pointerdown', onOutside);
    ownerDocument.removeEventListener('keydown', onEscape);
  });
}
