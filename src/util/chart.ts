import { Chart } from '@antv/g2';
import type { VisualizationOptions } from '../types';
import { resolveContainer } from './container';
import { bindTouchTooltip } from './interaction';

type ChartOptions = Pick<VisualizationOptions, 'container' | 'width' | 'height'> & {
  paddingLeft?: number;
  paddingRight?: number;
};

export function createChart({ container: target, ...options }: ChartOptions) {
  const container = resolveContainer(target);
  const chart = new Chart({ ...options, container, autoFit: true });
  bindTouchTooltip(chart, container);
  return chart;
}
