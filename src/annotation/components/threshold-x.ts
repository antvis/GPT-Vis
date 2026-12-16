import type { AnnotationComponent } from '../registry';
import { axisPosition } from '../utils';
import { drawPathG2, path } from './path';

export const thresholdX: AnnotationComponent<'thresholdX'> = {
  g2:
    (_, { chartType, mapping }) =>
    (annotations, context) =>
      drawPathG2(
        annotations.flatMap(({ threshold, label, style }) => {
          if (chartType === 'histogram' && !Number.isFinite(threshold)) return [];
          return path.create({
            data: axisPosition(mapping.x, threshold),
            label: label ?? `Threshold: ${threshold}`,
            style: { lineDash: [4, 4], ...style },
          });
        }),
        context,
      ),
};
