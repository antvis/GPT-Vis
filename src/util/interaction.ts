import type { Chart } from '@antv/g2';
import type { CompactMode } from './compact';
import {
  bindCrosshairAxisLabels,
  type CrosshairAxisLabelsOptions,
} from './component/crosshair-axis';
import { createCompactTooltipPlacement, getCompactTooltipStyle } from './component/tooltip';
import { CHART_STYLE_DEFAULTS } from './tokens';

type SeriesInteraction = {
  type: 'line' | 'area';
  grouped: boolean;
  compact: CompactMode;
  color: string;
};

type InteractionOptions =
  | SeriesInteraction
  | { type: 'dual-axes' | 'bar' | 'column' | 'funnel' | 'scatter' }
  | { type: 'radar'; grouped: boolean }
  | { type: 'pie' | 'word-cloud'; theme: string }
  | { type: 'heatmap'; legendFilter: boolean }
  | { type: 'bullet'; compact?: CompactMode; singleRow?: boolean }
  | { type: 'violin' | 'histogram' | 'sankey' | 'waterfall' | 'boxplot' | 'treemap' };

/** Configure how G2 responds to input; getTooltip owns the content of each mark. */
export function getInteraction(options: InteractionOptions & { tooltip?: boolean }) {
  const interaction = interactionDefaults(options);
  if (options.tooltip === false) return { ...interaction, tooltip: false };
  // G2 throttles pointerenter, pointerdown and programmatic shows together. On
  // touch screens the replay and a second tap must both reach the hit test.
  if (!globalThis.navigator?.maxTouchPoints) return interaction;
  const tooltip = 'tooltip' in interaction ? interaction.tooltip : undefined;
  return { ...interaction, tooltip: { ...(typeof tooltip === 'object' && tooltip), wait: 0 } };
}

function interactionDefaults(options: InteractionOptions) {
  const delay = CHART_STYLE_DEFAULTS.interactionDelay;
  switch (options.type) {
    case 'line':
    case 'area':
    case 'dual-axes':
    case 'radar': {
      if ('compact' in options && options.compact.enabled) {
        const { grouped, color } = options;
        return {
          tooltip: {
            shared: true,
            series: true,
            crosshairs: false,
            // In G2 the Y rule runs vertically through the nearest sample.
            crosshairsY: true,
            crosshairsStroke: color,
            crosshairsLineDash: [3, 3],
            crosshairsStrokeOpacity: 0.7,
            marker: true,
            markerR: 3.5,
            markerStroke: '#fff',
            ...(!grouped && { markerFill: color }),
            wait: 0,
            enterable: grouped,
            ...getCompactTooltipStyle(grouped ? 'grouped' : 'single'),
          },
        };
      }
      const highlight =
        options.type === 'dual-axes' ||
        ((options.type === 'area' || options.type === 'radar') && options.grouped);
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
          ...(options.compact?.enabled &&
            getCompactTooltipStyle(options.singleRow ? 'inline' : 'grouped')),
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
    case 'waterfall':
    case 'boxplot':
    case 'treemap':
      return {};
  }
}

export function bindSeriesInteraction(
  chart: Chart,
  compact: CompactMode,
  theme: string,
  crosshair?: CrosshairAxisLabelsOptions,
) {
  if (!compact.enabled) return bindCrosshairAxisLabels(chart, theme, crosshair);
  return bindCompactTooltip(chart, 'marker');
}

export function bindCompactTooltip(chart: Chart, anchor: 'marker' | 'band') {
  const placement = createCompactTooltipPlacement(chart);
  const onShow = (event: {
    nativeEvent?: boolean;
    target?: Parameters<typeof placement.position>[0];
  }) => {
    if (!event.nativeEvent) return;
    placement.position(anchor === 'band' ? event.target : undefined);
  };
  chart.on('tooltip:show', onShow);
  chart.on('tooltip:hide', placement.hide);
  return () => {
    placement.restore();
    chart.off('tooltip:show', onShow);
    chart.off('tooltip:hide', placement.hide);
  };
}

/** Use G2's series lookup for external controls, including before the first paint. */
export function seriesTooltipControls(current: () => Chart | null) {
  let pending: (() => void) | undefined;
  return {
    showTooltip(time: string | number) {
      const chart = current();
      if (!chart) return;
      const show = () => chart.emit('tooltip:show', { data: { data: { x: time } } });
      if (chart.getContext().views?.length) {
        show();
        return;
      }
      if (pending) chart.off('afterrender', pending);
      pending = () => {
        pending = undefined;
        if (current() === chart) show();
      };
      chart.once('afterrender', pending);
    },
    hideTooltip() {
      if (pending) current()?.off('afterrender', pending);
      pending = undefined;
      current()?.emit('tooltip:hide', {});
    },
  };
}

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

/** Replay G2's own hit (a datum or a series x) after its pointerup handler hides the tooltip. */
export function bindTouchTooltip(chart: Chart, element: HTMLElement) {
  const { ownerDocument } = element;
  const view = ownerDocument?.defaultView;
  if (!view || !view.navigator.maxTouchPoints) return;

  let start: PointerEvent | undefined;
  let hit: unknown;
  let frame = 0;
  const reset = () => {
    view.cancelAnimationFrame(frame);
    start = undefined;
    hit = undefined;
    ownerDocument.removeEventListener('pointerdown', dismiss, true);
    ownerDocument.removeEventListener('keydown', onKey);
  };
  const dismiss = () => {
    if (hit) chart.emit('tooltip:hide');
    reset();
  };
  const onKey = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') dismiss();
  };
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    start = event;
    ownerDocument.addEventListener('pointerdown', dismiss, true);
    ownerDocument.addEventListener('keydown', onKey);
  };
  const onShow = (event: { nativeEvent?: boolean; data?: unknown }) => {
    if (start && event.nativeEvent) hit = event.data;
  };
  const onMove = (event: PointerEvent) => {
    if (
      start &&
      event.pointerId === start.pointerId &&
      Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 8
    )
      reset();
  };
  const onUp = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.pointerId) return;
    if (!hit) return reset();
    start = undefined;
    frame = view.requestAnimationFrame(() => chart.emit('tooltip:show', { data: hit }));
  };
  element.addEventListener('pointerdown', onDown, true);
  element.addEventListener('pointermove', onMove, true);
  element.addEventListener('pointercancel', dismiss, true);
  element.addEventListener('pointerup', onUp, true);
  chart.on('tooltip:show', onShow);
  chart.on('beforedestroy', () => {
    reset();
    chart.off('tooltip:show', onShow);
    element.removeEventListener('pointerdown', onDown, true);
    element.removeEventListener('pointermove', onMove, true);
    element.removeEventListener('pointercancel', dismiss, true);
    element.removeEventListener('pointerup', onUp, true);
  });
}
