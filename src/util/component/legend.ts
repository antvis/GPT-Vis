import type { Theme } from '@antv/g2';
import type { CompactMode } from '../compact';
import { resolveChartLocale } from '../locale';
import { getContinuousLegend } from './legend-continuous';

type ContinuousOptions = { type: 'continuous'; theme: Theme; span: number; locale?: string };
type ColorLegendOptions = { visible: boolean; compact?: CompactMode; legend?: boolean } & (
  | { type?: 'category' }
  | { type: 'distribution' | 'radar' | 'bullet-measure' }
  | { type: 'bullet-target'; shape: 'line' | 'hyphen' }
  | { type: 'scatter'; sized: boolean }
  | { type: 'histogram'; locale?: string }
  | {
      type: 'dual-axes';
      series: ReadonlyMap<string, { type: 'line' | 'column'; displayName: string }>;
    }
);

export function getLegend(options: ContinuousOptions): ReturnType<typeof getContinuousLegend>;
export function getLegend(options: ColorLegendOptions): ReturnType<typeof getColorLegend>;
export function getLegend(options: ContinuousOptions | ColorLegendOptions) {
  return options.type === 'continuous'
    ? getContinuousLegend(options.theme, options.span, options.locale)
    : getColorLegend(options);
}

function getColorLegend(options: ColorLegendOptions) {
  // An explicit opt-in cannot create a series or duplicate a shared panel legend.
  const visible = options.visible && (options.legend ?? !options.compact?.enabled);
  // Composite marks disable only their own color guide, not sibling legends.
  if (options.type === 'distribution')
    return { color: visible ? { position: 'top' } : false } as const;
  if (options.type === 'bullet-measure')
    return { color: visible ? { title: false, itemMarker: 'square' } : false } as const;
  if (!visible) return false as const;
  switch (options.type) {
    case 'bullet-target':
      return {
        color: { title: false, itemMarker: options.shape, itemMarkerLineWidth: 2 },
      } as const;
    case 'radar':
      return { color: { itemMarker: 'smooth' } };
    case 'scatter':
      return options.sized ? ({ color: {}, size: false } as const) : { color: {} };
    case 'histogram':
      return {
        color: {
          title: resolveChartLocale(options.locale) === 'zh-CN' ? '箱中心' : 'Bin center',
          showTitle: true,
        },
      };
    case 'dual-axes':
      return {
        color: {
          labelFormatter: (value: string) => options.series.get(value)?.displayName || value,
          itemMarker: (value: string) =>
            options.series.get(value)?.type === 'line' ? 'smooth' : 'rect',
        },
      };
    default:
      return { color: {} };
  }
}
