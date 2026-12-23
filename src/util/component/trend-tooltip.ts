import type { Chart } from '@antv/g2';
import type { TrendTooltipControls } from '../../types/trend';
import { createCompactTooltipPlacement } from './compact-tooltip';

/** Use the series tooltip's own scale lookup for keyboard navigation as well. */
export function trendTooltipControls(current: () => Chart | null): TrendTooltipControls {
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
      // Opening a preview and navigating to a sample can happen in the same key event.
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

export function compactTrendTooltip(grouped: boolean, color: string) {
  return {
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
    position: 'top',
    offset: [0, 6],
    css: {
      '.g2-tooltip': {
        padding: '2px 7px',
        width: 'max-content',
        'max-width': '100%',
        'max-height': 'calc(100vh - 8px)',
        'box-sizing': 'border-box',
        'overflow-y': 'auto',
        'font-size': '12px',
        transition: 'none',
      },
      '.g2-tooltip-list-item-value': { 'white-space': 'nowrap', 'font-weight': '500' },
      ...(!grouped && {
        '.g2-tooltip-title': { display: 'none' },
        '.g2-tooltip-list-item-marker': { display: 'none' },
      }),
    },
  };
}

export function bindCompactTrendTooltip(chart: Chart) {
  const placement = createCompactTooltipPlacement(chart);
  const onShow = (event: { nativeEvent?: boolean }) => {
    if (event.nativeEvent) placement.position();
  };
  chart.on('tooltip:show', onShow);
  chart.on('tooltip:hide', placement.hide);
  return () => {
    placement.restore();
    chart.off('tooltip:show', onShow);
    chart.off('tooltip:hide', placement.hide);
  };
}
