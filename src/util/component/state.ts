import { CHART_STYLE_DEFAULTS, getChartVisualTokens } from '../tokens';

type StateOptions =
  | { type: 'bar' | 'column' | 'funnel'; theme: string }
  | { type: 'area'; opacity: number }
  | { type: 'line'; lineWidth: number }
  | { type: 'bullet'; ink: string }
  | { type: 'sankey'; style: { nodeFillOpacity?: number; linkFillOpacity?: number } }
  | { type: 'scatter'; colorChannel: 'fill' | 'stroke' }
  | { type: 'pie' | 'word-cloud' };

/** State belongs to a mark, even when the interaction is configured on its parent view. */
export function getState(options: StateOptions) {
  switch (options.type) {
    case 'bar':
    case 'column':
      return {
        active: {
          backgroundFill: getChartVisualTokens(options.theme).grid,
          backgroundFillOpacity: options.theme === 'dark' ? 0.56 : 0.58,
          backgroundLineWidth: 0,
          backgroundPadding: 0.08,
          backgroundRadius: 4,
        },
      };
    case 'line':
      return {
        active: { lineWidth: options.lineWidth + 1, strokeOpacity: 1 },
        inactive: { strokeOpacity: CHART_STYLE_DEFAULTS.inactiveOpacity },
      };
    case 'area':
      return {
        active: { fillOpacity: Math.min(options.opacity + 0.1, 1) },
        inactive: { fillOpacity: 0.07 },
      };
    case 'scatter':
      // Enlarge the path with a same-color stroke without changing the hit area.
      return {
        active: {
          lineWidth: CHART_STYLE_DEFAULTS.pointActiveLineWidth,
          stroke: (_datum: unknown, _index: number, _data: unknown[], element: any) =>
            element?.style?.[options.colorChannel],
          fillOpacity: 1,
          zIndex: 10,
        },
      };
    case 'pie':
      return {
        active: { fillOpacity: 1 },
        inactive: { fillOpacity: 0.3 },
        selected: { fillOpacity: 1 },
      };
    case 'word-cloud':
      return {
        active: { fillOpacity: 1, strokeOpacity: 1 },
        inactive: { fillOpacity: 0.3, strokeOpacity: 0.3 },
      };
    case 'bullet':
      return { active: { fill: options.ink, fillOpacity: 0.045 } };
    case 'funnel':
      return {
        active: {
          fillOpacity: 1,
          stroke: getChartVisualTokens(options.theme).separator,
          lineWidth: 3,
        },
      };
    case 'sankey':
      return {
        active: { fillOpacity: 1 },
        inactive: {
          nodeFillOpacity: options.style.nodeFillOpacity ?? 0.5,
          linkFillOpacity: options.style.linkFillOpacity ?? 0.5,
        },
      };
  }
}

/** The legend probe and native hover must restore the same baseline on exit. */
export function getCellHighlight(theme: string) {
  return {
    style: { zIndex: 0, shadowColor: 'transparent', shadowBlur: 0, shadowOffsetY: 0 },
    state: {
      active: {
        zIndex: 2,
        shadowColor: theme === 'dark' ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.48)',
        shadowBlur: 12,
        shadowOffsetY: 3,
      },
    },
  };
}
