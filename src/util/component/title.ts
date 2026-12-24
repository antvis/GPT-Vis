import type { PluginOptions } from '@antv/g6';
import type { CompactMode } from '../compact';

export function getChartTitle(title?: string, subtitle?: string, compact?: CompactMode) {
  return title && !compact?.enabled ? { title, subtitle } : '';
}

/** Keep the title plugin's canvas and graph padding in step with its typography. */
export function getGraphTitle(title?: string, subtitle?: string, style: Record<string, any> = {}) {
  if (!title)
    return {
      plugins: [] as PluginOptions,
      padding: 20 as number | [number, number, number, number],
    };
  const contentHeight =
    Math.ceil((style.titleFontSize ?? 16) * 1.2) +
    (subtitle ? (style.spacing ?? 8) + Math.ceil((style.subtitleFontSize ?? 12) * 1.2) : 0);
  return {
    plugins: [
      { key: 'title', type: 'title', title, subtitle, ...style, size: Math.max(44, contentHeight) },
    ] as PluginOptions,
    padding: [Math.max(46, Math.ceil(contentHeight + 24)), 20, 20, 20] as [
      number,
      number,
      number,
      number,
    ],
  };
}
