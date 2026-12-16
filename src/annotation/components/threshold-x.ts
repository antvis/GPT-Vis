import type { AnnotationComponent } from '../registry';
import { axisPosition } from '../utils';
import { path } from './path';

export const thresholdX: AnnotationComponent<'thresholdX'> = {
  g2: (annotations, { chartType, mapping }) =>
    annotations.flatMap(({ threshold, label, style }) => {
      if (chartType === 'histogram' && !Number.isFinite(threshold)) return [];
      return path.create({
        data: axisPosition(mapping.x, threshold),
        label: label ?? `Threshold: ${threshold}`,
        style: { lineDash: [4, 4], ...style },
      });
    }),
};
