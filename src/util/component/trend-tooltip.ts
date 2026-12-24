import type { Chart } from '@antv/g2';
import type { TrendTooltipControls } from '../../types/trend';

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

export function compactTooltip(grouped: boolean, color: string) {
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

/** Anchor the native tooltip to its marker, independent of the pointer's vertical position. */
export function bindCompactTooltip(chart: Chart) {
  let time: string | number | undefined;
  let floating: HTMLElement | undefined;
  const dismiss = (event: Event) => {
    if (event.type === 'scroll' && event.target === floating) return;
    controls.hideTooltip();
  };
  const restore = () => {
    if (!floating) return;
    floating.ownerDocument.removeEventListener('scroll', dismiss, true);
    floating.removeEventListener('pointerleave', dismiss);
    floating.style.position = 'absolute';
    floating.style.maxWidth = '100%';
    chart.getContainer().appendChild(floating);
    floating = undefined;
  };
  const onShow = (event: { nativeEvent?: boolean; data: { data: { x: string | number } } }) => {
    if (!event.nativeEvent) return;
    time = event.data.data.x;
    const container = chart.getContainer();
    const tip = floating ?? container.querySelector<HTMLElement>('.g2-tooltip');
    const { canvas, views } = chart.getContext();
    const marker = canvas?.getRoot().querySelector('.g2-tooltip-marker');
    const layout = views?.[0]?.layout;
    if (!tip || !marker || !layout?.innerWidth || !layout.innerHeight) return;
    const [x, y] = marker.getBounds().center;
    const {
      paddingLeft: left = 0,
      paddingTop: top = 0,
      innerWidth: width,
      innerHeight: height,
    } = layout;
    const { offsetWidth: w, offsetHeight: h } = tip;
    // Reuse G2's cached node outside clipped table cells only while it cannot fit.
    if (h > container.clientHeight) {
      const doc = container.ownerDocument;
      const viewport = doc.documentElement;
      const rect = container.getBoundingClientRect();
      if (!floating) {
        floating = tip;
        doc.body.appendChild(tip);
        doc.addEventListener('scroll', dismiss, true);
      }
      tip.style.position = 'fixed';
      tip.style.maxWidth = `${Math.min(container.clientWidth, viewport.clientWidth - 8)}px`;
      const scrollable = tip.scrollHeight > tip.clientHeight;
      tip.style.pointerEvents = scrollable ? 'auto' : 'none';
      if (scrollable) tip.addEventListener('pointerleave', dismiss);
      const below = viewport.clientHeight - rect.bottom;
      const preferBottom = y < top + height / 2;
      const fitsBelow = below >= h + 4;
      const fitsAbove = rect.top >= h + 4;
      const bottom = fitsBelow === fitsAbove ? preferBottom : fitsBelow;
      const edge = bottom ? rect.bottom : rect.top - h;
      tip.style.top = `${Math.max(4, Math.min(edge, viewport.clientHeight - h - 4))}px`;
      tip.style.left = `${Math.max(4, Math.min(rect.left + x - w / 2, viewport.clientWidth - w - 4))}px`;
      return;
    }
    restore();
    if (tip.style.pointerEvents === 'auto') tip.style.pointerEvents = 'none';
    const edge = y < top + height / 2 ? top + height - h : top;
    const tipY = Math.max(0, Math.min(edge, container.clientHeight - h));
    // In short cells, try to clear the marker horizontally instead.
    const overlaps = y + 5 > tipY && y - 5 < tipY + h;
    const preferredX = overlaps ? (x < left + width / 2 ? x + 6 : x - w - 6) : x - w / 2;
    const right = Math.min(container.clientWidth, left + width);
    tip.style.top = `${tipY}px`;
    tip.style.left = `${Math.max(0, Math.min(Math.max(left, preferredX), right - w))}px`;
  };
  const controls = trendTooltipControls(() => chart);
  let owner: Document | undefined;
  // G2 hides on pointerup. Keep a tapped sample readable until the next touch.
  const onRelease = ({ pointerType }: { pointerType: string }) => {
    if (pointerType !== 'touch' || time === undefined) return;
    controls.showTooltip(time);
    owner = chart.getContainer().ownerDocument;
    owner.addEventListener('pointerdown', controls.hideTooltip, { capture: true, once: true });
  };
  chart.on('tooltip:show', onShow);
  const onHide = () => {
    if (floating && floating.style.pointerEvents !== 'auto') restore();
  };
  chart.on('tooltip:hide', onHide);
  chart.on('plot:pointerup', onRelease);
  return () => {
    restore();
    chart.off('tooltip:show', onShow);
    chart.off('tooltip:hide', onHide);
    chart.off('plot:pointerup', onRelease);
    owner?.removeEventListener('pointerdown', controls.hideTooltip, true);
  };
}
