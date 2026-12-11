'use client';

import type { HeatmapConfig } from '@antv/gpt-vis';
import { GPTVis, type GPTVisProps } from './gpt-vis';

export interface HeatmapProps extends Omit<GPTVisProps, 'content'> {
  config: Omit<HeatmapConfig, 'type'>;
}

export function Heatmap({ config, ...props }: HeatmapProps) {
  return <GPTVis content={{ type: 'heatmap', ...config }} {...props} />;
}
