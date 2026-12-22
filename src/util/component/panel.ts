import type { Chart } from '@antv/g2';
import type { AnnotationLayout, MarkOptions } from '../../annotation/runtime/g2';
import { applyDomains, mergeBounds, type Domains } from '../../annotation/scale';
import type { SharedNumericScale } from './axis';

export type PanelScales = {
  x?: SharedNumericScale | { domain: string[] };
  y: SharedNumericScale;
  groups?: ReadonlyMap<string, number>;
  sizeExtent?: [number, number];
};

export interface PanelContext extends PanelScales {
  orientation: 'horizontal' | 'vertical';
  layout: AnnotationLayout;
  measureBottom?: () => number;
  chart?: Chart;
}

/** Shared panels wait until every sibling has reported its annotation layout. */
export function renderChart(chart: Chart, panel?: PanelContext) {
  if (panel) panel.chart = chart;
  else chart.render();
}

export function renderPanels(panels: PanelContext[], reserveHeight?: (extra: number) => void) {
  const domains: Domains = {};
  let paddingRight = 0;
  let insetTop = 0;
  for (const panel of panels) {
    const { layout } = panel;
    paddingRight = Math.max(paddingRight, layout.paddingRight ?? 0);
    insetTop = Math.max(insetTop, layout.insetTop ?? 0);
    for (const { axis, bounds } of layout.extents ?? []) {
      const scale = panel[axis];
      if (!scale || !('nice' in scale)) continue;
      const domain = mergeBounds(domains[axis] ?? scale.domain, bounds);
      if (!Number.isFinite(domain[1] - domain[0]))
        throw new Error('Shared numeric axis range is too large.');
      domains[axis] = domain;
    }
  }

  const vertical: { chart: Chart; measureBottom: () => number }[] = [];
  const charts = panels.map(({ chart, layout, orientation, measureBottom }) => {
    if (!chart) throw new Error('Shared panel was not prepared.');
    if (layout.apply) layout.apply(domains);
    else if (domains.x || domains.y) {
      // Without annotations G2 keeps the source scale on the root spec.
      const options = chart.options() as MarkOptions;
      applyDomains(options, domains);
      chart.attr('scale', options.scale);
    }
    if (orientation === 'horizontal' && paddingRight) chart.attr('paddingRight', paddingRight);
    if (orientation === 'vertical' && insetTop) chart.attr('insetTop', insetTop);
    if (measureBottom) vertical.push({ chart, measureBottom });
    return chart;
  });

  // Re-measure before fitting resized children so they retain a common plot height.
  const alignAxes = () => {
    if (!vertical.length) return;
    const baseline = 62;
    let bottom = baseline;
    for (const panel of vertical) bottom = Math.max(bottom, panel.measureBottom());
    for (const panel of vertical) panel.chart.attr('paddingBottom', bottom);
    reserveHeight?.(bottom - baseline + insetTop);
  };
  alignAxes();
  for (const chart of charts) chart.render();
  return alignAxes;
}

/** Keep rotated labels bounded independently of the extra height reserved for them. */
export function panelAxis<T>(panel: PanelContext | undefined, data: T[], key: keyof T) {
  return {
    xValues: panel?.x?.domain ?? data.map((row) => row[key]),
    maxRotatedLabelWidth: panel ? 96 : undefined,
  };
}

/** Reserve the same plot extent along the shared value axis, including mixed vertical marks. */
export function panelPadding(panel?: PanelContext, measureBottom?: () => number) {
  if (!panel) return {};
  if (panel.orientation === 'horizontal') return { paddingLeft: 132, paddingRight: 8 };
  panel.measureBottom = measureBottom ?? (() => 0);
  return { paddingTop: panel.x ? 12 : 42 };
}

/** Use the global series order for colors, but keep absent groups out of local marks. */
export function panelColor(data: { group?: string }[], colors: string[], scales?: PanelScales) {
  const order = scales?.groups;
  if (!order) return { range: colors };
  const domain = [...new Set(data.map((row) => row.group!))];
  return { domain, range: domain.map((group) => colors[order.get(group)! % colors.length]) };
}
